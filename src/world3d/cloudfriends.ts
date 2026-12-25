import type { Vector3 } from 'three';
import type { CloudKind, CritterKind } from '../world/Critter';
import { blush, DOWN, INK, limbs, type Look, nose, type Parts, roundEars, skull, snout, torso, whiskers } from './figures';
import { blend, clamp, type Kit, smooth, starShape, type Vec } from './kit';

/** Friends from the second island. The helpers of figures.ts are only used inside `build`, after both files are read. */

/** Even spread of directions on a sphere */
const around = (count: number, each: (d: Vec, i: number) => void) => {
    for (let i = 0; i < count; i++) { const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996, r = Math.sqrt(1 - y * y); each([Math.cos(a) * r, y, Math.sin(a) * r], i); }
};
const curls = (k: Kit, count: number, at: Vec, r: Vec, size: number, color: string, keep: (d: Vec) => boolean) => around(count, (d, i) => {
    if (keep(d)) k.ball(size * (0.9 + 0.2 * ((i * 7) % 5) / 5), color, { at: [at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2]], fur: 0.3, comb: d, detail: 0.85 });
});
const lyingEar = (p: Parts, color: string, inside: string, at: Vec, size: Vec, tilt: number, coat = 0.3) => p.head.both(() => p.head.group({ at, rot: [10, 12, tilt] }, () => {
    p.head.ball(1, color, { scale: size, detail: 1.4, fur: coat, comb: [1, 0, 0], warp: q => { q.y *= 1.15 - 0.55 * Math.abs(q.x + 0.1) ** 2; } });
    p.head.ball(1, inside, { at: [0, -0.01, size[2] * 0.6], scale: [size[0] * 0.72, size[1] * 0.6, size[2] * 0.6], detail: 1.1 });
}));
const spots = (q: Vector3, size: number) => Math.sin(q.x * size + 1.3 * Math.sin(q.y * size * 0.7)) * Math.sin(q.y * size * 0.9 + 1.1 * Math.sin(q.z * size)) + 0.35 * Math.sin(q.z * size * 0.8);

