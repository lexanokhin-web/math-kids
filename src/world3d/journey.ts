import { DoubleSide, Float32BufferAttribute, LatheGeometry, Mesh, MeshBasicMaterial, RingGeometry, Color, SplineCurve, Vector2 } from 'three';
import type { IsleId } from '../world/state';
import { blend, Kit, smooth, starShape } from './kit';
import { makeCloud } from './land';

const RAINBOW = ['#ff7f9f', '#ffa95c', '#ffd84d', '#63cf8d', '#5aaef5', '#a98be8'];

/** Foxi's balloon, sewn from colourful cloth: about 2.7 units tall, the basket stands on y = 0 */
export function balloon(fine: number) {
    const k = new Kit(fine), n = 12, y = 1.72;
    const line = new SplineCurve([[0.16, -0.86], [0.36, -0.62], [0.66, -0.22], [0.78, 0.12], [0.75, 0.42], [0.58, 0.7], [0.32, 0.88], [0.001, 0.94]].map(([a, b]) => new Vector2(a, b))).getPoints(Math.round(15 * Math.max(1, fine)));
    for (let i = 0; i < n; i++) k.add(new LatheGeometry(line, Math.max(3, Math.round(3 * fine)), (i / n) * Math.PI * 2, (Math.PI * 2) / n), i % 2 ? '#fff6ea' : RAINBOW[(i / 2) % 6], { at: [0, y, 0] });
    k.ring(0.17, 0.035, '#ffd35c', { at: [0, y - 0.86, 0], rot: [90, 0, 0] });
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * Math.PI * 2; k.group({ rot: [0, (a * 180) / Math.PI, 0] }, () => k.plate([[-0.17, 0], [0.17, 0], [0, -0.2]], 0.03, i % 2 ? '#ffd35c' : '#ff9fb8', { at: [0, y + 0.02, 0.785], rot: [-8, 0, 0], bevel: 0.008 })); }
    k.plate(starShape(0.24, 0.115), 0.06, '#ffd04a', { at: [0, y + 0.36, 0.755], rot: [-20, 0, 0], bevel: 0.02, gloss: true });
    for (const s of [-1, 1]) for (const z of [-1, 1]) k.tube([[s * 0.21, 0.36, z * 0.21], [s * 0.15, 0.86, z * 0.15]], 0.013, '#fff6ea');
    // Basket
    k.rod(0.24, 0.29, 0.38, '#d79c64', { detail: 1.3 }); for (let i = 0; i < 4; i++) k.ring(0.252 + i * 0.0125, 0.026, i % 2 ? '#c98a52' : '#e3b27c', { at: [0, 0.05 + i * 0.095, 0], rot: [90, 0, 0] }); k.ring(0.295, 0.042, '#f0565b', { at: [0, 0.385, 0], rot: [90, 0, 0], detail: 1.2 }); k.rod(0.26, 0.26, 0.01, '#8a5430', { at: [0, 0.37, 0] });
    for (const a of [0.5, 2.1, 3.8, 5.3]) k.ball(0.07, '#8fc8fb', { at: [Math.sin(a) * 0.33, 0.2, Math.cos(a) * 0.33], scale: [1, 1.25, 1] });
    return k;
}

