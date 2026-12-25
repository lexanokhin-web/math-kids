import { BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, DoubleSide, Mesh, MeshLambertMaterial, ShaderMaterial, SRGBColorSpace, Vector3, type IUniform } from 'three';
import { placesOf } from '../world/plots';
import { Kit, mix, smooth, type Vec } from './kit';
import { beside, EDGE, mistOver, random, toX, toZ } from './land';
import type { Terrain } from './terrain';
import { thing } from './things';

/** Four islets that rise out of a sea of clouds, one for each chapter. `parts`: ellipses x, y, a, b on the map */
const ISLETS: { h: number; mid: readonly [number, number]; meadow: string; light: string; dark: string; parts: number[][] }[] = [
    { h: 0.42, mid: [206, 474], meadow: '#a4e6ba', light: '#c8f5d2', dark: '#82d3a2', parts: [[98, 486, 84, 60], [206, 446, 72, 68], [314, 474, 82, 60], [212, 500, 94, 52]] },
    { h: 0.86, mid: [104, 302], meadow: '#9fe2d6', light: '#c6f4ea', dark: '#7dcdc2', parts: [[66, 350, 56, 46], [156, 316, 60, 48], [90, 246, 58, 48], [104, 298, 60, 50]] },
    { h: 1.02, mid: [308, 290], meadow: '#c3e8a2', light: '#e0f6c4', dark: '#a2d383', parts: [[322, 350, 58, 48], [270, 268, 54, 50], [342, 238, 56, 46], [308, 292, 60, 56]] },
    { h: 1.56, mid: [205, 122], meadow: '#d6c2fa', light: '#eadffe', dark: '#bba3ee', parts: [[78, 130, 58, 46], [205, 116, 78, 52], [328, 126, 60, 46], [140, 124, 46, 38], [270, 122, 46, 38]] },
];
const HILL = { x: 205, y: 108, h: 0.42 };

/** How far a point lies inside an islet, in map pixels; below 0 outside */
function inside(i: number, x: number, y: number) {
    let sum = 0;
    for (const [cx, cy, a, b] of ISLETS[i].parts) sum += Math.exp(((1 - Math.hypot((x - cx) / a, (y - cy) / b)) * Math.min(a, b)) / 7);
    return Math.log(sum) * 7 + 1.6 * Math.sin(x * 0.11 + i) * Math.sin(y * 0.13 + i * 2);
}
function where(x: number, y: number) {
    let best = -99, nr = 0;
    for (let i = 0; i < ISLETS.length; i++) { const d = inside(i, x, y); if (d > best) { best = d; nr = i; } }
    return [nr, best] as const;
}
const height = (i: number, x: number, y: number, d: number) => ISLETS[i].h + 0.1 * smooth(0, 22, d) + (i === 3 ? HILL.h * smooth(66, 40, Math.hypot(x - HILL.x, (y - HILL.y) * 1.2)) * smooth(2, 14, d) : 0);
function ground(x: number, y: number) {
    const [i, d] = where(x, y);
    return d < 0 ? Math.max(-1, d * 0.2) : height(i, x, y, d);
}

/** Points on the rim, counted around the middle */
const rim = (i: number, count: number, level = 0) => Array.from({ length: count }, (_, j) => {
    const a = (j / count) * Math.PI * 2, [mx, my] = ISLETS[i].mid;
    let lo = 0, hi = 240;
    for (let n = 0; n < 16; n++) { const r = (lo + hi) / 2; if (inside(i, mx + Math.cos(a) * r, my + Math.sin(a) * r) > level) lo = r; else hi = r; }
    return [mx + Math.cos(a) * lo, my + Math.sin(a) * lo] as const;
});

const PATHS = 'M212 500Q160 508 106 492M212 502L208 448M214 502Q262 508 308 484M104 488Q82 462 84 430M312 480Q334 450 320 418M72 390Q80 374 70 362Q112 352 152 330Q122 292 94 258Q112 230 91 202M154 330Q190 330 202 300M322 392L322 364Q302 320 272 278M250 286Q260 280 272 280Q310 272 342 246M322 262Q302 226 334 196M82 172Q98 158 80 146Q140 154 205 128Q270 154 328 138Q316 152 330 170';
/** From where to where on the map, by chapter */
const BRIDGES: Record<number, [number, number, number, number][]> = { 1: [[85, 436, 72, 386]], 2: [[320, 424, 322, 390], [203, 298, 252, 285]], 3: [[92, 208, 82, 166], [333, 202, 330, 162]] };