export const CLOUD_LOOKS: Record<CloudKind, Look> & Partial<Record<CritterKind, Look>> = {
    sheep: {
        fur: '#ffe6d2', dark: '#c9a58c', light: '#fffaf2', inner: '#ffb7c5', coat: 0.15, head: [0.5, 0.48, 0.45], size: 0.92, feet: '#8a6a58', belly: 0.3,
        eyes: { x: 0.2, y: 0.44, z: 0.42, size: 0.13, iris: '#6b4a2e' }, mouth: { y: 0.18, z: 0.58, w: 0.12, on: [0, 0.24, 0.4, 0.2, 0.14, 0.18] },
        build(p, look) {
            torso(p, look); limbs(p, look, '#fffaf2'); skull(p, look);
            snout(p, '#fff0e4', 0.24, 0.4, [0.2, 0.14, 0.18], 0.2); nose(p, '#e88a9c', 0.305, 0.565, 0.055);
            curls(p.head, 58, [0, 0.45, -0.03], [0.48, 0.48, 0.44], 0.155, '#fffaf0', d => d[1] > 0.52 || (d[2] < 0.02 && d[1] > -0.62));
            curls(p.body, 50, [0, 0.55, 0], [0.33, 0.38, 0.3], 0.14, '#fffaf0', d => d[1] < 0.72);
            lyingEar(p, look.fur, look.inner, [0.6, 0.5, 0.02], [0.2, 0.095, 0.07], -22);
            p.tail.ball(0.13, '#fffaf0', { at: [0, 0.05, -0.14], fur: 0.5 });
            // Her own knitting
            p.body.ring(0.25, 0.075, '#9d7bea', { at: [0, 0.915, 0.03], rot: [97, 0, 0], scale: [1.12, 1, 0.9], detail: 1.4, fur: 0.18, paint: (q, c) => { if (Math.sin(Math.atan2(q.y, q.x) * 9) > 0) c.set('#c9b4f7'); } });
        },
    },
    hippo: {
        fur: '#a99bd3', dark: '#8576b6', light: '#d9cff2', inner: '#f3b3cc', coat: 0, head: [0.55, 0.48, 0.47], size: 1.08, belly: 0.66,
        eyes: { x: 0.2, y: 0.6, z: 0.415, size: 0.115, iris: '#5b3a2a' }, mouth: { y: 0.155, z: 0.69, w: 0.2, on: [0, 0.27, 0.42, 0.37, 0.235, 0.27] },
        facePaint: (q, c) => blend(c, '#a99bd3', '#ff9fc0', blush(q) * 0.55),
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.ball(1, '#c3b7e6', { at: [0, 0.27, 0.42], scale: [0.37, 0.235, 0.27], detail: 1.7 });
            p.head.both(() => {
                p.head.ball(0.075, '#c3b7e6', { at: [0.15, 0.475, 0.5], scale: [1.1, 0.8, 1.1] }); p.head.ball(1, '#6c5c9e', { at: [0.155, 0.5, 0.555], scale: [0.034, 0.026, 0.026] });
                p.head.box(0.075, 0.085, 0.05, '#ffffff', { at: [0.13, 0.115, 0.612], rot: [14, 10, 0], round: 0.02 });
                p.head.ball(1, look.fur, { at: [0.35, 0.86, -0.02], rot: [0, 0, -24], scale: [0.105, 0.125, 0.065], detail: 1.2 }); p.head.ball(1, look.inner, { at: [0.35, 0.86, 0.03], rot: [0, 0, -24], scale: [0.062, 0.08, 0.035] });
            });
            p.tail.tube([[0, 0, 0], [0.05, 0.02, -0.12], [0.12, 0.1, -0.16]], t => 0.045 - 0.02 * t, look.dark);
            // Apron with a strawberry
            p.body.ball(1, '#fff6ee', { at: [0, 0.53, 0.012], scale: [0.395, 0.46, 0.36], detail: 1.7, warp: q => { const s = Math.abs(q.x); if (q.z < 0.1) q.z = Math.max(q.z, 0.05); if (q.y > 0.18) q.y = 0.18 + (q.y - 0.18) * 0.1; if (s > 0.62) q.x *= 0.62 / s; const k = 1 + 0.14 * smooth(0.5, -0.7, q.y); q.x *= k; q.z *= k; } });
            p.body.ball(1, '#f0565b', { at: [0, 0.44, 0.385], scale: [0.07, 0.08, 0.03] }); p.body.ball(1, '#4cc27a', { at: [0, 0.51, 0.388], scale: [0.055, 0.02, 0.025] });
        },
    },
    duck: {
        fur: '#ffd84f', dark: '#eeb52b', light: '#fff2b8', inner: '#ffd84f', coat: 0.45, head: [0.54, 0.51, 0.48], size: 0.86, feet: '#ff9a2e', belly: 0.7, brow: 'none',
        eyes: { x: 0.215, y: 0.47, z: 0.435, size: 0.138, iris: '#3c6fb0' },
        facePaint: (q, c) => blend(c, '#ffd84f', '#ff9a6b', blush(q) * 0.6),
        build(p, look) {
            torso(p, look); skull(p, look);
            for (const [wing, s] of [[p.armL, 1], [p.armR, -1]] as const) wing.ball(1, look.fur, { at: [s * 0.08, -0.19, 0.01], rot: [0, 0, s * 14], scale: [0.085, 0.27, 0.16], detail: 1.5, fur: 0.45, comb: DOWN, paint: (q, c) => blend(c, look.fur, look.dark, smooth(0, -0.8, q.y)) });
            for (const [foot, s] of [[p.legL, 1], [p.legR, -1]] as const) { foot.rod(0.038, 0.042, 0.2, '#f08c22', { at: [0, -0.215, 0.02] }); foot.ball(1, '#ff9a2e', { at: [s * 0.03, -0.218, 0.1], rot: [0, s * 12, 0], scale: [0.14, 0.045, 0.19], detail: 1.3 }); }
            for (const [x, h, t] of [[-0.04, 0.2, 14], [0.04, 0.24, -8], [0.1, 0.16, -30]]) p.head.group({ at: [x, 0.9, -0.02], rot: [-14, 0, t] }, () => p.head.ball(1, look.fur, { at: [0, h * 0.4, 0], scale: [0.04, h * 0.6, 0.035], fur: 0.3, comb: [0, 1, 0] }));
            p.tail.group({ at: [0, 0.02, -0.12], rot: [-52, 0, 0] }, () => p.tail.ball(1, look.dark, { at: [0, 0.08, 0], scale: [0.13, 0.17, 0.05], fur: 0.4, comb: [0, 1, 0] }));
            // Bag with a letter, cap of the cloud post
            p.body.tube([[-0.2, 0.93, 0.06], [-0.04, 0.78, 0.31], [0.16, 0.58, 0.38], [0.33, 0.42, 0.24], [0.3, 0.46, -0.16], [0, 0.76, -0.31], [-0.2, 0.93, -0.06]], 0.026, '#3d78c9');
            p.body.group({ at: [0.37, 0.36, 0.17], rot: [0, 58, -6] }, () => { p.body.box(0.26, 0.2, 0.1, '#4d8fe3', { round: 0.03 }); p.body.box(0.17, 0.12, 0.02, '#ffffff', { at: [0.02, 0.11, 0.02], rot: [0, 0, 8], round: 0.008 }); p.body.box(0.27, 0.09, 0.11, '#3d78c9', { at: [0, 0.055, 0.008], round: 0.03 }); p.body.ball(0.02, '#ffd34d', { at: [0, 0.02, 0.066] }); });
        },
    },
    elephant: {
        fur: '#93b1dc', dark: '#7393c2', light: '#dce8f8', inner: '#ffb7cc', coat: 0, head: [0.54, 0.5, 0.47], size: 1.12, belly: 0.62,
        eyes: { x: 0.225, y: 0.5, z: 0.422, size: 0.128, iris: '#5b3a2a' }, mouth: { y: 0.09, z: 0.46, w: 0.12, on: [0, 0.42, 0.02, 0.54, 0.5, 0.47] },
        facePaint: (q, c) => blend(c, '#93b1dc', '#ff9fc0', blush(q) * 0.55),
        build(p, look) {
            torso(p, look); limbs(p, look, look.fur, look.fur); skull(p, look);
            for (const foot of [p.legL, p.legR]) for (const x of [-0.06, 0.02, 0.1]) foot.ball(0.026, '#ffffff', { at: [x, -0.24, 0.24], scale: [1, 0.8, 0.6] });
            p.head.both(() => p.head.group({ at: [0.72, 0.5, -0.1], rot: [0, -26, -6] }, () => {
                const flap = (q: Vector3) => { q.y *= 1 + 0.12 * q.x; if (q.x < 0) q.x *= 0.8; };
                p.head.ball(1, look.fur, { scale: [0.36, 0.4, 0.06], detail: 1.7, warp: flap }); p.head.ball(1, look.inner, { at: [0, -0.01, 0.035], scale: [0.26, 0.3, 0.04], detail: 1.4, warp: flap });
            }));
            // Trunk, lifted as if he were about to spray
            p.head.tube([[0, 0.4, 0.38], [0, 0.33, 0.58], [0.02, 0.19, 0.72], [0.08, 0.1, 0.85], [0.17, 0.14, 0.95], [0.2, 0.25, 0.97]], t => 0.125 - 0.055 * smooth(0, 0.8, t), look.fur, { detail: 1.8, paint: (q, c) => { if (Math.sin(q.z * 52 - q.y * 34) > 0.72) c.set('#7f9fce'); } });
            p.head.ball(1, '#7393c2', { at: [0.203, 0.275, 0.972], scale: [0.045, 0.02, 0.045] });
            for (const [x, h] of [[-0.05, 0.16], [0.03, 0.2], [0.1, 0.14]]) p.head.group({ at: [x, 0.89, 0.02], rot: [-8, 0, -x * 200] }, () => p.head.rod(0.022, 0.006, h, '#5f7fb0'));
            p.tail.tube([[0, 0, 0], [0.08, -0.02, -0.14], [0.2, 0.04, -0.2]], 0.026, look.dark); p.tail.ball(0.05, '#5f7fb0', { at: [0.22, 0.05, -0.21], fur: 0.6 });
        },
    },
    lion: {
        fur: '#ffc766', dark: '#dd9a35', light: '#fff1d2', inner: '#ffdca0', coat: 0.35, head: [0.53, 0.5, 0.46], size: 1.04,
        eyes: { x: 0.205, y: 0.46, z: 0.43, size: 0.135, iris: '#8a5a1c' }, mouth: { y: 0.185, z: 0.615, w: 0.14, on: [0, 0.24, 0.45, 0.215, 0.12, 0.15] },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            // Mane: two rows of thick locks
            for (const [n, r, z, s, c] of [[15, 0.6, -0.02, 0.19, '#c8702a'], [13, 0.56, -0.2, 0.23, '#a9571d']] as const) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + z; p.head.ball(s, c, { at: [Math.sin(a) * r, 0.44 + Math.cos(a) * r * 0.95, z], scale: [1, 1, 0.8], fur: 1, comb: [Math.sin(a), Math.cos(a), -0.2], detail: 0.85 }); }
            p.head.ball(0.34, '#a9571d', { at: [0, 0.45, -0.3], fur: 0.8, detail: 0.8 });
            for (const [x, t] of [[-0.1, 16], [0.02, -4], [0.13, -22]]) p.head.group({ at: [x, 0.89, 0.24], rot: [30, 0, t] }, () => p.head.ball(1, '#c8702a', { scale: [0.085, 0.14, 0.07], fur: 0.8, comb: [0, 1, 0.3] }));
            roundEars(p, look, 0.43, 0.88, 0.155, look.inner);
            for (const s of [-1, 1]) p.head.ball(1, look.light, { at: [s * 0.08, 0.24, 0.46], scale: [0.125, 0.105, 0.135], detail: 1.2, fur: 0.25, comb: [s, -0.3, -0.6] });
            nose(p, '#8a4030', 0.32, 0.595, 0.075); whiskers(p, '#c79243', 0.24, 0.53);
            p.tail.tube([[0, -0.05, 0], [0.22, -0.1, -0.16], [0.5, 0.04, -0.2], [0.62, 0.32, -0.14], [0.56, 0.52, -0.1]], 0.042, look.fur, { fur: 0.2 }); p.tail.ball(1, '#c8702a', { at: [0.57, 0.62, -0.09], scale: [0.11, 0.15, 0.11], fur: 1, comb: [0, 1, 0] });
        },
    },
    dog: {
        fur: '#fff3e0', dark: '#b8733a', light: '#ffffff', inner: '#b8733a', coat: 0.75, head: [0.56, 0.51, 0.48], size: 0.98, paws: '#fff3e0', feet: '#fff3e0',
        eyes: { x: 0.21, y: 0.465, z: 0.445, size: 0.135, iris: '#6b3f1c' }, mouth: { y: 0.18, z: 0.65, w: 0.15, on: [0, 0.24, 0.45, 0.215, 0.145, 0.2] },
        facePaint: (q, c) => blend(c, '#fff3e0', '#cf8a4c', smooth(1.02, 0.94, Math.hypot((q.x - 0.44) / 0.42, (q.y - 0.16) / 0.52)) * smooth(-0.5, 0.1, q.z)),
        bodyPaint: (q, c) => blend(c, '#fff3e0', '#cf8a4c', smooth(1.02, 0.94, Math.hypot((q.x + 0.62) / 0.5, (q.y - 0.02) / 0.5, (q.z + 0.3) / 0.8))),
        build(p, look) {
            torso(p, look); limbs(p, look, look.fur, look.fur); skull(p, look);
            p.head.both(() => p.head.group({ at: [0.5, 0.6, 0.0], rot: [4, 10, 16] }, () => p.head.ball(1, look.dark, { at: [0.05, -0.12, 0], scale: [0.14, 0.34, 0.09], detail: 1.6, fur: 0.6, comb: DOWN, warp: q => { q.x *= 0.7 + 0.42 * smooth(0.8, -0.7, q.y); q.x -= 0.55 * smooth(0.3, 1, q.y); } })));
            snout(p, '#ffffff', 0.24, 0.45, [0.215, 0.145, 0.2], 0.6); nose(p, '#33201b', 0.33, 0.645, 0.085);
            p.head.tube([[0, 0.28, 0.652], [0, 0.24, 0.656], [0, 0.19, 0.648]], 0.009, INK);
            p.tail.tube([[0, -0.05, 0.02], [0.14, 0.04, -0.14], [0.3, 0.26, -0.16], [0.28, 0.48, -0.12], [0.14, 0.52, -0.1]], t => 0.085 - 0.03 * t, look.fur, { detail: 1.3, fur: 0.9, comb: [0, 1, 0], paint: (q, c) => blend(c, look.fur, look.dark, smooth(0.34, 0.26, q.y)) });
            // Pilot's scarf, blowing to one side
            p.body.ring(0.245, 0.068, '#f0565b', { at: [0, 0.92, 0.02], rot: [97, 0, 0], scale: [1.1, 1, 0.85], detail: 1.4 });
            p.body.tube([[-0.2, 0.9, 0.18], [-0.38, 0.88, 0.18], [-0.52, 0.96, 0.1], [-0.68, 0.93, 0.06]], t => 0.045 + 0.02 * t, '#f0565b', { detail: 1.2, warp: q => { q.z *= 0.8; } });
        },
    },
    raccoon: {
        fur: '#98a2b5', dark: '#3b4258', light: '#f6f8fc', inner: '#5a6480', coat: 0.95, head: [0.57, 0.5, 0.48], size: 0.94, paws: '#3b4258',
        eyes: { x: 0.21, y: 0.445, z: 0.445, size: 0.128, iris: '#8a5a2a' }, mouth: { y: 0.185, z: 0.63, w: 0.13, on: [0, 0.235, 0.44, 0.19, 0.125, 0.19] },
        facePaint: (q, c) => {
            const x = Math.abs(q.x), front = smooth(-0.1, 0.2, q.z), mask = smooth(1.06, 0.94, Math.hypot((x - 0.42) / 0.42, (q.y - 0.03 + 0.24 * (x - 0.36)) / 0.27)), white = smooth(1.05, 0.95, Math.hypot((x - 0.38) / 0.5, (q.y - 0.02) / 0.46));
            blend(c, '#98a2b5', '#f6f8fc', white * front); if (mask * front > 0.02) blend(c, white * front > 0.5 ? '#f6f8fc' : '#98a2b5', '#3b4258', mask * front);
        },
        bodyPaint: (q, c) => { blend(c, '#98a2b5', '#e4e8f0', smooth(0.7, 0.54, Math.hypot(q.x, (q.y + 0.1) * 0.72)) * smooth(0.1, 0.35, q.z)); },
        build(p, look) {
            torso(p, look); limbs(p, look, '#7f8aa0', '#7f8aa0'); skull(p, look);
            p.head.both(() => p.head.group({ at: [0.4, 0.82, -0.02], rot: [-6, 12, -26] }, () => {
                const ear = (q: Vector3) => { q.x *= 1.05 - 0.55 * smooth(-0.6, 1, q.y); if (q.z > 0) q.z *= 0.35; };
                p.head.ball(1, look.fur, { scale: [0.21, 0.24, 0.09], detail: 1.5, fur: 0.45, comb: [0, 1, 0], warp: ear, paint: (q, c) => blend(c, look.fur, '#3b4258', smooth(0.35, 0.7, q.y)) }); p.head.ball(1, '#f6f8fc', { at: [0, -0.02, 0.028], scale: [0.15, 0.18, 0.045], detail: 1.2, warp: ear }); p.head.ball(1, '#5a6480', { at: [0, -0.05, 0.05], scale: [0.09, 0.12, 0.04], detail: 1, warp: ear });
            }));
            snout(p, '#ffffff', 0.235, 0.44, [0.19, 0.125, 0.19], 0.5); nose(p, '#22283d', 0.31, 0.62, 0.068);
            p.tail.tube([[0, 0, 0.04], [0.18, -0.04, -0.12], [0.44, 0.02, -0.18], [0.62, 0.22, -0.14], [0.68, 0.5, -0.1], [0.62, 0.72, -0.08]], t => 0.08 + 0.09 * Math.sin(Math.PI * clamp(t * 0.9 + 0.06)), look.fur, { detail: 1.8, fur: 0.9, comb: q => (q.x > 0.5 ? [0, 1, 0] : [1, 0.2, 0]), paint: (q, c) => { if (Math.sin((q.x * 0.7 + q.y) * 17) > 0.05) c.set('#3b4258'); } });
            // He paints, and you can see it
            for (const [x, y, r, c] of [[-0.15, 0.62, 0.075, '#f0565b'], [0.16, 0.5, 0.085, '#4d9bf5'], [-0.08, 0.36, 0.065, '#ffd04a'], [0.1, 0.72, 0.045, '#4cc27a']] as const) p.body.ball(1, c, { at: [x, y, 0.366 + (0.5 - Math.abs(y - 0.5)) * 0.03 - Math.abs(x) * 0.26], rot: [0, x * 90, 0], scale: [r, r, 0.022] });
            p.head.ball(1, '#4d9bf5', { at: [0.3, 0.725, 0.385], rot: [-30, 34, 0], scale: [0.055, 0.055, 0.02] });
        },
    },
    turtle: {
        fur: '#9ed66b', dark: '#6fae45', light: '#fbe9a8', inner: '#9ed66b', coat: 0, head: [0.52, 0.48, 0.45], size: 0.9, brow: 'none', belly: 0.8,
        eyes: { x: 0.2, y: 0.47, z: 0.405, size: 0.13, iris: '#7a4a1c' }, mouth: { y: 0.2, z: 0.46, w: 0.16, on: [0, 0.42, 0.02, 0.52, 0.48, 0.45] },
        facePaint: (q, c) => blend(c, '#9ed66b', '#ff9a8a', blush(q) * 0.6),
        bodyPaint: (q, c) => { const rib = Math.abs(Math.sin(q.y * 7.5)) < 0.12 || Math.abs(q.x) < 0.02 ? '#e6cd78' : '#fbe9a8'; blend(c, '#9ed66b', rib, smooth(0.78, 0.7, Math.hypot(q.x, (q.y + 0.05) * 0.8)) * smooth(0.1, 0.3, q.z)); },
        build(p, look) {
            torso(p, look); limbs(p, look, look.fur, look.fur); skull(p, look);
            // Shell with plates
            p.body.ball(1, '#c07a3e', { at: [0, 0.55, -0.1], scale: [0.5, 0.54, 0.4], detail: 2, warp: q => { if (q.z > 0.1) q.z = 0.1; }, paint: (q, c) => { const a = Math.atan2(q.x, q.y), r = Math.hypot(q.x, q.y), line = Math.min(Math.abs(r - 0.4), Math.abs(r - 0.82) * 1.2, r > 0.4 && r < 0.82 ? Math.abs(((a / (Math.PI / 3) + 20.5) % 1) - 0.5) * r : 1); blend(c, '#8f5526', '#cf8a4a', smooth(0.02, 0.07, line)); } });
            p.body.ring(0.475, 0.055, '#e2b267', { at: [0, 0.55, -0.06], scale: [1, 1.09, 1], detail: 1.6 });
            p.head.both(() => p.head.ball(0.012, INK, { at: [0.04, 0.34, 0.468] }));
            // Round glasses and a flower
            for (const s of [-1, 1]) { p.head.ring(0.152, 0.014, '#e8713c', { at: [s * 0.2, 0.468, 0.5], rot: [0, s * 14, 0], detail: 1.6 }); p.head.tube([[s * 0.35, 0.5, 0.46], [s * 0.48, 0.52, 0.28], [s * 0.53, 0.52, 0.05]], 0.012, '#e8713c'); }
            p.head.tube([[-0.05, 0.485, 0.53], [0, 0.5, 0.54], [0.05, 0.485, 0.53]], 0.013, '#e8713c');
            p.head.group({ at: [0.2, 0.86, 0.14], rot: [-44, 20, 0], scale: 1.7 }, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; p.head.ball(0.05, '#ff8fb0', { at: [Math.cos(a) * 0.058, Math.sin(a) * 0.058, 0], scale: [1, 1, 0.5] }); } p.head.ball(0.04, '#fff3b0', { at: [0, 0, 0.02], scale: [1, 1, 0.7] }); });
            p.tail.rod(0.07, 0.01, 0.2, look.fur, { at: [0, -0.06, -0.14], rot: [-100, 0, 0] });
        },
    },
    monkey: {
        fur: '#97613c', dark: '#6f4327', light: '#f7d7ad', inner: '#f3c493', coat: 0.8, head: [0.54, 0.51, 0.47], size: 0.92, paws: '#f3c493', feet: '#f3c493',
        eyes: { x: 0.185, y: 0.47, z: 0.442, size: 0.128, iris: '#6b3f1c' }, mouth: { y: 0.17, z: 0.62, w: 0.18, on: [0, 0.235, 0.41, 0.28, 0.165, 0.2] },
        facePaint: (q, c) => { const x = Math.abs(q.x), lobe = Math.hypot((x - 0.33) / 0.4, (q.y - 0.08) / 0.44), jaw = Math.hypot(x / 0.66, (q.y + 0.4) / 0.42); blend(c, '#97613c', '#f7d7ad', smooth(1.06, 0.95, Math.min(lobe, jaw)) * smooth(0, 0.2, q.z)); if (q.z > 0.2) blend(c, `#${c.getHexString()}`, '#ff9aa0', blush(q) * 0.4); },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.both(() => { p.head.ball(1, look.fur, { at: [0.57, 0.46, -0.03], scale: [0.19, 0.2, 0.08], detail: 1.4, fur: 0.4 }); p.head.ball(1, look.inner, { at: [0.575, 0.455, 0.02], scale: [0.125, 0.135, 0.05], detail: 1.2 }); });
            p.head.ball(1, '#f9e0bd', { at: [0, 0.235, 0.41], scale: [0.28, 0.165, 0.2], detail: 1.5 });
            p.head.both(() => p.head.ball(1, '#8a5a3a', { at: [0.036, 0.335, 0.578], scale: [0.018, 0.013, 0.012] }));
            for (const [x, t] of [[-0.05, 14], [0.05, -14]]) p.head.group({ at: [x, 0.93, 0.08], rot: [4, 0, t] }, () => p.head.ball(1, look.fur, { scale: [0.05, 0.12, 0.05], fur: 0.8, comb: [0, 1, 0] }));
            p.tail.tube([[0, -0.05, 0.02], [0.24, -0.16, -0.16], [0.56, -0.02, -0.2], [0.68, 0.3, -0.16], [0.52, 0.54, -0.12], [0.34, 0.42, -0.1], [0.42, 0.28, -0.08]], t => 0.055 - 0.012 * t, look.fur, { detail: 1.7, fur: 0.4 });
            // Red waistcoat of the circus
            p.body.both(() => p.body.ball(1, '#e8454f', { at: [0, 0.56, 0], scale: [0.405, 0.45, 0.365], detail: 1.9, warp: q => { if (q.x < 0.36) { q.x = 0.36; const r = Math.sqrt(Math.max(0, 1 - q.y * q.y - 0.13)); q.z = Math.sign(q.z || 1) * Math.min(Math.abs(q.z), r); } if (q.y > 0.62) q.y = 0.62; if (q.y < -0.5) q.y = -0.5; const k = 1 + 0.14 * smooth(0.5, -0.7, q.y); q.x *= k; q.z *= k; } }));
            for (const y of [0.42, 0.56]) p.body.both(() => p.body.ball(0.026, '#ffd34d', { at: [0.2, y, 0.345], gloss: true }));
        },
    },
    sloth: {
        fur: '#b8a083', dark: '#7a604a', light: '#efe2cc', inner: '#b8a083', coat: 1.15, head: [0.56, 0.49, 0.47], size: 0.95, paws: '#e6d6bd', feet: '#e6d6bd', brow: 'none',
        eyes: { x: 0.215, y: 0.43, z: 0.45, size: 0.108, iris: '#5b3a22' }, mouth: { y: 0.2, z: 0.585, w: 0.15, on: [0, 0.25, 0.4, 0.19, 0.12, 0.16] },
        facePaint: (q, c) => {
            const x = Math.abs(q.x), front = smooth(-0.05, 0.2, q.z), face = smooth(1.06, 0.95, Math.hypot(x / 0.74, (q.y + 0.08) / 0.62)) * front, stripe = smooth(1.08, 0.92, Math.hypot((x - 0.44 - 0.2 * (-q.y - 0.02)) / 0.27, (q.y + 0.03) / 0.2)) * front;
            blend(c, '#b8a083', '#f1e5d1', face); if (stripe > 0.02) blend(c, face > 0.5 ? '#f1e5d1' : '#b8a083', '#7a604a', stripe);
        },
        build(p, look) {
            torso(p, look); limbs(p, look, look.fur, look.fur, 0.9); skull(p, look);
            p.head.ball(1, '#f6ecdb', { at: [0, 0.25, 0.4], scale: [0.19, 0.12, 0.16], detail: 1.3, fur: 0.25 }); nose(p, '#4a3428', 0.325, 0.55, 0.08);
            for (const [x, t] of [[-0.2, 40], [-0.08, 20], [0.05, -6], [0.17, -30]]) p.head.group({ at: [x, 0.84, 0.26], rot: [48, 0, t] }, () => p.head.ball(1, '#a58c6f', { scale: [0.09, 0.15, 0.05], fur: 1, comb: [0, -0.6, 1] }));
            for (const [arm, s] of [[p.armL, 1], [p.armR, -1]] as const) for (const x of [-0.045, 0, 0.045]) arm.tube([[s * 0.068 + x, -0.48, 0.1], [s * 0.068 + x, -0.55, 0.13], [s * 0.068 + x, -0.58, 0.18]], t => 0.019 * (1 - 0.6 * t), '#6b5545');
            p.tail.ball(0.09, look.fur, { at: [0, 0.02, -0.12], fur: 0.8 });
            // Nightcap: he has just got up
            p.head.group({ at: [0.05, 0.84, -0.03], rot: [-12, 0, -12] }, () => { p.head.ball(1, '#7fb2ee', { scale: [0.38, 0.27, 0.36], detail: 1.4, warp: q => { if (q.y < 0) q.y = 0; }, paint: (q, c) => { if (Math.sin(q.y * 22) > 0) c.set('#ffffff'); } }); p.head.tube([[0, 0.2, 0], [0.16, 0.34, -0.02], [0.4, 0.28, 0], [0.5, 0.06, 0.03]], t => 0.17 * (1 - 0.8 * t), '#7fb2ee', { detail: 1.3 }); p.head.ball(0.085, '#ffffff', { at: [0.51, 0.02, 0.04], fur: 0.7 }); p.head.ring(0.375, 0.05, '#ffffff', { at: [0, 0.01, 0], rot: [90, 0, 0], fur: 0.3, detail: 1.2 }); });
        },
    },
    giraffe: {
        fur: '#ffd479', dark: '#c0763a', light: '#fff3d8', inner: '#ffc1b0', coat: 0.12, head: [0.44, 0.42, 0.41], size: 0.94, feet: '#a8642f', belly: 0.4,
        eyes: { x: 0.185, y: 0.92, z: 0.375, size: 0.118, iris: '#6b3f1c' }, mouth: { y: 0.655, z: 0.66, w: 0.14, on: [0, 0.73, 0.42, 0.225, 0.155, 0.235] },
        bodyPaint: (q, c) => blend(c, '#ffd479', '#d08a45', smooth(0.3, 0.38, spots(q, 8.5)) * smooth(0.36, 0.5, Math.hypot(q.x, q.z < 0 ? 1 : 0, q.y * 0.3))),
        build(p, look) {
            const patch = (q: Vector3, c: Parameters<typeof blend>[0]) => blend(c, '#ffd479', '#d08a45', smooth(0.36, 0.46, spots(q, 15)));
            torso(p, look); limbs(p, look);
            p.head.tube([[0, -0.1, 0], [0, 0.15, 0.01], [0, 0.42, 0], [0, 0.62, 0]], t => 0.21 - 0.05 * t, look.fur, { detail: 2, paint: patch });
            p.head.ball(1, look.fur, { at: [0, 0.86, 0.02], scale: look.head, detail: 1.8, paint: (q, c) => { blend(c, '#ffd479', '#d08a45', smooth(0.45, 0.55, spots(q, 6.4)) * smooth(0.2, -0.1, q.z)); if (q.z > 0) blend(c, `#${c.getHexString()}`, '#ff9aa0', blush(q) * 0.5); } });
            p.head.ball(1, look.light, { at: [0, 0.73, 0.42], scale: [0.225, 0.155, 0.235], detail: 1.5 });
            p.head.both(() => {
                p.head.ball(1, '#c98a5a', { at: [0.08, 0.8, 0.618], rot: [0, 20, 0], scale: [0.024, 0.017, 0.016] });
                p.head.group({ at: [0.15, 1.2, -0.02], rot: [-6, 0, -12] }, () => { p.head.rod(0.042, 0.032, 0.2, look.fur); p.head.ball(0.062, '#8f5426', { at: [0, 0.22, 0], fur: 0.3 }); });
            });
            lyingEar(p, look.fur, look.inner, [0.52, 1.04, -0.06], [0.19, 0.095, 0.06], 24, 0.2);
            for (let i = 0; i < 9; i++) p.head.ball(1, '#a8642f', { at: [0, 0.02 + i * 0.13, i < 5 ? -0.21 + i * 0.012 : -0.17 - Math.sin((i - 4) * 0.62) * 0.24], scale: [0.045, 0.085, 0.07], fur: 0.5, comb: [0, 0.4, -1] });
            p.tail.tube([[0, 0, 0], [0.1, -0.02, -0.14], [0.24, 0.02, -0.18]], 0.028, look.fur); p.tail.ball(0.055, '#8f5426', { at: [0.27, 0.03, -0.19], fur: 0.8 });
        },
    },
    unicorn: {
        fur: '#ffffff', dark: '#c9b2ff', light: '#ffffff', inner: '#ffc4dd', coat: 0.3, head: [0.51, 0.5, 0.46], size: 1, feet: '#c9a7ff', paws: '#d9c2ff', brow: 'none',
        eyes: { x: 0.215, y: 0.49, z: 0.408, size: 0.142, iris: '#8a5fd6' }, mouth: { y: 0.165, z: 0.66, w: 0.13, on: [0, 0.23, 0.43, 0.24, 0.155, 0.23] },
        build(p, look) {
            const colors = ['#ff8fb8', '#ffb86b', '#ffe07a', '#7fe0b0', '#7fbcff', '#b794ff'];
            torso(p, look); limbs(p, look, look.fur, look.fur); skull(p, look);
            p.head.ball(1, '#ffe9f2', { at: [0, 0.23, 0.43], scale: [0.24, 0.155, 0.23], detail: 1.5 }); p.head.both(() => p.head.ball(1, '#e0a3c0', { at: [0.085, 0.28, 0.63], rot: [0, 20, 0], scale: [0.024, 0.017, 0.016] }));
            p.head.both(() => p.head.group({ at: [0.32, 0.9, -0.04], rot: [-6, 14, -18] }, () => { const ear = (q: Vector3) => { q.x *= 1.1 - 0.8 * smooth(-0.4, 1, q.y); if (q.z > 0) q.z *= 0.4; }; p.head.ball(1, '#f3eaff', { scale: [0.14, 0.24, 0.08], detail: 1.4, fur: 0.2, comb: [0, 1, 0], warp: ear }); p.head.ball(1, look.inner, { at: [0, -0.02, 0.02], scale: [0.085, 0.17, 0.045], warp: ear }); }));
            // Golden horn
            p.head.group({ at: [0, 0.87, 0.2], rot: [20, 0, 0] }, () => { p.head.rod(0.085, 0.008, 0.46, '#ffcf45', { gloss: true, detail: 1.4 }); for (let i = 0; i < 5; i++) p.head.ring(0.084 - i * 0.0152, 0.013, '#f3ab22', { at: [0, 0.03 + i * 0.085, 0], rot: [82, 0, 14], detail: 0.9 }); });
            // Mane in all colours of the rainbow
            for (let i = 0; i < 6; i++) { const a = -0.2 + i * 0.47; p.head.ball(1, colors[i], { at: [Math.sin(i * 2.1) * 0.05, 0.42 + Math.cos(a) * 0.52, -0.02 - Math.sin(a) * 0.5], rot: [-a * 57, 0, 0], scale: [0.17, 0.13, 0.19], fur: 0.9, comb: [0.3, -0.5, -0.6], detail: 1.1 }); }
            for (const [x, y, c, t] of [[-0.12, 0.88, '#ff8fb8', 34], [-0.21, 0.79, '#b794ff', 52], [0.11, 0.89, '#7fbcff', -30]] as const) p.head.group({ at: [x, y, 0.3], rot: [30, 0, t] }, () => p.head.ball(1, c, { scale: [0.07, 0.15, 0.06], fur: 0.6, comb: [0, -1, 0.3] }));
            for (const [i, x] of [-0.07, 0.0, 0.07].entries()) p.tail.tube([[x * 0.4, 0.02, 0], [0.18 + x, 0.02, -0.16], [0.42 + x, 0.2 - x, -0.2], [0.56 + x * 1.6, 0.46, -0.14], [0.72 + x, 0.6 - x * 2, -0.1]], t => 0.03 + 0.075 * Math.sin(Math.PI * clamp(t * 0.9 + 0.08)), colors[i * 2], { detail: 1.2, fur: 0.7, comb: [0.4, 1, 0] });
            p.body.plate(starShape(0.085, 0.04), 0.03, '#ffd45a', { at: [0, 0.6, 0.35], rot: [-8, 0, 0], bevel: 0.01, gloss: true });
        },
    },
};
