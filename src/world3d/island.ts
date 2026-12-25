import {
    AdditiveBlending, BackSide, BufferAttribute, type BufferGeometry, CircleGeometry, Color, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh,
    MeshBasicMaterial, MeshLambertMaterial, NeutralToneMapping, type Object3D, PCFShadowMap, PerspectiveCamera, Quaternion, Ray, Scene, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import type { Mood, Outfit } from '../world/Critter';
import { PLACES } from '../world/places';
import type { DecorItem, World } from '../world/state';
import { building, TOP } from './buildings';
import { Figure, POSES } from './figures';
import { clamp, Kit, mix, smooth, starShape } from './kit';
import { ground, makeCloud, makeLand, makePlot, makeScenery, makeSea, mistOver, toMap, toX, toZ } from './land';
import { floats, swims, thing, thingSize } from './things';

export type DayTime = 'day' | 'evening' | 'night';
export interface Hooks {
    place: (id: string) => void; fox: () => void; pick: (id: number | null) => void; move: (id: number, x: number, y: number) => void;
    /** The device is too slow: the drawn island takes over */
    tooSlow: () => void;
    /** Everything is standing, the first picture is there */
    ready: () => void;
}
interface Label { el: HTMLElement; at: Vector3 }
interface Standing { stage: number; group: Group; base: Mesh; moving: { name: string; mesh: Mesh }[]; smoke?: Vector3; born: number; friend?: Figure; friendAt?: Vector3; tapped: number }

const HOUSE = 0.8, FRIEND = 0.5, FOX = 0.68, FOX_HOME = [214, 506] as const;
const LIGHT = {
    day: { sun: '#fff1d6', power: 2.35, sky: '#eef7ff', soil: '#d8ecbc', fill: 2.05, top: '#58b4f2', low: '#cdeeff', shallow: '#7fe3e0', deep: '#2f9fe6', far: '#bfe6fb', night: 0 },
    evening: { sun: '#ffb27a', power: 2.3, sky: '#ffdcc4', soil: '#c3b68c', fill: 1.35, top: '#7a78c8', low: '#ffc79c', shallow: '#8fd6cf', deep: '#4a7fc4', far: '#ffc9a4', night: 0.55 },
    night: { sun: '#b9caff', power: 1.35, sky: '#93a5ea', soil: '#48627e', fill: 1.6, top: '#141d52', low: '#4058a8', shallow: '#4b93bd', deep: '#1f3f86', far: '#3a52a0', night: 1 },
} as const;

const tmp = new Vector3(), tmp2 = new Vector3(), m4 = new Matrix4(), q = new Quaternion();
const seconds = () => performance.now() / 1000;
const back = (t: number) => { const c = 1.9, x = clamp(t) - 1; return 1 + (c + 1) * x ** 3 + c * x * x; };
const RAD = Math.PI / 180;

export class Island {
    private readonly renderer: WebGLRenderer;
    private readonly scene = new Scene();
    private readonly camera = new PerspectiveCamera(27, 1, 0.5, 160);
    private readonly hooks: Hooks;
    private readonly glowing = { value: 0 };
    private readonly time = { value: 0 };
    private readonly skin: MeshLambertMaterial;
    private readonly plain: MeshLambertMaterial;
    private readonly fine: number;
    private readonly houses = new Map<string, Standing>();
    private readonly plots = new Map<string, Mesh>();
    private readonly mist = new Map<number, { mesh: Mesh; leaving: number }>();
    private readonly decor = new Map<number, { item: DecorItem; mesh: Mesh; born: number }>();
    private readonly models = new Map<string, BufferGeometry>();
    private readonly labels = new Map<string, Label>();
    private readonly shades: InstancedMesh;
    private readonly glitter: InstancedMesh;
    private readonly smoke: InstancedMesh;
    private readonly sparks: { at: Vector3; go: Vector3; born: number; life: number; size: number }[] = [];
    private readonly clouds: Mesh[] = [];
    private readonly ring: Mesh;
    private readonly day: DayTime;
    private readonly sun = new DirectionalLight('#ffffff', 1);
    private readonly air = new HemisphereLight('#ffffff', '#ffffff', 1);
    private readonly sea = { uTime: this.time, uShallow: { value: new Color() }, uDeep: { value: new Color() }, uFar: { value: new Color() }, uFoam: { value: new Color() } };
    private readonly sky = new SphereGeometry(90, 24, 16);
    private readonly fox: Figure;
    private readonly foxAt = new Vector3();
    private foxJump: { from: Vector3; to: Vector3; start: number; length: number } | null = null;
    private foxHop = -9;
    private foxMood: Mood = 'idle';
    private world: World | null = null;
    private open = 0;
    private wishes = '';
    private readonly tasks: (() => void)[] = [];
    private busy = true;
    private frame = 0;
    private last = 0;
    private running = false;
    private size = { w: 1, h: 1, dpr: 1 };
    private quality: number;
    private slow: number[] = [];
    private readonly view = { yaw: 0.5, pitch: 62, far: 1.5, at: new Vector3(), shift: 0 };
    private yaw = 0;
    private spin = 0;
    private tilt = 0;
    private focus: string | null = null;
    private covered = 0;
    private rest = { dist: 26, pitch: 46, at: new Vector3() };
    private drag: { id: number; x: number; y: number; far: number; time: number; decor: number | null } | null = null;
    private decorating = false;
    private picked: number | null = null;
    private readonly off: (() => void)[] = [];

    constructor(canvas: HTMLCanvasElement, day: DayTime, hooks: Hooks) {
        this.hooks = hooks;
        // A browser that would have to paint this without a graphics chip gets the drawn island instead
        this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'default', failIfMajorPerformanceCaveat: !new URLSearchParams(location.search).has('3d') });
        this.quality = Math.min(devicePixelRatio || 1, 2);
        this.fine = (navigator.hardwareConcurrency ?? 8) <= 4 ? 0.65 : 0.82;
        this.day = day;
        const r = this.renderer;
        r.toneMapping = NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.shadowMap.autoUpdate = false;

        const shine = (m: MeshLambertMaterial) => {
            m.onBeforeCompile = s => {
                s.uniforms.uNight = this.glowing;
                s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fx; varying vec2 vFx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFx = fx;');
                s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFx; uniform float uNight;')
                    .replace('#include <opaque_fragment>', `vec3 eye = normalize(vViewPosition); float rim = 1.0 - saturate(dot(normal, eye));
                    outgoingLight += diffuseColor.rgb * rim * rim * rim * (vFx.x > 0.02 ? 0.55 : 0.28) * (1.0 - 0.5 * uNight);
                    if (vFx.x < -0.5) outgoingLight += vec3(0.75) * pow(saturate(dot(normal, normalize(eye + vec3(-0.45, 0.75, 0.35)))), 70.0);
                    outgoingLight += (vFx.y > 1.2 ? diffuseColor.rgb * 0.9 : vec3(1.0, 0.7, 0.28)) * vFx.y * uNight;
                    #include <opaque_fragment>`);
            };
            return m;
        };
        this.skin = shine(new MeshLambertMaterial({ vertexColors: true }));
        this.plain = shine(new MeshLambertMaterial({ vertexColors: true, transparent: true }));

        const sun = this.sun;
        sun.position.set(-7, 13, 8); sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
        Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 8.5, bottom: -8.5, near: 2, far: 34 });
        this.scene.add(sun, this.air);

        this.scene.add(makeSea(this.sea));
        this.scene.add(makeLand(innerWidth * this.quality > 900 ? 1280 : 900));
        this.light(day);
        this.scene.add(new Mesh(this.sky, new MeshBasicMaterial({ vertexColors: true, side: BackSide, toneMapped: false })));

        const dark = new CircleGeometry(1, 20).rotateX(-Math.PI / 2);
        this.shades = new InstancedMesh(dark, new MeshBasicMaterial({ color: '#1d3a2c', transparent: true, opacity: 0.2, depthWrite: false }), 16);
        this.shades.frustumCulled = false; this.shades.renderOrder = 1;
        const star = new Kit(1).plate(starShape(1, 0.38, 4), 0.2, '#ffe07a', { bevel: 0.05 }).build();
        this.glitter = new InstancedMesh(star, new MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }), 96);
        this.glitter.instanceMatrix.setUsage(DynamicDrawUsage); this.glitter.frustumCulled = false;
        this.smoke = new InstancedMesh(new SphereGeometry(1, 10, 8), new MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }), 12);
        this.smoke.frustumCulled = false; this.smoke.count = 0;
        this.ring = new Mesh(new Kit(1).ring(0.62, 0.05, '#ffd04a', { rot: [90, 0, 0], detail: 1.4 }).build(), new MeshBasicMaterial({ color: '#ffc21c', toneMapped: false }));
        this.ring.visible = false;
        this.scene.add(this.shades, this.glitter, this.smoke, this.ring);

        this.fox = new Figure('fox', this.skin, this.fine * 1.2, true);
        this.fox.root.scale.setScalar(FOX);
        this.foxAt.set(toX(FOX_HOME[0]), ground(...FOX_HOME), toZ(FOX_HOME[1]));
        this.scene.add(this.fox.root);

        this.tasks.push(
            () => { const m = this.mesh(makeScenery(0.7).build()); m.receiveShadow = true; this.scene.add(m); },
            () => { for (const [x, y2, z, s, seed] of [[-7.4, 3.2, -7, 1.5, 0], [6.8, 4, -9, 1.8, 2], [0.5, 5.2, -13, 2.1, 1], [8.6, 2.4, 1.5, 1.1, 1]]) { const w = [[[0, 0, 0, 0.8], [0.8, -0.1, 0.1, 0.55], [-0.85, -0.12, 0.1, 0.6], [0.35, 0.36, -0.1, 0.55], [-0.35, 0.3, 0, 0.5]], [[0, 0, 0, 0.7], [0.75, -0.08, 0, 0.6], [1.4, -0.18, 0, 0.4], [-0.75, -0.1, 0, 0.52], [0.3, 0.36, 0, 0.5]], [[0, 0, 0, 0.62], [0.66, -0.06, 0.1, 0.5], [-0.62, -0.1, 0, 0.44]]][seed]; const cloud = new Mesh(makeCloud(0.8, w).build(), this.skin); cloud.position.set(x, y2, z); cloud.scale.setScalar(s); cloud.userData.home = x; this.clouds.push(cloud); this.scene.add(cloud); } },
        );
        this.listen(canvas);
    }

    private light(day: DayTime) {
        const l = LIGHT[day], { uShallow, uDeep, uFar, uFoam } = this.sea;
        this.glowing.value = l.night;
        this.sun.color.set(l.sun); this.sun.intensity = l.power;
        this.air.color.set(l.sky); this.air.groundColor.set(l.soil); this.air.intensity = l.fill;
        uShallow.value.set(l.shallow); uDeep.value.set(l.deep); uFar.value.set(l.far); uFoam.value.set(day === 'night' ? '#a9c4f5' : '#ffffff');
        const y = this.sky.getAttribute('position'), top = new Color(l.top), low = new Color(l.low), tone = new Color(), tones = new Float32Array(y.count * 3);
        for (let i = 0; i < y.count; i++) tone.lerpColors(low, top, smooth(0, 46, y.getY(i))).toArray(tones, i * 3);
        this.sky.setAttribute('color', new BufferAttribute(tones, 3));
    }

    private mesh(geo: BufferGeometry, shadow = true) {
        const m = new Mesh(geo, this.skin);
        m.castShadow = shadow; m.receiveShadow = true;
        return m;
    }

    private model(key: string, make: () => Kit) {
        let g = this.models.get(key);
        if (!g) this.models.set(key, g = make().build());
        return g;
    }

    // ---- What stands on the island ----

    update(world: World, open: number, wish: { friend: string; ready: boolean } | null, celebrate: string | null) {
        const first = !this.world, old = this.world;
        this.world = world; this.open = open;
        for (const p of PLACES) {
            const stage = world.built[p.id] ?? 0, now = this.houses.get(p.id);
            if (stage && now?.stage !== stage) {
                const fresh = !first && celebrate === p.id;
                const raise = () => this.raise(p.id, stage, fresh);
                if (fresh) raise(); else this.tasks.push(raise);
            }
            if (!stage && p.chapter <= open && !this.plots.has(p.id)) this.tasks.push(() => { if (this.plots.has(p.id) || this.houses.has(p.id)) return; const m = this.mesh(this.model('plot', () => makePlot(this.fine))); m.position.set(toX(p.x), ground(p.x, p.y), toZ(p.y)); m.scale.setScalar(HOUSE); this.plots.set(p.id, m); this.scene.add(m); this.shadows(); });
        }
        for (const c of [1, 2, 3]) {
            const m = this.mist.get(c);
            if (c > open && !m) this.tasks.push(() => { if (this.mist.has(c)) return; const mesh = new Mesh(mistOver(this.fine, c).build(), this.plain); this.mist.set(c, { mesh, leaving: 0 }); this.scene.add(mesh); });
            else if (c <= open && m && !m.leaving) m.leaving = seconds();
        }
        const w = wish ? `${wish.friend}${wish.ready}` : '';
        if (w !== this.wishes) { this.wishes = w; for (const [id, h] of this.houses) this.greet(id, h); }
        if (first || JSON.stringify(old?.outfit) !== JSON.stringify(world.outfit)) this.fox.setOutfit(world.outfit as Outfit);
        this.placeDecor(world.decor);
        this.wake();
    }

    private raise(id: string, stage: number, fresh: boolean) {
        const p = PLACES.find(x => x.id === id)!, old = this.houses.get(id), b = building(id, stage, this.fine);
        if (old) { this.scene.remove(old.group); old.group.traverse(o => { if (o instanceof Mesh && o.parent === old.group) o.geometry.dispose(); }); }
        const plot = this.plots.get(id);
        if (plot) { this.scene.remove(plot); this.plots.delete(id); }
        const group = new Group(), base = this.mesh(b.base.build());
        const h = ground(p.x, p.y);
        group.position.set(toX(p.x), h, toZ(p.y)); group.scale.setScalar(HOUSE); group.rotation.y = clamp((200 - p.x) / 900, -0.16, 0.16);
        group.add(base);
        const moving = b.moving.map(({ name, at, kit }) => {
            const m = name === 'beam' ? new Mesh(kit.build(), new MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: 0.24, blending: AdditiveBlending, depthWrite: false, side: BackSide })) : this.mesh(kit.build(), name === 'star');
            m.position.set(at[0], at[1], at[2]);
            if (name === 'beam') m.visible = this.glowing.value > 0;
            group.add(m);
            return { name, mesh: m };
        });
        this.scene.add(group);
        const t = seconds(), side = p.x > 290 ? -1 : 1, fx = p.x + side * 47, fy = p.y + 13;
        const friend = old?.friend ?? new Figure(p.friend.kind, this.skin, this.fine * 0.92, true), at = new Vector3(toX(fx), ground(fx, fy), toZ(fy));
        friend.root.scale.setScalar(FRIEND * friend.size); friend.root.position.copy(at); friend.root.rotation.y = side * -0.25;
        if (!old?.friend) this.scene.add(friend.root);
        const standing: Standing = { stage, group, base, moving, born: fresh ? t : -9, friend, friendAt: at, tapped: fresh ? t + 0.5 : -9, smoke: b.smoke && group.localToWorld(new Vector3(...b.smoke)) };
        this.houses.set(id, standing);
        this.greet(id, standing);
        if (fresh) { this.burst(tmp.set(toX(p.x), h + 0.9, toZ(p.y)), stage === 3 ? 34 : 22); this.leap(p.x - side * 44, p.y + 20); }
        this.shadows(fresh ? 1 : 0);
    }

    private greet(id: string, h: Standing) {
        const ready = this.wishes === `${id}true`, wants = this.wishes === `${id}false`;
        h.friend?.setMood(ready ? 'happy' : wants ? 'think' : 'idle');
        h.friend?.setPose(ready ? POSES.cheer : wants ? POSES.think : POSES.stand);
    }

    private placeDecor(list: DecorItem[]) {
        for (const [id, d] of this.decor) if (!list.some(x => x.id === id)) { this.scene.remove(d.mesh); this.decor.delete(id); this.shadows(); }
        for (const item of list) {
            let d = this.decor.get(item.id);
            if (!d) {
                const mesh = this.mesh(this.model(item.item, () => thing(item.item, this.fine)));
                mesh.scale.setScalar(0.72);
                d = { item, mesh, born: this.busy ? -9 : seconds() };
                this.decor.set(item.id, d); this.scene.add(mesh);
                this.shadows(this.busy ? 0 : 0.6);
            } else if (d.item === item) continue;
            const wet = swims(item.item), h = ground(item.x, item.y);
            d.item = item;
            d.mesh.position.set(toX(item.x), wet ? Math.max(h - 0.02, -0.03) : Math.max(h, -0.04), toZ(item.y));
            this.shadows();
        }
    }

    private shadowAt = 0;
    private shadows(later = 0) {
        this.renderer.shadowMap.needsUpdate = true;
        this.shadowAt = Math.max(this.shadowAt, seconds() + later);
    }

    private burst(at: Vector3, count: number) {
        for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2, v = 1.6 + (i % 4) * 0.55;
            this.sparks.push({ at: at.clone(), go: new Vector3(Math.cos(a) * v, 2.2 + (i % 5) * 0.6, Math.sin(a) * v), born: seconds() + (i % 3) * 0.05, life: 1.1 + (i % 5) * 0.12, size: 0.07 + (i % 3) * 0.03 });
        }
        while (this.sparks.length > 80) this.sparks.shift();
    }

    // ---- Foxi ----

    setFox(mood: Mood) {
        if (mood === this.foxMood) return;
        this.foxMood = mood; this.fox.setMood(mood);
        this.fox.setPose(mood === 'happy' ? POSES.cheer : mood === 'think' ? POSES.think : POSES.stand);
        if (mood === 'happy') this.foxHop = seconds();
        this.wake();
    }

    /** One big jump over all roofs to a place on the map */
    private leap(x: number, y: number) {
        const to = new Vector3(toX(x), ground(x, y), toZ(y)), way = to.distanceTo(this.foxAt);
        if (way < 0.4) return;
        this.foxJump = { from: this.foxAt.clone(), to, start: seconds() + 0.1, length: 0.55 + way * 0.07 };
    }

    // ---- Camera ----

    /** Looks at one place from near; `covered` is the part of the picture hidden by the sheet at the bottom */
    lookAt(id: string | null, covered = 0) {
        this.focus = id; this.covered = covered;
        if (id) { const p = PLACES.find(x => x.id === id); this.tilt = 0; if (p && p.chapter <= this.open) this.leap(p.x - (p.x > 290 ? -1 : 1) * 44, p.y + 22); }
        this.wake();
    }

    private aim(dt: number) {
        const v = this.view, p = this.focus ? PLACES.find(x => x.id === this.focus) : null, k = 1 - Math.exp(-dt * 4.2);
        if (!this.drag) { this.spin *= Math.exp(-dt * 3); this.yaw += this.spin * dt; if (Math.abs(this.yaw) > 0.95) this.yaw = mix(this.yaw, Math.sign(this.yaw) * 0.95, 1 - Math.exp(-dt * 6)); }
        let yaw = this.yaw, pitch = clamp(this.rest.pitch + this.tilt, 16, 74), dist = this.rest.dist, shift = 0;
        tmp.copy(this.rest.at);
        if (p) {
            const top = TOP[p.id] * HOUSE, h = ground(p.x, p.y);
            tmp.set(toX(p.x), h + top * 0.46, toZ(p.y) + 0.12);
            yaw = (p.x > 200 ? -0.2 : 0.2) + this.yaw * 0.6; 
            // From higher up when another house stands in front of this one
            pitch = PLACES.some(o => this.houses.has(o.id) && Math.abs(o.x - p.x) < 62 && o.y > p.y + 15 && o.y < p.y + 135) ? 44 : 27;
            const aspect = this.size.w / this.size.h, free = 1 - this.covered, half = Math.tan((this.camera.fov / 2) * RAD);
            dist = Math.max((top * 0.86 + 0.55) / (half * free), 1.7 / (half * aspect));
            shift = this.covered / 2;
        }
        v.yaw = mix(v.yaw, yaw, k); v.pitch = mix(v.pitch, pitch, k); v.far = mix(v.far, dist, k); v.at.lerp(tmp, k); v.shift = mix(v.shift, shift, k);
        const a = v.pitch * RAD;
        this.camera.position.set(v.at.x + Math.sin(v.yaw) * Math.cos(a) * v.far, v.at.y + Math.sin(a) * v.far, v.at.z + Math.cos(v.yaw) * Math.cos(a) * v.far);
        this.camera.lookAt(v.at);
        if (v.shift > 0.002) this.camera.setViewOffset(this.size.w, this.size.h, 0, this.size.h * v.shift, this.size.w, this.size.h); else if (this.camera.view?.enabled) this.camera.clearViewOffset();
        this.camera.updateMatrixWorld();
    }

    /** Finds the nearest distance from which the whole island fits */
    private fit() {
        const { w, h } = this.size, aspect = w / h, cam = new PerspectiveCamera(this.camera.fov, aspect, 0.5, 160), pitch = mix(43, 31, smooth(0.75, 1.9, aspect)), a = pitch * RAD, at = new Vector3(0, 0.4, 0);
        const points: Vector3[] = [];
        for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2; points.push(new Vector3(Math.cos(t) * 4.75, 0, -0.32 + Math.sin(t) * 6.05)); }
        points.push(new Vector3(-4.35, 0, 5.7), new Vector3(4.35, 0, 5.7), new Vector3(0.1, 1.75 + 2.7, -5.1), new Vector3(3.5, 3, -4.1), new Vector3(-3.4, 2.7, -3.5));
        const top = 1 - 2 * Math.min(0.13, 62 / h), bottom = -0.965, side = 0.985;
        for (let j = 0; j < 4; j++) {
            let lo = 8, hi = 70, up = 0, down = 0;
            for (let i = 0; i < 16; i++) {
                const d = (lo + hi) / 2; up = -9; down = 9; let wide = 0;
                cam.position.set(at.x, at.y + Math.sin(a) * d, at.z + Math.cos(a) * d); cam.lookAt(at); cam.updateMatrixWorld();
                for (const p of points) { tmp2.copy(p).project(cam); up = Math.max(up, tmp2.y); down = Math.min(down, tmp2.y); wide = Math.max(wide, Math.abs(tmp2.x)); }
                if (up - down > top - bottom || wide > side) lo = d; else hi = d;
            }
            // Move the middle so that the space above and below is used up
            const extra = ((up + down) / 2 - (top + bottom) / 2) * Math.tan((cam.fov / 2) * RAD) * hi;
            at.z -= extra / Math.sin(a); this.rest = { dist: hi, pitch, at: at.clone() };
        }
    }

    resize(w: number, h: number) {
        if (w < 2 || h < 2) return;
        this.size = { w, h, dpr: this.quality };
        this.renderer.setPixelRatio(this.quality); this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
        const first = this.view.far < 2;
        this.fit();
        if (first) { this.view.far = this.rest.dist * 1.35; this.view.pitch = this.rest.pitch + 14; this.view.yaw = -0.45; this.view.at.copy(this.rest.at); }
        this.wake();
    }

    // ---- Labels above the canvas ----

    label(id: string, el: HTMLElement | null) {
        if (!el) { this.labels.delete(id); return; }
        const at = new Vector3(), p = PLACES.find(x => x.id === id);
        if (p) { const h = ground(p.x, p.y), built = this.world?.built[id]; at.set(toX(p.x), h + (built ? TOP[id] * HOUSE * 0.5 : 0.52), toZ(p.y)); }
        this.labels.set(id, { el, at });
        this.wake();
    }

    private moveLabels() {
        const { w, h } = this.size, scale = h / (2 * Math.tan((this.camera.fov / 2) * RAD));
        for (const [id, { el, at }] of this.labels) {
            if (id === 'fox') at.copy(this.foxAt).setY(this.foxAt.y + 0.55);
            else if (id.startsWith('d')) { const d = this.decor.get(Number(id.slice(1))); if (d) at.copy(d.mesh.position).setY(d.mesh.position.y + 0.3); }
            const unit = scale / Math.max(1, tmp2.copy(at).applyMatrix4(this.camera.matrixWorldInverse).z * -1);
            tmp2.copy(at).project(this.camera);
            el.style.transform = `translate(${(((tmp2.x + 1) / 2) * w).toFixed(1)}px, ${(((1 - tmp2.y) / 2) * h).toFixed(1)}px)`;
            el.style.setProperty('--u', unit.toFixed(1));
            el.style.zIndex = String(Math.round((1 - tmp2.z) * 1e5));
        }
    }

    // ---- Fingers ----

    private listen(canvas: HTMLElement) {
        const host = canvas.parentElement ?? canvas;
        const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) => { host.addEventListener(type, fn as EventListener); this.off.push(() => host.removeEventListener(type, fn as EventListener)); };
        on('pointerdown', e => {
            if (this.drag || (e.pointerType === 'mouse' && e.button)) return;
            const decor = this.decorating ? this.decorNear(e) : null;
            this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, time: performance.now(), decor };
            this.spin = 0;
            if (decor !== null) { this.hooks.pick(decor); host.setPointerCapture(e.pointerId); }
            this.wake();
        });
        on('pointermove', e => {
            const d = this.drag;
            if (!d || d.id !== e.pointerId) { if (e.pointerType === 'mouse') host.style.cursor = this.hit(e) ? 'pointer' : 'grab'; return; }
            const dx = e.clientX - d.x, dy = e.clientY - d.y, dt = Math.max(8, performance.now() - d.time);
            d.far += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY; d.time = performance.now();
            if (d.decor !== null) { const at = this.groundUnder(e); if (at) this.hooks.move(d.decor, at[0], at[1]); this.wake(); return; }
            if (d.far > 8 && !host.hasPointerCapture(e.pointerId)) host.setPointerCapture(e.pointerId);
            const turn = (-dx / this.size.w) * 2.2;
            this.yaw += turn * (Math.abs(this.yaw) > 0.9 && Math.sign(turn) === Math.sign(this.yaw) ? 0.25 : 1); this.spin = mix(this.spin, (turn / dt) * 1000, 0.5);
            if (e.pointerType === 'mouse' && !this.focus) this.tilt = clamp(this.tilt + (dy / this.size.h) * 60, -22, 22);
            this.wake();
        });
        const end = (e: PointerEvent, tap: boolean) => {
            const d = this.drag;
            if (!d || d.id !== e.pointerId) return;
            this.drag = null;
            if (performance.now() - d.time > 90) this.spin = 0;
            if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
            if (!tap || d.far > 10 || d.decor !== null) return;
            if (this.decorating) { const at = this.groundUnder(e); if (this.picked !== null && at) this.hooks.move(this.picked, at[0], at[1]); return; }
            if ((e.target as Element).closest?.('button')) return;
            const hit = this.hit(e);
            if (hit === 'fox') this.hooks.fox(); else if (hit) { const h = this.houses.get(hit); if (h) h.tapped = seconds(); this.hooks.place(hit); }
        };
        on('pointerup', e => end(e, true));
        on('pointercancel', e => end(e, false));
        const lost = (e: Event) => { e.preventDefault(); this.hooks.tooSlow(); };
        canvas.addEventListener('webglcontextlost', lost); this.off.push(() => canvas.removeEventListener('webglcontextlost', lost));
    }

    private rayFrom(e: { clientX: number; clientY: number }) {
        const box = this.renderer.domElement.getBoundingClientRect(), at = new Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
        const from = new Vector3().setFromMatrixPosition(this.camera.matrixWorld);
        return new Ray(from, new Vector3(at.x, at.y, 0.5).unproject(this.camera).sub(from).normalize());
    }

    /** Generous round targets, so that small fingers hit */
    private hit(e: { clientX: number; clientY: number }): string | null {
        const ray = this.rayFrom(e);
        let best: string | null = null, near = Infinity;
        const test = (id: string, at: Vector3, r: number) => { const d = ray.intersectSphere({ center: at, radius: r } as never, tmp2); if (d) { const far = d.distanceTo(ray.origin); if (far < near) { near = far; best = id; } } };
        test('fox', tmp.copy(this.foxAt).setY(this.foxAt.y + 0.55), 0.55);
        for (const p of PLACES) {
            if (p.chapter > this.open) continue;
            const h = ground(p.x, p.y), built = this.houses.has(p.id);
            tmp.set(toX(p.x), h + (built ? 0.7 : 0.25), toZ(p.y)); test(p.id, tmp, built ? 0.92 : 0.8);
            if (built && TOP[p.id] > 2.3) test(p.id, tmp.setY(h + TOP[p.id] * HOUSE - 0.6), 0.55);
            const f = this.houses.get(p.id)?.friendAt; if (f) test(p.id, tmp.copy(f).setY(f.y + 0.4), 0.42);
        }
        return best;
    }

    private decorNear(e: { clientX: number; clientY: number }) {
        const box = this.renderer.domElement.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
        let best: number | null = null, near = 46;
        for (const [id, d] of this.decor) {
            tmp.copy(d.mesh.position).setY(d.mesh.position.y + 0.3 * thingSize(d.item.item)).project(this.camera);
            const far = Math.hypot(((tmp.x + 1) / 2) * box.width - x, ((1 - tmp.y) / 2) * box.height - y);
            if (far < near) { near = far; best = id; }
        }
        return best;
    }

    private groundUnder(e: { clientX: number; clientY: number }): [number, number] | null {
        const ray = this.rayFrom(e);
        let level = 0.4;
        for (let i = 0; i < 8; i++) {
            const t = (level - ray.origin.y) / ray.direction.y;
            if (t < 0) return null;
            tmp.copy(ray.direction).multiplyScalar(t).add(ray.origin);
            level = mix(level, Math.max(0, ground(...toMap(tmp.x, tmp.z))), 0.7);
        }
        const [x, y] = toMap(tmp.x, tmp.z);
        return [Math.round(clamp(x, 15, 385)), Math.round(clamp(y, 60, 560))];
    }

    setDecorating(on: boolean, picked: number | null) {
        this.decorating = on; this.picked = picked;
        this.wake();
    }

    // ---- Every frame ----

    start() { if (!this.running) { this.running = true; this.last = 0; this.frame = requestAnimationFrame(this.tick); } }
    stop() { this.running = false; cancelAnimationFrame(this.frame); }
    private wake() { /* The sea always moves, so the loop simply runs while the island can be seen */ }

    private readonly tick = (now: number) => {
        if (!this.running) return;
        this.frame = requestAnimationFrame(this.tick);
        const gap = this.last ? now - this.last : 16, dt = Math.min(0.05, gap / 1000);
        this.last = now;
        if (this.tasks.length) { const until = performance.now() + 7; do this.tasks.shift()!(); while (this.tasks.length && performance.now() < until); this.shadows(); } else if (this.busy && this.world) { this.busy = false; this.hooks.ready(); }
        this.animate(seconds(), dt);
        this.aim(dt);
        if (this.shadowAt) { this.renderer.shadowMap.needsUpdate = true; if (seconds() > this.shadowAt) this.shadowAt = 0; }
        this.renderer.render(this.scene, this.camera);
        this.moveLabels();
        if (!this.busy) this.watchSpeed(gap);
    };

    private slowest = 0;
    private waited = 0;
    /** Fewer pixels when the device cannot keep up; the drawn island when that does not help */
    private watchSpeed(gap: number) {
        if (gap > 1500) return;
        this.slow.push(gap); this.waited += gap;
        // About a second of pictures, or two seconds when they come so rarely
        if (this.slow.length < 45 && (this.waited < 2000 || this.slow.length < 4)) return;
        const mid = this.slow.sort((a, b) => a - b)[this.slow.length >> 1];
        this.slow = []; this.waited = 0;
        if (mid < 24) { this.slowest = 0; return; }
        if (mid > 90 && ++this.slowest > 2) { this.hooks.tooSlow(); return; }
        if (this.quality > 0.8) { this.quality = Math.max(0.75, this.quality * 0.78); this.resize(this.size.w, this.size.h); return; }
        if (mid > 45 && ++this.slowest > 3) this.hooks.tooSlow();
    }

    private animate(t: number, dt: number) {
        this.time.value = t % 1000;
        let shade = 0, light = 0, puff = 0;
        const blob = (at: Vector3, r: number) => { if (shade < 16) this.shades.setMatrixAt(shade++, m4.makeScale(r, 1, r).setPosition(at.x, at.y + 0.025, at.z)); };
        const spark = (x: number, y: number, z: number, s: number, turn: number) => { if (light < 96 && s > 0.002) { q.copy(this.camera.quaternion); m4.compose(tmp2.set(x, y, z), q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), turn)), tmp.set(s, s, s)); this.glitter.setMatrixAt(light++, m4); } };
        let nr = 0;
        for (const [id, h] of this.houses) {
            nr++;
            const age = t - h.born, s = HOUSE * (age < 0.75 ? Math.max(0.01, back(age / 0.75)) : 1), nudge = t - h.tapped, sq = nudge > 0 && nudge < 0.5 ? Math.sin(nudge * 6.28 * 2) * 0.045 * (1 - nudge * 2) : 0;
            h.group.scale.set(s * (1 + sq), s * (1 - sq), s * (1 + sq));
            for (const { name, mesh } of h.moving) {
                if (name === 'sails') mesh.rotation.z = -t * 0.7;
                else if (name === 'swing') mesh.rotation.x = Math.sin(t * 1.9) * 0.42;
                else if (name === 'beam') mesh.rotation.y = t * 0.6;
                else { mesh.rotation.y = Math.sin(t * 0.8) * 0.5; mesh.scale.setScalar(1 + Math.sin(t * 2.2) * 0.05); }
            }
            if (h.smoke) for (let i = 0; i < 3; i++) { const k = (t * 0.28 + i / 3 + nr * 0.2) % 1, r = (0.05 + k * 0.1) * (1 - smooth(0.7, 1, k)); if (puff < 12) this.smoke.setMatrixAt(puff++, m4.makeScale(r, r, r).setPosition(h.smoke.x + Math.sin(k * 4 + i) * 0.06 + k * 0.16, h.smoke.y + k * 0.75, h.smoke.z)); }
            if (h.friend && h.friendAt) this.live(h.friend, h.friendAt, t + nr * 1.7, h.tapped, this.wishes === `${id}true`, blob, FRIEND * h.friend.size * (age < 1 ? back((age - 0.25) / 0.6) : 1));
            if (h.stage >= 3) for (let i = 0; i < 4; i++) { const k = (t * 0.55 + i * 0.25 + nr * 0.13) % 1, a = i * 2.1 + nr + Math.floor(t * 0.55 + i * 0.25 + nr * 0.13) * 1.3, g = h.group.position; spark(g.x + Math.cos(a) * 0.95, g.y + 0.5 + ((i * 0.37 + a) % 1) * TOP[id] * HOUSE * 0.8, g.z + 0.35 + Math.sin(a) * 0.55, Math.sin(k * Math.PI) * 0.11, k * 1.6); }
        }
        // Foxi
        if (this.foxJump) {
            const j = this.foxJump, k = clamp((t - j.start) / j.length);
            this.foxAt.lerpVectors(j.from, j.to, k);
            this.foxAt.y += Math.sin(k * Math.PI) * (0.9 + j.from.distanceTo(j.to) * 0.3);
            if (k >= 1) { this.foxAt.copy(j.to); this.foxJump = null; this.foxHop = t - 0.35; }
        }
        this.live(this.fox, this.foxAt, t, this.foxHop, false, at => { const [x, y] = toMap(at.x, at.z); blob(tmp.set(at.x, Math.max(0, ground(x, y)), at.z), 0.3); }, FOX);
        this.fox.root.rotation.y = this.view.yaw * 0.8;

        for (const [id, d] of this.decor) {
            const age = t - d.born, up = floats(d.item.item), wet = swims(d.item.item), pick = this.decorating && id === this.picked;
            d.mesh.scale.setScalar(0.72 * (age < 0.6 ? Math.max(0.01, back(age / 0.6)) : 1) * (pick ? 1.08 + Math.sin(t * 5) * 0.03 : 1));
            const base = wet ? Math.max(ground(d.item.x, d.item.y) - 0.02, -0.03) : Math.max(ground(d.item.x, d.item.y), -0.04);
            d.mesh.position.y = base + (up ? up * 0.3 + Math.sin(t * 1.7 + id) * 0.06 : wet ? Math.sin(t * 1.4 + id) * 0.02 : 0);
            d.mesh.rotation.set(wet ? Math.sin(t * 1.1 + id) * 0.04 : 0, d.item.item === '🎠' ? t * 0.5 : d.item.item === '🦋' ? Math.sin(t * 0.8 + id) * 0.6 : 0, up || wet ? Math.sin(t * 1.3 + id * 2) * 0.05 : 0);
        }
        const chosen = this.decorating && this.picked !== null ? this.decor.get(this.picked) : undefined;
        this.ring.visible = Boolean(chosen);
        if (chosen) { this.ring.position.copy(chosen.mesh.position).setY(Math.max(0.03, ground(chosen.item.x, chosen.item.y)) + 0.05); this.ring.scale.setScalar(0.9 + Math.sin(t * 5) * 0.05); }

        for (const [c, m] of this.mist) {
            if (!m.leaving) { m.mesh.position.set(Math.sin(t * 0.35 + c) * 0.09, Math.sin(t * 0.6 + c * 2) * 0.05, 0); continue; }
            const k = clamp((t - m.leaving) / 2.2);
            m.mesh.position.set(k * k * 5 * (c % 2 ? 1 : -1), k * 2.6, 0); this.plain.opacity = 1 - smooth(0.35, 1, k);
            if (k >= 1) { this.scene.remove(m.mesh); m.mesh.geometry.dispose(); this.mist.delete(c); this.plain.opacity = 1; }
        }
        for (const cloud of this.clouds) cloud.position.x = cloud.userData.home + Math.sin(t * 0.05 + cloud.userData.home) * 1.4;
        for (let i = this.sparks.length - 1; i >= 0; i--) {
            const p = this.sparks[i], age = t - p.born;
            if (age > p.life) { this.sparks.splice(i, 1); continue; }
            if (age < 0) continue;
            p.go.y -= dt * 5.2; p.at.addScaledVector(p.go, dt);
            spark(p.at.x, p.at.y, p.at.z, p.size * (1 - (age / p.life) ** 2) * 1.6, age * 5);
        }
        this.shades.count = shade; this.shades.instanceMatrix.needsUpdate = true;
        this.glitter.count = light; this.glitter.instanceMatrix.needsUpdate = true;
        this.smoke.count = puff; this.smoke.instanceMatrix.needsUpdate = true;
    }

    /** Breathing, blinking, hopping */
    private live(f: Figure, at: Vector3, t: number, tapped: number, joy: boolean, blob: (at: Vector3, r: number) => void, size: number) {
        const hop = seconds() - tapped, jump = hop > 0 && hop < 1.1 ? Math.abs(Math.sin(hop * 5.7)) * 0.34 * (1 - hop / 1.1) : joy ? Math.abs(Math.sin(t * 4)) * 0.16 : 0, breath = Math.sin(t * 2.1) * 0.012;
        const s = Math.max(0.01, size);
        f.root.position.set(at.x, at.y + jump, at.z);
        f.root.scale.set(s * (1 - breath), s * (1 + breath * 1.4), s * (1 - breath));
        f.joints.head.rotation.y = Math.sin(t * 0.43) * 0.22 + Math.sin(t * 0.19) * 0.12; f.joints.head.rotation.z = Math.sin(t * 0.61) * 0.05; f.joints.head.rotation.x = -clamp((this.view.pitch - 22) * 0.011, 0, 0.3);
        f.joints.tail.rotation.z = Math.sin(t * 2.6) * 0.09;
        const blink = (t * 0.27) % 1 > 0.965;
        f.blink(blink);
        blob(at, s * 0.62);
    }

    /** A picture of the child's own island for the start page */
    picture(w: number, h: number, quality = 0.8): string | null {
        const { w: ow, h: oh } = this.size, yaw = this.view.yaw, keep = { ...this.view, at: this.view.at.clone() }, dpr = this.quality;
        this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false);
        this.camera.clearViewOffset(); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
        const old = this.size, rest = this.rest;
        this.size = { w, h, dpr: 1 }; this.fit();
        const a = 31 * RAD, d = this.rest.dist * 0.93;
        this.camera.position.set(0.7, this.rest.at.y + Math.sin(a) * d, this.rest.at.z + Math.cos(a) * d); this.camera.lookAt(this.rest.at.x, this.rest.at.y + 0.3, this.rest.at.z); this.camera.updateMatrixWorld();
        // By day and without Foxi, who stands large in front of it on the start page
        const glitter = this.glitter.visible;
        this.ring.visible = this.fox.root.visible = this.glitter.visible = false; this.light('day');
        this.renderer.render(this.scene, this.camera);
        this.fox.root.visible = true; this.glitter.visible = glitter; this.light(this.day);
        let url: string | null = null;
        try { url = this.renderer.domElement.toDataURL('image/webp', quality); } catch { /* keeps the old picture */ }
        this.size = old; this.rest = rest; Object.assign(this.view, keep); this.view.yaw = yaw;
        this.renderer.setPixelRatio(dpr); this.renderer.setSize(ow, oh, false);
        this.camera.aspect = ow / oh; this.camera.updateProjectionMatrix();
        this.aim(0); this.renderer.render(this.scene, this.camera);
        return url;
    }

    /** Triangles by part, for checks */
    weigh() {
        const n = (o: Object3D) => { let sum = 0; o.traverse(x => { if (x instanceof Mesh) sum += (x.geometry.getIndex()?.count ?? 0) / 3 * (x instanceof InstancedMesh ? x.count : 1); }); return Math.round(sum); };
        return { houses: [...this.houses].map(([id, h]) => [id, n(h.group), h.friend ? n(h.friend.root) : 0]), fox: n(this.fox.root), decor: [...this.decor.values()].map(d => [d.item.item, n(d.mesh)]), all: this.scene.children.map(n).sort((a, b) => b - a).slice(0, 6) };
    }

    stats() { const { calls, triangles } = this.renderer.info.render; return { calls, triangles, quality: this.quality, busy: this.busy }; }

    dispose() {
        this.stop();
        this.off.forEach(f => f());
        this.scene.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); const m = o.material as MeshLambertMaterial; m.map?.dispose(); m.dispose(); } });
        this.models.forEach(g => g.dispose());
        this.renderer.dispose(); this.renderer.forceContextLoss();
    }
}