/** The shy rain cloud from the story */
export function smallCloud(fine: number, happy: boolean) {
    const tone = happy ? '#ffffff' : '#c3cbe6', low = happy ? '#cfe0fb' : '#929cc6', k = new Kit(fine);
    for (const [x, y, z, r] of [[0, 0, 0, 0.4], [-0.4, -0.08, 0, 0.27], [0.42, -0.07, 0, 0.29], [0.18, 0.2, -0.06, 0.27], [-0.2, 0.18, -0.05, 0.24], [0, -0.16, 0.12, 0.26]]) k.ball(r, tone, { at: [x, y, z], detail: 1.2, paint: (p, c) => blend(c, low, tone, smooth(-0.8, 0.3, p.y / r)) });
    k.both(() => {
        if (happy) k.tube([[0.09, 0.05, 0.385], [0.15, 0.11, 0.385], [0.21, 0.05, 0.37]], 0.017, '#2a1a36');
        else { k.ball(1, '#2a1a36', { at: [0.15, 0.06, 0.365], scale: [0.05, 0.062, 0.03], gloss: true }); k.ball(0.018, '#ffffff', { at: [0.165, 0.085, 0.395] }); k.tube([[0.09, 0.17, 0.37], [0.15, 0.175, 0.37], [0.21, 0.145, 0.35]], 0.011, '#5b6594'); }
        k.ball(1, '#ff9fc0', { at: [0.265, -0.03, 0.335], scale: [0.055, 0.034, 0.02] });
    });
    k.tube(happy ? [[-0.07, -0.02, 0.41], [0, -0.065, 0.42], [0.07, -0.02, 0.41]] : [[-0.05, -0.06, 0.41], [0, -0.035, 0.42], [0.05, -0.06, 0.41]], 0.014, '#2a1a36');
    if (happy) RAINBOW.forEach((c, i) => k.ring(0.36 - i * 0.036, 0.02, c, { at: [0.02, 0.28, -0.12], arc: 180 }));
    return k;
}
export function raindrops(fine: number, happy: boolean) {
    const k = new Kit(fine);
    for (const [i, x] of [-0.42, -0.26, -0.1, 0.06, 0.22, 0.4].entries()) k.ball(0.036, happy ? RAINBOW[i] : '#6fb4f5', { at: [x, ((i * 5) % 3) * -0.12, (i % 2) * 0.16 - 0.06], scale: [0.8, 1.5, 0.8], gloss: true });
    return k;
}

/** A wide rainbow behind the island. Both ends disappear in a cloud. */
export function rainbowSky(isle: IsleId, light: number) {
    const R = 5.65, W = 1.15, geo = new RingGeometry(R - W, R, 72, 12, 0, Math.PI), p = geo.getAttribute('position'), tones: number[] = [], c = new Color(), next = new Color();
    for (let i = 0; i < p.count; i++) { const t = Math.min(4.999, Math.max(0, ((R - Math.hypot(p.getX(i), p.getY(i))) / W) * 5)), a = Math.floor(t); c.set(RAINBOW[a]).lerp(next.set(RAINBOW[a + 1]), t - a); tones.push(c.r, c.g, c.b, smooth(0, 1.6, p.getY(i))); }
    geo.setAttribute('color', new Float32BufferAttribute(tones, 4));
    const m = new Mesh(geo, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: light, depthWrite: false, side: DoubleSide, toneMapped: false }));
    m.position.set(0.1, isle === 'cloud' ? 0.3 : -0.2, isle === 'cloud' ? -7.6 : -8.4); m.scale.y = 1.13;
    return m;
}

/** The second island as it is seen from the first one */
export function farIslet(fine: number) {
    const k = new Kit(fine);
    k.lathe([[0.001, -0.95], [0.25, -0.7], [0.6, -0.35], [0.95, -0.05], [1, 0.02]], '#c3aef5', { detail: 1.2, paint: (p, c) => blend(c, '#a48fe2', '#e6c9f2', smooth(-0.8, 0, p.y)) });
    k.lathe([[1, 0.02], [1.03, 0.06], [0.95, 0.12], [0.5, 0.18], [0.001, 0.2]], '#a4e6ba', { detail: 1.2 });
    for (const [x, z, h, r, c] of [[0, -0.1, 0.72, 0.16, '#ffc3d5'], [-0.32, 0.1, 0.46, 0.13, '#dccdff'], [0.34, 0.08, 0.5, 0.13, '#bfe3ff']] as const) { k.rod(r, r, h, c, { at: [x, 0.15, z] }); k.rod(r * 1.3, 0.01, h * 0.62, '#ffd98a', { at: [x, 0.15 + h, z], gloss: true }); }
    for (const [x, z, c] of [[-0.65, 0.2, '#ffb0cd'], [0.66, 0.24, '#cdb2fb'], [0.1, 0.45, '#8fdcc4']] as const) { k.rod(0.035, 0.03, 0.14, '#c79f8a', { at: [x, 0.12, z] }); k.ball(0.15, c, { at: [x, 0.36, z] }); }
    const puffs = makeCloud(fine * 0.8, [[-0.85, -0.35, 0.3, 0.36], [-0.35, -0.5, 0.5, 0.42], [0.3, -0.48, 0.5, 0.44], [0.85, -0.33, 0.28, 0.36], [0, -0.75, 0.3, 0.4]]).build();
    k.merge(puffs); puffs.dispose();
    return k;
}
