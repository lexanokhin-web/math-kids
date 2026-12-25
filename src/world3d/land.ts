import {
    BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, DoubleSide, Mesh, MeshLambertMaterial, ShaderMaterial, SRGBColorSpace, Vector3, type IUniform,
} from 'three';
import { Kit, smooth } from './kit';
import { placesOf, type Plot } from '../world/plots';
import type { Terrain } from './terrain';
import { thing } from './things';

/** The map is 400 x 580 as in the drawn island; 40 map pixels are one unit in space */
export const UNIT = 40;
export const toX = (x: number) => (x - 200) / UNIT;
export const toZ = (y: number) => (y - 320) / UNIT;
export const toMap = (x: number, z: number) => [x * UNIT + 200, z * UNIT + 320] as const;

const SHORE = { x: 200, y: 307, a: 186, b: 241, n: 2.9 };
/** 1 in the middle of the island, 0 at the waterline, below 0 in the sea */
function inland(x: number, y: number) {
    const dx = (x - SHORE.x) / SHORE.a, dy = (y - SHORE.y) / SHORE.b, a = Math.atan2(dy, dx);
    const wave = 1 + 0.02 * Math.sin(3 * a + 0.6) + 0.016 * Math.sin(5 * a + 2) + 0.01 * Math.sin(9 * a);
    return 1 - Math.pow(Math.pow(Math.abs(dx), SHORE.n) + Math.pow(Math.abs(dy), SHORE.n), 1 / SHORE.n) / wave;
}
const INLAND_GLSL = `float inland(vec2 m) { vec2 d = (m - vec2(${SHORE.x}.0, ${SHORE.y}.0)) / vec2(${SHORE.a}.0, ${SHORE.b}.0); float a = atan(d.y, d.x);
    float wave = 1.0 + 0.02 * sin(3.0 * a + 0.6) + 0.016 * sin(5.0 * a + 2.0) + 0.01 * sin(9.0 * a);
    return 1.0 - pow(pow(abs(d.x), ${SHORE.n}) + pow(abs(d.y), ${SHORE.n}), 1.0 / ${SHORE.n}) / wave; }`;

/** x, y, height, flat top, foot */
const HILLS = [[205, 116, 1.75, 50, 118], [200, 215, 0.85, 42, 88], [66, 180, 0.8, 42, 88], [342, 155, 0.5, 36, 78], [318, 250, 0.42, 42, 84], [88, 285, 0.3, 42, 78]];
/** Height of the ground at a place on the map; the sea is at 0 */
function ground(x: number, y: number) {
    const d = inland(x, y);
    if (d < 0) return Math.max(-1, d * 7);
    let hills = 0;
    for (const [hx, hy, h, flat, foot] of HILLS) hills += (h * smooth(foot, flat, Math.hypot(x - hx, y - hy))) ** 3;
    return 0.14 * smooth(0, 0.05, d) + 0.24 * smooth(0.045, 0.1, d) + Math.cbrt(hills) * smooth(0.02, 0.16, d);
}

export const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const PATHS = 'M205 126C214 170 186 190 200 224S214 290 200 318 226 370 212 410 214 470 215 535M200 232Q140 236 92 288M200 238Q260 244 316 254M202 324Q130 336 70 372M206 330Q262 340 322 354M212 414Q160 440 108 480M214 424Q268 436 316 456M204 150Q130 160 70 182M206 150Q270 160 338 158';
export const EDGE = { x: -20, y: 40, w: 440, h: 544 };

