// Renders the toy models to pictures: fur, soft shadows and smooth edges by averaging many slightly moved frames.
// Not part of the app. Run through scripts/art/render.mjs while the dev server is up.
import {
    AdditiveBlending, CanvasTexture, Color, DirectionalLight, HalfFloatType, HemisphereLight, InstancedMesh, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
    MeshStandardMaterial, NoBlending, Object3D, OrthographicCamera, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RawShaderMaterial, Scene,
    ShadowMaterial, Vector3, WebGLRenderer, WebGLRenderTarget, GLSL3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SHELLS = 46;

export const skin = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new Color('#ffe9d6') });
skin.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fx; varying float vFur; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFur = fx.x; vGlow = fx.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFur; varying float vGlow; uniform float uNight;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFur < -0.5 ? 0.08 : roughness;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif (vFur > 0.02) diffuseColor.rgb *= 0.72;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * uNight;');
    s.uniforms.uNight = night;
};
export const night = { value: 0 };

const furMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
furMaterial.onBeforeCompile = s => {
    s.uniforms.uLen = furLength;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec2 fx; attribute vec3 comb; varying float vH; varying float vFur; varying vec3 vRoot; uniform float uLen;
        float n3(vec3 p) { return sin(p.x * 1.7 + p.y * 2.3) * sin(p.y * 1.9 - p.z * 2.1) * sin(p.z * 2.7 + p.x * 1.3); }`)
        .replace('#include <begin_vertex>', `
        vH = (float(gl_InstanceID) + 1.0) / ${SHELLS}.0; vRoot = position; vFur = max(fx.x, 0.0);
        vec3 flow = comb - normal * dot(comb, normal);
        flow += 0.35 * vec3(n3(position * 9.0), n3(position * 9.0 + 4.0), n3(position * 9.0 + 8.0));
        float reach = vFur * uLen * (0.82 + 0.3 * n3(position * 14.0));
        vec3 transformed = position + normal * reach * vH * (1.0 - 0.38 * vH) + flow * reach * vH * (0.35 + vH) * 1.05;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying float vH; varying float vFur; varying vec3 vRoot;
        vec3 h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }`)
        .replace('#include <clipping_planes_fragment>', `
        if (vFur < 0.02) discard;
        vec3 cell = vRoot * 88.0, id = floor(cell), rnd = h3(id);
        float len = 0.5 + 0.5 * rnd.x;
        float thick = 0.74 * (1.0 - pow(vH / len, 1.6));
        if (vH > len || length(fract(cell) - 0.5 - (rnd - 0.5) * 0.4) > thick) discard;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(0.6, 1.16, smoothstep(0.0, 0.85, vH)) * (0.92 + 0.16 * rnd.y);`);
};
const furLength = { value: 0.1 };

/** Fur is drawn as many thin layers around the same shape */
function withFur(root: Object3D) {
    const jobs: [Mesh, InstancedMesh][] = [];
    root.traverse(o => {
        if (!(o instanceof Mesh) || o instanceof InstancedMesh || !o.geometry.getAttribute('comb')) return;
        const fx = o.geometry.getAttribute('fx');
        let furry = false;
        for (let i = 0; i < fx.count && !furry; i++) furry = fx.getX(i) > 0.02;
        o.castShadow = o.receiveShadow = true;
        if (!furry) return;
        const shells = new InstancedMesh(o.geometry, furMaterial, SHELLS), id = new Matrix4();
        for (let i = 0; i < SHELLS; i++) shells.setMatrixAt(i, id);
        shells.frustumCulled = false; shells.receiveShadow = true;
        jobs.push([o, shells]);
    });
    jobs.forEach(([mesh, shells]) => mesh.add(shells));
    return root;
}

const renderer = new WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setClearColor(0, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
document.body.append(renderer.domElement);
const environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;

const quad = new Mesh(new PlaneGeometry(2, 2)), quadScene = new Scene().add(quad), flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = (fragment: string, uniforms: Record<string, { value: unknown }>, blending: typeof NoBlending | typeof AdditiveBlending) => new RawShaderMaterial({
    glslVersion: GLSL3, uniforms, transparent: true, depthTest: false, depthWrite: false, blending, premultipliedAlpha: true,
    vertexShader: 'in vec3 position; in vec2 uv; out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; ${fragment}`,
});
const adding = pass('uniform sampler2D tex; uniform float k; void main() { o = texture(tex, vUv) * k; }', { tex: { value: null }, k: { value: 1 } }, AdditiveBlending);
const finish = pass(`uniform sampler2D tex; uniform float exposure;
    vec3 tone(vec3 c) { c *= exposure; float x = min(c.r, min(c.g, c.b)), off = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= off; float peak = max(c.r, max(c.g, c.b)); if (peak < 0.76) return c;
        float top = 1.0 - 0.0576 / (peak - 0.52); c *= top / peak; return mix(c, vec3(top), 1.0 - 1.0 / (0.15 * (peak - top) + 1.0)); }
    void main() { vec4 c = texture(tex, vUv); vec3 rgb = c.a > 0.0 ? c.rgb / c.a : vec3(0.0); rgb = tone(rgb); rgb = mix(rgb * 12.92, 1.055 * pow(rgb, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, rgb)); o = vec4(rgb * c.a, c.a); }`, { tex: { value: null }, exposure: { value: 1 } }, NoBlending);