function paintGround(size: number) {
    const canvas = document.createElement('canvas'), k = size / EDGE.w, rnd = random(41);
    canvas.width = size; canvas.height = Math.round(EDGE.h * k);
    const c = canvas.getContext('2d')!, paths = new Path2D(PATHS);
    c.setTransform(k, 0, 0, k, -EDGE.x * k, -EDGE.y * k); c.lineCap = 'round'; c.lineJoin = 'round';
    ISLETS.forEach((islet, i) => {
        const line = (level: number) => { const p = new Path2D(); rim(i, 150, level).forEach(([x, y], j) => { if (j) p.lineTo(x, y); else p.moveTo(x, y); }); p.closePath(); return p; };
        c.save(); c.clip(line(-9)); c.fillStyle = islet.light; c.fillRect(EDGE.x, EDGE.y, EDGE.w, EDGE.h);
        c.fillStyle = islet.meadow; c.fill(line(5)); c.clip(line(5));
        const ys = islet.parts.map(p => p[1]), top = Math.min(...ys) - 60, tall = Math.max(...ys) + 60 - top;
        for (let j = 0; j < 90; j++) {
            const x = rnd() * 400, y = top + rnd() * tall, r = 12 + rnd() * 26, g = c.createRadialGradient(x, y, 0, x, y, r), tone = j % 2 ? islet.light : islet.dark;
            g.addColorStop(0, `${tone}88`); g.addColorStop(1, `${tone}00`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
        }
        for (let j = 0; j < 260; j++) {
            const x = rnd() * 400, y = top + rnd() * tall;
            if (j % 5 === 0) { c.fillStyle = ['#ffffff', '#ffd0e2', '#fff0a6', '#c9b4ff'][(j / 5) % 4]; for (let n = 0; n < 5; n++) { c.beginPath(); c.arc(x + Math.cos(n * 1.257) * 1.5, y + Math.sin(n * 1.257) * 1.5, 1.05, 0, 7); c.fill(); } c.fillStyle = '#ffb52e'; c.beginPath(); c.arc(x, y, 0.9, 0, 7); c.fill(); continue; }
            c.strokeStyle = j % 2 ? `${islet.dark}cc` : `${islet.light}dd`; c.lineWidth = 0.95; c.beginPath(); c.moveTo(x - 1.6, y); c.lineTo(x - 2.4, y - 3); c.moveTo(x, y); c.lineTo(x, y - 4); c.moveTo(x + 1.6, y); c.lineTo(x + 2.4, y - 3); c.stroke();
        }
        c.strokeStyle = `${islet.dark}aa`; c.lineWidth = 15; c.stroke(paths); c.strokeStyle = '#f3d6e6'; c.lineWidth = 12.5; c.stroke(paths); c.strokeStyle = '#fffaf0'; c.lineWidth = 10; c.stroke(paths);
        c.restore();
    });
    // Little stars on the paths
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const part of PATHS.split(/(?=M)/)) {
        probe.setAttribute('d', part);
        const long = probe.getTotalLength();
        for (let at = 9, n = 0; at < long - 4; at += 13, n++) { const p = probe.getPointAtLength(at); if (where(p.x, p.y)[1] < 4) continue; c.fillStyle = ['#ffcf5a', '#ff9fc3', '#a9b8ff'][n % 3]; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 0.95 : 2.1, a = j * 0.628 + n; c.lineTo(p.x + Math.sin(a) * r, p.y - Math.cos(a) * r); } c.fill(); }
    }
    return canvas;
}