/** Sand, meadow and paths are painted once on a picture that lies on the ground */
function paintGround(size: number) {
    const canvas = document.createElement('canvas'), k = size / EDGE.w;
    canvas.width = size; canvas.height = Math.round(EDGE.h * k);
    const c = canvas.getContext('2d')!, rnd = random(77);
    c.setTransform(k, 0, 0, k, -EDGE.x * k, -EDGE.y * k);
    c.fillStyle = '#f3dba0'; c.fillRect(EDGE.x, EDGE.y, EDGE.w, EDGE.h);
    const outline = (level: number) => {
        const path = new Path2D();
        for (let i = 0; i <= 160; i++) {
            const a = (i / 160) * Math.PI * 2;
            let lo = 0, hi = 320;
            for (let j = 0; j < 18; j++) { const r = (lo + hi) / 2; if (inland(SHORE.x + Math.cos(a) * r, SHORE.y + Math.sin(a) * r) > level) lo = r; else hi = r; }
            const x = SHORE.x + Math.cos(a) * lo, y = SHORE.y + Math.sin(a) * lo;
            if (i) path.lineTo(x, y); else path.moveTo(x, y);
        }
        path.closePath();
        return path;
    };
    c.strokeStyle = '#dcbd7c'; c.lineWidth = 9; c.stroke(outline(-0.005));
    for (let i = 0; i < 420; i++) { c.fillStyle = ['#e6c98a', '#fff0c4', '#dcb878'][i % 3]; c.beginPath(); c.arc(EDGE.x + rnd() * EDGE.w, EDGE.y + rnd() * EDGE.h, 0.5 + rnd() * 1.1, 0, 7); c.fill(); }
    const meadow = outline(0.066);
    c.fillStyle = '#6fbf55'; c.fill(outline(0.06));
    c.save(); c.clip(meadow);
    c.fillStyle = '#8bd46a'; c.fillRect(EDGE.x, EDGE.y, EDGE.w, EDGE.h);
    for (let i = 0; i < 170; i++) {
        const x = rnd() * 400, y = 60 + rnd() * 500, r = 14 + rnd() * 30, g = c.createRadialGradient(x, y, 0, x, y, r), tone = i % 2 ? '168,230,130' : '104,190,86';
        g.addColorStop(0, `rgba(${tone},.42)`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const paths = new Path2D(PATHS);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#6fba55'; c.lineWidth = 17; c.stroke(paths);
    c.strokeStyle = '#d9b67c'; c.lineWidth = 14; c.stroke(paths);
    c.strokeStyle = '#f4dda8'; c.lineWidth = 11; c.stroke(paths);
    c.setLineDash([0.1, 9]); c.strokeStyle = '#e2c288'; c.lineWidth = 4; c.stroke(paths); c.setLineDash([]);
    for (let i = 0; i < 900; i++) {
        const x = 20 + rnd() * 360, y = 70 + rnd() * 470;
        if (c.isPointInStroke(paths, (x - EDGE.x) * k, (y - EDGE.y) * k)) continue;
        if (i % 7 === 0) { c.fillStyle = ['#ffffff', '#ffe27a', '#ffb3cb', '#cdb8ff'][(i / 7) % 4]; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(x + Math.cos(j * 1.57) * 1.2, y + Math.sin(j * 1.57) * 1.2, 0.95, 0, 7); c.fill(); } c.fillStyle = '#ffb52e'; c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.fill(); continue; }
        c.strokeStyle = i % 2 ? 'rgba(70,158,74,.55)' : 'rgba(190,240,150,.7)'; c.lineWidth = 0.9;
        c.beginPath(); c.moveTo(x - 1.6, y); c.lineTo(x - 2.4, y - 3); c.moveTo(x, y); c.lineTo(x, y - 4); c.moveTo(x + 1.6, y); c.lineTo(x + 2.4, y - 3); c.stroke();
    }
    c.restore();
    return canvas;
}

function makeLand(size: number) {
    const step = 8, cols = EDGE.w / step, rows = EDGE.h / step, pos: number[] = [], uv: number[] = [], idx: number[] = [], keep: boolean[] = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        const x = EDGE.x + i * step, y = EDGE.y + j * step;
        pos.push(toX(x), inland(x, y) < 0.004 ? 0.012 : ground(x, y), toZ(y)); uv.push(i / cols, 1 - j / rows); keep.push(inland(x, y) > -0.13);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1;
        if (keep[a] || keep[b] || keep[c] || keep[d]) idx.push(a, c, b, b, c, d);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const map = new CanvasTexture(paintGround(size));
    map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
    const material = new MeshLambertMaterial({ map });
    // The waterline is cut out exactly, whatever the size of the triangles
    material.onBeforeCompile = s => {
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMap;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvMap = position.xz * ${UNIT}.0 + vec2(200.0, 320.0);`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vMap; ${INLAND_GLSL}`).replace('#include <map_fragment>', '#include <map_fragment>\nif (inland(vMap) < 0.0) discard;');
    };
    const mesh = new Mesh(geo, material);
    mesh.receiveShadow = true;
    return mesh;
}