export interface Shot {
    width: number; height: number;
    /** Camera place, point to look at, field of view */
    eye?: [number, number, number]; look?: [number, number, number]; fov?: number;
    /** Strength of the soft shadow on the ground, 0 = none */
    ground?: number;
    frames?: number; exposure?: number; quality?: number; type?: 'image/webp' | 'image/png';
    /** Two colours behind the picture, from top to bottom */
    paper?: [string, string];
    /** Round corners, as a part of the width */
    round?: number;
    key?: [number, number, number]; keyColor?: string; keyPower?: number; rim?: number; fill?: number; span?: number;
}

export async function shoot(subject: Object3D, o: Shot) {
    const { width, height, eye = [0, 1.45, 7.1], look = [0, 1.06, 0], fov = 20, ground = 0.3, frames = 28, exposure = 1, quality = 0.86, type = 'image/webp', key = [-2.6, 4.6, 4.4], keyColor = '#fff1de', keyPower = 2.5, rim = 2.6, fill = 1.05, span = 2.2 } = o;
    renderer.setPixelRatio(1); renderer.setSize(width, height);
    const scene = new Scene();
    scene.environment = environment; scene.environmentIntensity = 0.42;
    scene.add(subject, new HemisphereLight('#e4f1ff', '#ffe4cf', fill));
    const main = new DirectionalLight(keyColor, keyPower), back = new DirectionalLight('#fff6ea', rim), back2 = new DirectionalLight('#bfe0ff', rim * 0.55);
    main.castShadow = true;
    main.shadow.mapSize.set(2048, 2048); main.shadow.bias = -0.0006; main.shadow.normalBias = 0.02;
    Object.assign(main.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 20 });
    back2.position.set(-3.4, 2.4, -3.6);
    main.target.position.set(look[0], look[1] * 0.8, look[2]);
    scene.add(main, main.target, back, back2);
    if (ground) {
        const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: ground, color: '#2b3a5c' }));
        floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
        scene.add(floor);
    }
    const camera = new PerspectiveCamera(fov, width / height, 0.1, 60);
    camera.position.set(...eye); camera.lookAt(new Vector3(...look));
    const frame = new WebGLRenderTarget(width, height, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, samples: 4 }), sum = new WebGLRenderTarget(width, height, { type: HalfFloatType });
    renderer.setRenderTarget(sum); renderer.clear();
    for (let i = 0; i < frames; i++) {
        const a = i * 2.399963, r = Math.sqrt((i + 0.5) / frames);
        camera.setViewOffset(width, height, Math.cos(a * 1.7) * r * 0.6, Math.sin(a * 1.7) * r * 0.6, width, height);
        main.position.set(key[0] + Math.cos(a) * r * 1.1, key[1] + Math.sin(a) * r * 0.9, key[2] + Math.sin(a * 1.3) * r * 0.8);
        back.position.set(3.4 + Math.cos(a) * r, 3.4, -4.2 + Math.sin(a) * r);
        renderer.setRenderTarget(frame); renderer.clear(); renderer.render(scene, camera);
        quad.material = adding; adding.uniforms.tex.value = frame.texture; adding.uniforms.k.value = 1 / frames;
        renderer.setRenderTarget(sum); renderer.autoClear = false; renderer.render(quadScene, flat); renderer.autoClear = true;
    }
    quad.material = finish; finish.uniforms.tex.value = sum.texture; finish.uniforms.exposure.value = exposure;
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(quadScene, flat);
    frame.dispose(); sum.dispose(); scene.remove(subject);
    let canvas = renderer.domElement;
    if (o.paper) {
        canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
        const c = canvas.getContext('2d')!, g = c.createLinearGradient(0, 0, 0, height);
        g.addColorStop(0, o.paper[0]); g.addColorStop(1, o.paper[1]); c.fillStyle = g;
        c.beginPath(); c.roundRect(0, 0, width, height, width * (o.round ?? 0)); c.clip(); c.fill(); c.drawImage(renderer.domElement, 0, 0);
    }
    const blob = await new Promise<Blob>((ok, no) => canvas.toBlob(b => (b ? ok(b) : no(new Error('no picture'))), type, quality));
    return new Promise<string>(ok => { const reader = new FileReader(); reader.onload = () => ok(String(reader.result)); reader.readAsDataURL(blob); });
}

/** Everything outside `keep` only covers, it is not painted: for clothes that lie on top of another picture */
function holdOut(root: Object3D, keep: Object3D[]) {
    const own = new Set<Object3D>();
    keep.forEach(k => k.traverse(o => own.add(o)));
    const solid = new MeshStandardMaterial({ colorWrite: false }), fur = furMaterial.clone();
    fur.onBeforeCompile = furMaterial.onBeforeCompile; fur.colorWrite = false; fur.customProgramCacheKey = () => 'hold-fur';
    root.traverse(o => { if (o instanceof Mesh && !own.has(o)) { o.material = o instanceof InstancedMesh ? fur : solid; o.renderOrder = -1; } });
}

/** Soft dark spot where something stands */
export function footprint(rx: number, rz: number, strength = 0.34) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
    const c = canvas.getContext('2d')!, g = c.createRadialGradient(64, 64, 6, 64, 64, 63);
    g.addColorStop(0, `rgba(30,45,90,${strength})`); g.addColorStop(0.55, `rgba(30,45,90,${strength * 0.55})`); g.addColorStop(1, 'rgba(30,45,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    const m = new Mesh(new PlaneGeometry(rx * 2, rz * 2).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false }));
    m.position.y = 0.004;
    return m;
}

export { withFur, holdOut };

const jobs = import.meta.glob<Record<string, unknown>>('./jobs/*.ts');
Object.assign(window, {
    studio: { run: async (file: string, name: string, arg?: unknown) => ((await jobs[`./jobs/${file}.ts`]())[name] as (a: unknown) => Promise<string>)(arg), gpu: () => { const gl = renderer.getContext(); const x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'unknown'; } },
});