function makeTops(size: number) {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], around = 112, rings = [0.001, 0.14, 0.28, 0.42, 0.56, 0.68, 0.78, 0.87, 0.94, 0.985, 1];
    ISLETS.forEach(({ mid: [mx, my] }, i) => {
        const base = pos.length / 3, edge = rim(i, around), rows = rings.length + 2;
        // The last two rows are the soft lip that hangs over the edge
        for (let r = 0; r < rows; r++) for (let j = 0; j <= around; j++) {
            const [ex, ey] = edge[j % around], f = r < rings.length ? rings[r] : 1, out = r < rings.length ? 0 : r === rings.length ? 2.2 : 1.6, len = Math.hypot(ex - mx, ey - my), x = mx + (ex - mx) * (f + out / len), y = my + (ey - my) * (f + out / len);
            pos.push(toX(x), r < rings.length ? height(i, x, y, inside(i, x, y)) - 0.035 * smooth(0.95, 1, f) : ISLETS[i].h - (r === rings.length ? 0.1 : 0.2), toZ(y)); uv.push((x - EDGE.x) / EDGE.w, 1 - (y - EDGE.y) / EDGE.h);
        }
        for (let r = 0; r < rows - 1; r++) for (let j = 0; j < around; j++) { const a = base + r * (around + 1) + j, b = a + 1, c = a + around + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    });
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const map = new CanvasTexture(paintGround(size));
    map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
    const mesh = new Mesh(geo, new MeshLambertMaterial({ map }));
    mesh.receiveShadow = true;
    return mesh;
}