/** Trees, bushes and stones at the edge, where nobody builds */
const SCENERY: [string, number, number, number][] = [
    ['🌲', 128, 88, 0.95], ['🌲', 108, 104, 0.78], ['🌲', 278, 92, 1], ['🌲', 298, 108, 0.76], ['🌲', 150, 78, 0.7], ['🌲', 258, 78, 0.72], ['🌲', 126, 128, 0.7], ['🌲', 284, 130, 0.64],
    ['🌳', 34, 232, 0.72], ['🌳', 122, 226, 0.62], ['🌲', 262, 196, 0.62], ['🌲', 146, 186, 0.6], ['🌳', 368, 216, 0.7], ['🌳', 262, 294, 0.62], ['🌲', 30, 322, 0.66], ['🌳', 144, 268, 0.5],
    ['🌳', 372, 300, 0.72], ['🌳', 136, 368, 0.6], ['🌲', 374, 398, 0.68], ['🌳', 262, 372, 0.52], ['🌳', 34, 428, 0.72], ['🌲', 52, 452, 0.62], ['🌴', 168, 536, 0.8], ['🌴', 272, 528, 0.72], ['🌴', 362, 480, 0.62],
    ['🪨', 24, 268, 0.7], ['🪨', 386, 346, 0.62], ['🪨', 250, 542, 0.7], ['🪨', 92, 530, 0.62], ['🐚', 196, 546, 0.5], ['🐚', 328, 512, 0.44], ['🍄', 118, 246, 0.42], ['🍄', 268, 318, 0.4], ['🌷', 158, 446, 0.46], ['🌷', 262, 470, 0.46], ['🌷', 142, 318, 0.42], ['🌷', 270, 226, 0.4],
];
function makeScenery(fine: number) {
    const k = new Kit(fine), rnd = random(5);
    for (const [item, x, y, s] of SCENERY) {
        const part = thing(item, fine).build();
        // Reuse the colours of the finished model
        k.merge(part, { at: [toX(x), ground(x, y) - 0.03, toZ(y)], rot: [0, rnd() * 360, 0], scale: s });
        part.dispose();
    }
    return k;
}

/** Builders' yard on an empty plot: soil, planks, a sign without words */
export function makePlot(fine: number) {
    const k = new Kit(fine);
    k.rod(0.98, 0.9, 0.05, '#c99a62', { detail: 1.4 }); k.rod(0.86, 0.84, 0.065, '#deb27a', { detail: 1.4 });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.2; k.ball(0.06 + (i % 3) * 0.012, i % 2 ? '#c3cbd9' : '#aeb8ca', { at: [Math.cos(a) * 0.92, 0.04, Math.sin(a) * 0.92], detail: 0.8 }); }
    k.box(0.72, 0.06, 0.13, '#c98a52', { at: [-0.3, 0.1, 0.36], rot: [0, 18, 0], round: 0.015 }); k.box(0.66, 0.06, 0.13, '#b9784a', { at: [-0.26, 0.15, 0.38], rot: [0, -12, 0], round: 0.015 });
    k.box(0.28, 0.24, 0.28, '#d79c64', { at: [0.44, 0.17, 0.3], rot: [0, 24, 0], round: 0.02 }); k.box(0.3, 0.05, 0.05, '#b9784a', { at: [0.44, 0.17, 0.3], rot: [0, 24, 0] });
    k.rod(0.035, 0.035, 0.62, '#96633a', { at: [0, 0.04, -0.2] }); k.box(0.56, 0.32, 0.06, '#fff3dc', { at: [0, 0.62, -0.17], round: 0.05 }); k.box(0.62, 0.38, 0.045, '#c98a52', { at: [0, 0.62, -0.185], round: 0.05 });
    return k;
}

export function makeCloud(fine: number, puffs: number[][], low = BELOW, high = WHITE) {
    const k = new Kit(fine);
    for (const [x, y, z, r] of puffs) k.ball(r, '#ffffff', { at: [x, y, z], paint: (p, c) => c.lerpColors(low, high, smooth(-0.9, 0.35, p.y / r)) });
    return k;
}
const WHITE = new Color('#ffffff'), BELOW = new Color('#c9dcf5');
/** Mist over the plots that the story has not opened yet */
export const mistOver = (places: Plot[], ground: Terrain['ground'], fine: number, chapter: number, low?: Color, high?: Color) => {
    const puffs: number[][] = [];
    for (const p of places.filter(q => q.chapter === chapter)) {
        const at = [toX(p.x), ground(p.x, p.y), toZ(p.y)];
        for (const [x, y, z, r] of [[0, 0.62, 0, 0.92], [-0.86, 0.42, 0.18, 0.66], [0.88, 0.44, 0.14, 0.68], [-0.42, 0.95, -0.24, 0.62], [0.46, 0.86, -0.2, 0.62], [0.1, 0.3, 0.62, 0.6], [-1.3, 0.22, 0.05, 0.42], [1.32, 0.24, 0, 0.42]]) puffs.push([at[0] + x, at[1] + y, at[2] + z, r]);
    }
    return makeCloud(fine, puffs, low, high);
};

function makeSea(uniforms: Record<string, IUniform>) {
    const mesh = new Mesh(new CircleGeometry(70, 48), new ShaderMaterial({
        uniforms, side: DoubleSide,
        vertexShader: 'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `varying vec3 vAt; uniform float uTime; uniform vec3 uShallow, uDeep, uFar, uFoam; ${INLAND_GLSL}
            void main() {
                vec2 m = vAt.xz * ${UNIT}.0 + vec2(200.0, 320.0);
                float t = uTime, s = -inland(m), a = atan(vAt.z, vAt.x);
                float swell = sin(vAt.x * 1.9 + t * 0.7) * sin(vAt.z * 1.6 - t * 0.55);
                vec3 col = mix(uShallow, uDeep, smoothstep(0.0, 0.62, s + swell * 0.03));
                float ripple = sin(vAt.x * 3.1 + sin(vAt.z * 2.3 + t * 0.6) * 1.4) * sin(vAt.z * 3.7 + sin(vAt.x * 1.7 - t * 0.5) * 1.4);
                col = mix(col, uFoam, 0.32 * smoothstep(0.82, 0.97, ripple) * smoothstep(0.06, 0.2, s) * (1.0 - smoothstep(0.5, 1.4, s)));
                float edge = 0.014 + 0.009 * sin(a * 7.0 + t * 0.9) + 0.005 * sin(a * 17.0 - t * 0.6);
                float ring = 0.062 + 0.018 * sin(t * 0.55) + 0.006 * sin(a * 11.0 + t);
                float foam = 1.0 - smoothstep(edge, edge + 0.007, s);
                foam = max(foam, 0.55 * (1.0 - smoothstep(0.004, 0.009, abs(s - ring))) * (0.6 + 0.4 * sin(a * 5.0)));
                col = mix(col, uFoam, foam * 0.92);
                col = mix(col, uFar, smoothstep(9.0, 34.0, length(vAt.xz)));
                gl_FragColor = vec4(col, 1.0);
                #include <colorspace_fragment>
            }`,
    }));
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
}

const places = placesOf('home');
/** Where a friend stands: beside the house, on the side with more room */
export const beside = (p: Plot) => [p.x + (p.x > 290 ? -47 : 47), p.y + 13] as const;
/** The island in the sea, where Foxi lives */
export const home: Terrain = {
    places, ground, foxHome: [214, 506], dock: [56, 572, 0.42], friendAt: beside,
    light: {
        day: { sun: '#fff1d6', power: 2.35, sky: '#eef7ff', soil: '#d8ecbc', fill: 2.05, top: '#58b4f2', low: '#cdeeff', shallow: '#7fe3e0', deep: '#2f9fe6', far: '#bfe6fb', foam: '#ffffff', night: 0 },
        evening: { sun: '#ffb27a', power: 2.3, sky: '#ffdcc4', soil: '#c3b68c', fill: 1.35, top: '#7a78c8', low: '#ffc79c', shallow: '#8fd6cf', deep: '#4a7fc4', far: '#ffc9a4', foam: '#ffffff', night: 0.55 },
        night: { sun: '#b9caff', power: 1.35, sky: '#93a5ea', soil: '#48627e', fill: 1.6, top: '#141d52', low: '#4058a8', shallow: '#4b93bd', deep: '#1f3f86', far: '#3a52a0', foam: '#a9c4f5', night: 1 },
    },
    frame: () => {
        const points: Vector3[] = [];
        for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2; points.push(new Vector3(Math.cos(t) * 4.75, 0, -0.32 + Math.sin(t) * 6.05)); }
        return [...points, new Vector3(-4.35, 0, 5.7), new Vector3(4.35, 0, 5.7), new Vector3(0.1, 1.75 + 2.7, -5.1), new Vector3(3.5, 3, -4.1), new Vector3(-3.4, 2.7, -3.5)];
    },
    build: (size, sea) => [makeSea(sea), makeLand(size)],
    scenery: makeScenery,
    sky: [[-7.4, 3.2, -7, 1.5, 0], [6.8, 4, -9, 1.8, 2], [0.5, 5.2, -13, 2.1, 1], [8.6, 2.4, 1.5, 1.1, 1]],
    mist: (fine, chapter) => mistOver(places, ground, fine, chapter),
};