/** Brighter than white, so that the clouds shine in the warm light */
const PUFF = new Color(1.13, 1.11, 1.17), PUFF_LOW = new Color('#c9b8f7');
const LAYERS = ['#f9c4d8', '#ffe3c2', '#d9c6fb', '#b9a5ee', '#a08be0'];
/** The sides look like a layer cake */
function cliffs(k: Kit) {
    ISLETS.forEach(({ h, mid: [mx, my] }, i) => {
        const around = 72, edge = rim(i, around), pos: number[] = [], idx: number[] = [], levels = [h - 0.12, h - 0.24, h - 0.25, h - 0.42, h - 0.43, h - 0.66, h - 0.67, h - 1, h - 1.01, h - 1.6].filter((y, n) => n < 2 || y > -0.5), tones: string[] = [];
        levels.forEach((y, r) => { for (let j = 0; j <= around; j++) { const [ex, ey] = edge[j % around], s = 1 - 0.022 * Math.floor(r / 2) - 0.012 * (Math.sin(j * 1.7 + r) + Math.sin(j * 0.6 + r * 2)) * Math.min(1, r / 2); pos.push(toX(mx + (ex - mx) * s), y, toZ(my + (ey - my) * s)); tones.push(LAYERS[Math.min(4, Math.floor(r / 2))]); } });
        for (let r = 0; r < levels.length - 1; r++) for (let j = 0; j < around; j++) { const a = r * (around + 1) + j, b = a + 1, c = a + around + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
        const geo = new BufferGeometry();
        geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geo.setIndex(idx); geo.computeVertexNormals();
        let n = 0;
        k.add(geo, '#ffffff', { paint: (_, c) => c.set(tones[n++]) });
    });
}

const blossomTree = (k: Kit, tones: string[]) => {
    k.tube([[0, -0.03, 0], [0.03, 0.24, 0], [-0.01, 0.5, 0]], t => 0.115 - 0.045 * t, '#c79f8a');
    for (const [x, y, z, r, c] of [[0, 0.8, 0, 0.33, 0], [-0.25, 0.64, 0.05, 0.22, 1], [0.26, 0.66, 0.02, 0.23, 2], [0.04, 0.62, 0.2, 0.2, 1], [0, 0.64, -0.2, 0.22, 2]] as const) k.ball(r, tones[c], { at: [x, y, z], fur: 0.4 });
    for (const [x, y, z] of [[-0.16, 0.86, 0.27], [0.2, 0.78, 0.27], [0.02, 0.66, 0.38]]) k.ball(0.04, '#ffffff', { at: [x, y, z] });
};

/** Cliffs, foam of clouds at their feet, candy trees and crystals. The free spots are searched with fixed dice, so they are the same every time. */
function makeScenery(fine: number) {
    const k = new Kit(fine), rnd = random(23), path = document.createElement('canvas').getContext('2d')!, way = new Path2D(PATHS);
    path.lineWidth = 22;
    cliffs(k);
    const foam = (x: number, y: number, r: number, up: number) => k.ball(r, '#ffffff', { at: [toX(x), up, toZ(y)], scale: [1.15, 0.72, 1], detail: 0.78, paint: (p, c) => c.lerpColors(PUFF_LOW, PUFF, smooth(-0.6, 0.4, p.y / r)) });
    ISLETS.forEach((_, i) => rim(i, [58, 44, 44, 52][i], -7).forEach(([x, y], j) => foam(x + (rnd() - 0.5) * 12, y + (rnd() - 0.5) * 10, 0.2 + ((j * 7) % 5) * 0.035 + rnd() ** 3 * 0.22, rnd() * 0.08)));
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, r = 1.12 + rnd() * 0.75, x = 200 + Math.cos(a) * 205 * r, y = 310 + Math.sin(a) * 262 * r; if (where(x, y)[1] < -26) foam(x, y, 0.3 + rnd() * 0.34, -0.06); }

    const taken: number[][] = [[212, 500, 26]];
    for (const p of places) taken.push([p.x, p.y - 6, 46], [...cloud.friendAt(p), 18]);
    const pinks = ['#ffb0cd', '#ffc9dd', '#f49fc4'], lilacs = ['#cdb2fb', '#e0cffe', '#b99af2'], mints = ['#8fdcc4', '#b2ecd9', '#74cbb1'];
    const kinds: [string, number, number][] = [['tree', 0.7, 15], ['💎', 0.55, 11], ['tree', 0.6, 14], ['🍭', 0.55, 10], ['🍄', 0.42, 9], ['tree', 0.66, 14], ['🌷', 0.45, 9], ['💎', 0.42, 10], ['tree', 0.54, 13], ['🌷', 0.42, 9]];
    ISLETS.forEach((islet, i) => {
        const xs = islet.parts.flatMap(p => [p[0] - p[2], p[0] + p[2]]), ys = islet.parts.flatMap(p => [p[1] - p[3], p[1] + p[3]]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
        for (let n = 0, tries = 0; n < [13, 9, 9, 11][i] && tries < 900; tries++) {
            const x = x0 + rnd() * w, y = y0 + rnd() * h, [kind, size, room] = kinds[(n + i * 3) % kinds.length];
            if (inside(i, x, y) < room * 0.75 || path.isPointInStroke(way, x, y) || taken.some(([tx, ty, r]) => Math.hypot(tx - x, ty - y) < r + room)) continue;
            taken.push([x, y, room]); n++;
            const at: Vec = [toX(x), ground(x, y) - 0.03, toZ(y)];
            if (kind === 'tree') { k.group({ at, rot: [0, rnd() * 360, 0], scale: size * 1.25 }, () => blossomTree(k, [pinks, lilacs, mints][(n + i) % 3])); continue; }
            const part = thing(kind, fine).build();
            k.merge(part, { at, rot: [0, (rnd() - 0.5) * 60, 0], scale: size }); part.dispose();
        }
    });
    return k;
}

/** Every plank has another colour */
function makeBridges(fine: number, chapter: number) {
    const k = new Kit(fine), tones = ['#ff9fb8', '#ffc08a', '#ffe28a', '#96dfb0', '#8fc8fb', '#c3a8f7'];
    for (const [x1, y1, x2, y2] of BRIDGES[chapter] ?? []) {
        const a = new Vector3(toX(x1), ground(x1, y1) + 0.03, toZ(y1)), b = new Vector3(toX(x2), ground(x2, y2) + 0.03, toZ(y2)), flat = Math.hypot(b.x - a.x, b.z - a.z), n = Math.round(flat / 0.125), turn = (Math.atan2(b.x - a.x, b.z - a.z) * 180) / Math.PI;
        const at = (t: number, side: number, up: number): Vec => { const s = side / flat; return [mix(a.x, b.x, t) + (b.z - a.z) * s, mix(a.y, b.y, t) + Math.sin(Math.PI * t) * 0.17 + up, mix(a.z, b.z, t) - (b.x - a.x) * s]; };
        for (let i = 0; i <= n; i++) { const t = i / n; k.box(0.46, 0.045, 0.1, tones[i % 6], { at: at(t, 0, 0), rot: [0, turn, 0], round: 0.018 }); }
        for (const side of [-0.24, 0.24]) {
            for (const t of [0, 0.5, 1]) { k.rod(0.03, 0.028, 0.36, '#fff6ea', { at: at(t, side, -0.03) }); k.ball(0.045, '#ffd35c', { at: at(t, side, 0.35) }); }
            for (const up of [0.3]) k.tube([0, 0.17, 0.34, 0.5, 0.66, 0.83, 1].map(t => at(t, side, up - 0.05 * Math.abs(Math.sin(Math.PI * 2 * t)))), 0.014, '#f4c6d8');
        }
    }
    return k;
}

function makeCloudSea(uniforms: Record<string, IUniform>) {
    const mesh = new Mesh(new CircleGeometry(70, 48), new ShaderMaterial({
        uniforms, side: DoubleSide,
        vertexShader: 'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `varying vec3 vAt; uniform float uTime; uniform vec3 uShallow, uDeep, uFar, uFoam;
            vec2 hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
            // Round heaps of cloud: x = height, y = how much light the side gets
            vec2 heaps(vec2 p) {
                vec2 cell = floor(p), at = fract(p), lean = vec2(0.0), d; float sum = 0.0;
                for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
                    vec2 o = vec2(float(i), float(j)), h = hash(cell + o);
                    d = o + 0.5 + 0.36 * sin(uTime * 0.22 + 6.283 * h) - at;
                    float w = exp(-7.0 * dot(d, d) * (0.75 + 0.6 * h.x)); sum += w; lean += d * w;
                }
                return vec2(1.0 + log(sum) / 7.0, dot(lean / sum, vec2(-0.35, 0.94)));
            }
            void main() {
                vec2 p = vAt.xz + vec2(uTime * 0.05, uTime * 0.03), big = heaps(p * 0.62), low = heaps(p * 1.35 + 4.7);
                float h = big.x * 0.68 + low.x * 0.32, l = big.y * 0.7 + low.y * 0.24;
                vec3 col = mix(uDeep, uShallow, smoothstep(0.35, 0.95, h + l * 0.5));
                col = mix(col, uFoam, smoothstep(0.75, 1.2, h + l * 0.7));
                col = mix(col, uFar, smoothstep(9.0, 32.0, length(vAt.xz)));
                gl_FragColor = vec4(col, 1.0);
                #include <colorspace_fragment>
            }`,
    }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = -0.1;
    return mesh;
}

const places = placesOf('cloud');
/** The island above the clouds */
export const cloud: Terrain = {
    places, ground, foxHome: [212, 500], dock: [44, 564, 0.5],
    friendAt: p => (p.id === 'flight' ? [45, 258] : p.id === 'circus' ? [307, 261] : beside(p)),
    light: {
        day: { sun: '#fff0dc', power: 2.2, sky: '#f4f0ff', soil: '#f0d3e6', fill: 2.15, top: '#7f9cf5', low: '#ffd9ec', shallow: '#fbeffa', deep: '#d6c6f6', far: '#fbd6ea', foam: '#ffffff', night: 0 },
        evening: { sun: '#ffb68a', power: 2.2, sky: '#ffdcd6', soil: '#c9a3c9', fill: 1.4, top: '#6f6cc6', low: '#ffbf9f', shallow: '#ffdccb', deep: '#c594cd', far: '#ffbfa6', foam: '#fff0e2', night: 0.55 },
        night: { sun: '#c3ccff', power: 1.35, sky: '#a3a5ee', soil: '#5c5590', fill: 1.6, top: '#171a55', low: '#5a56a8', shallow: '#7f82cf', deep: '#3e3f8c', far: '#524f9f', foam: '#aab1f0', night: 1 },
    },
    frame: () => [
        ...ISLETS.flatMap((islet, i) => rim(i, 20).map(([x, y]) => new Vector3(toX(x), i ? islet.h : 0, toZ(y) + (i ? 0 : 0.35)))),
        new Vector3(toX(14), 0, toZ(560)), new Vector3(0.1, 1.98 + 3.1, toZ(106)), new Vector3(toX(76), 1.6 + 3.3, toZ(130)), new Vector3(toX(328), 1.6 + 2.4, toZ(122)),
    ],
    build: (size, sea) => [makeCloudSea(sea), makeTops(size)],
    scenery: makeScenery,
    sky: [[-7.6, 3.4, -7, 1.5, 0], [7.2, 4.4, -9, 1.7, 2], [0.8, 6.4, -14, 2.1, 1], [8.8, 2.2, 0.5, 1.1, 1], [-8.4, 1.6, 2.5, 1, 2]],
    mist: (fine, chapter) => mistOver(places, ground, fine, chapter, PUFF_LOW, PUFF),
    bridges: makeBridges,
};

