import { Bone, BufferAttribute, Group, type Material, Matrix4, Mesh, Skeleton, SkinnedMesh, type Vector3 } from 'three';
import type { CritterKind, Mood, Outfit } from '../world/Critter';
import { blend, clamp, Kit, type Paint, smooth, type Vec } from './kit';
import { dress } from './clothes';
import { CLOUD_LOOKS } from './cloudfriends';

/** Joints in the figure's own space. A figure is about 2 units tall and looks towards +z. */
const NECK: Vec = [0, 0.93, 0.02], ARM: Vec = [0.31, 0.83, 0.05], LEG: Vec = [0.17, 0.27, 0.02], TAIL: Vec = [0, 0.3, -0.24];
export const INK = '#2a1a16';

export type Face = 'open' | 'happy' | 'blink' | 'think';
type Limb = 'armL' | 'armR' | 'legL' | 'legR';
type PartName = 'body' | 'head' | 'tail' | Limb;
export type Parts = Record<PartName, Kit>;

export interface Look {
    fur: string; dark: string; light: string; inner: string;
    /** Length of the coat, 0 = smooth skin */
    coat: number;
    /** Radii of the head */
    head: Vec;
    eyes: { x: number; y: number; z: number; size: number; iris: string };
    brow?: string;
    /** `on`: centre and radii of the snout the mouth lies on */
    mouth?: { y: number; z: number; w: number; on?: readonly [number, number, number, number, number, number] };
    size?: number;
    paws?: string; feet?: string;
    belly?: number;
    facePaint?: Paint; bodyPaint?: Paint;
    build: (p: Parts, look: Look) => void;
}

/** Eye with white, iris, pupil and two lights, sitting on the head and looking slightly outwards */
function eye(k: Kit, x: number, y: number, z: number, size: number, iris: string, look: [number, number] = [0, 0]) {
    const lx = look[0] * 0.18 - x * 0.24, ly = look[1] * 0.18 - 0.02;
    k.group({ at: [x, y, z], rot: [-4, x * 62, 0], scale: size }, () => {
        k.ball(1, '#ffffff', { gloss: true, scale: [0.92, 1.06, 0.42], detail: 1.2 });
        k.ball(1, '#3b1c0c', { gloss: true, at: [lx, ly, 0.075], scale: [0.8, 0.93, 0.4], detail: 1.2 });
        k.ball(1, iris, { gloss: true, at: [lx, ly - 0.02, 0.105], scale: [0.735, 0.86, 0.385], detail: 1.2 });
        k.ball(1, '#170c0a', { gloss: true, at: [lx * 1.05, ly + 0.03, 0.16], scale: [0.58, 0.69, 0.365], detail: 1.2 });
        k.ball(0.23, '#ffffff', { at: [lx + 0.27, ly + 0.36, 0.43], scale: [1, 1.12, 0.45], detail: 1.4 });
        k.ball(0.1, '#ffffff', { at: [lx - 0.25, ly - 0.36, 0.44], scale: [1, 1, 0.45], detail: 1.2 });
        k.tube([[-0.9, 0.34, 0.12], [-0.6, 0.83, 0.17], [0, 1.08, 0.2], [0.6, 0.83, 0.17], [0.9, 0.34, 0.12]], t => 0.085 * (0.35 + 0.65 * Math.sin(Math.PI * t)), INK);
    });
}

/** Closed eye: an arc that smiles (up) or sleeps (down) */
function lid(k: Kit, x: number, y: number, z: number, size: number, up: number) {
    k.group({ at: [x, y, z], rot: [0, x * 62, 0], scale: size }, () => {
        k.tube([[-0.85, -0.3 * up, 0.24], [-0.47, 0.22 * up, 0.38], [0, 0.42 * up, 0.42], [0.47, 0.22 * up, 0.38], [0.85, -0.3 * up, 0.24]], t => 0.13 * (0.55 + 0.45 * Math.sin(Math.PI * t)), INK);
    });
}

function mouth(k: Kit, face: Face, { y, z, w, on }: NonNullable<Look['mouth']>) {
    if (on && face !== 'happy') {
        const at = (x: number, h: number): Vec => [x, h, on[2] + on[5] * Math.sqrt(Math.max(0.04, 1 - ((x - on[0]) / on[3]) ** 2 - ((h - on[1]) / on[4]) ** 2)) + 0.004];
        k.tube(face === 'think' ? [at(-w * 0.2, y), at(w * 0.15, y + 0.012), at(w * 0.55, y + 0.004)]
            : [at(-w, y + w * 0.5), at(-w * 0.78, y + w * 0.16), at(-w * 0.42, y - w * 0.05), at(0, y + w * 0.1), at(w * 0.42, y - w * 0.05), at(w * 0.78, y + w * 0.16), at(w, y + w * 0.5)], t => 0.0115 * (0.55 + 0.45 * Math.sin(Math.PI * t)), INK);
    } else if (face === 'happy') {
        k.group({ at: [0, y + 0.015, z - 0.012] }, () => {
            k.ball(1, '#7c1f2b', { scale: [w * 0.86, w * 0.92, w * 0.4], warp: p => { p.y = p.y > 0 ? p.y * 0.12 : p.y; } });
            k.ball(1, '#f2788a', { at: [0, -w * 0.55, w * 0.12], scale: [w * 0.52, w * 0.3, w * 0.32] });
            k.tube([[-w * 1.05, w * 0.2, -w * 0.26], [-w * 0.55, 0, w * 0.16], [0, w * 0.06, w * 0.32], [w * 0.55, 0, w * 0.16], [w * 1.05, w * 0.2, -w * 0.26]], 0.013, INK);
        });
    } else if (face === 'think') {
        k.tube([[-w * 0.35, y, z + 0.004], [0.01, y + 0.018, z + 0.014], [w * 0.5, y - 0.004, z - 0.004]], 0.013, INK);
    } else {
        k.tube([[-w, y + w * 0.4, z - w * 0.42], [-w * 0.55, y, z - w * 0.08], [0, y + w * 0.2, z + 0.012], [w * 0.55, y, z - w * 0.08], [w, y + w * 0.4, z - w * 0.42]], 0.0125, INK);
    }
}

/** Fur gets short around the eyes and the nose, so that the face stays clear */
const coatOf = ({ coat, eyes, head }: Look) => (p: Vector3) => {
    if (p.z < 0) return coat;
    const ex = eyes.x / head[0], ey = (eyes.y - 0.42) / head[1];
    const eyeGap = Math.min(1.4, Math.hypot((Math.abs(p.x) - ex) / 0.34, (p.y - ey) / 0.36)), noseGap = Math.min(1.4, Math.hypot(p.x / 0.4, (p.y + 0.3) / 0.36));
    return coat * (0.1 + 0.9 * smooth(0.8, 1.25, eyeGap)) * (0.3 + 0.7 * smooth(0.7, 1.25, noseGap));
};
const away = (p: Vector3): Vec => [p.x * 1.5, p.y * 0.8 - 0.45, -0.5];
export const DOWN: Vec = [0, -1, 0];

export const blush = (p: Vector3) => smooth(0.26, 0.05, Math.hypot(Math.abs(p.x) - 0.62, (p.y + 0.16) * 1.3)) * smooth(0.2, 0.5, p.z);

export function torso(p: Parts, look: Look) {
    const { fur, light, coat, belly = 0.62 } = look;
    const pear = (q: Vector3) => { const k = 1 + 0.14 * smooth(0.5, -0.7, q.y); q.x *= k; q.z *= k; };
    p.body.ball(1, fur, {
        at: [0, 0.55, 0], scale: [0.37, 0.45, 0.33], detail: 1.6, warp: pear, fur: coat * 0.8, comb: DOWN,
        paint: look.bodyPaint ?? ((q, c) => blend(c, fur, light, smooth(belly + 0.08, belly - 0.08, Math.hypot(q.x, (q.y + 0.1) * 0.72)) * smooth(0.1, 0.35, q.z))),
    });
}

export function limbs(p: Parts, { fur, dark, coat, paws = fur, feet = dark }: Look, sleeve = fur, leg = fur, legCoat = coat * 0.4) {
    for (const [arm, s] of [[p.armL, 1], [p.armR, -1]] as const) {
        arm.tube([[0, 0.02, 0], [s * 0.06, -0.13, 0.01], [s * 0.08, -0.27, 0.03], [s * 0.07, -0.4, 0.06]], t => 0.106 - 0.016 * t, sleeve, { fur: coat * 0.5, comb: DOWN, detail: 1.4 });
        arm.ball(0.112, paws, { at: [s * 0.068, -0.42, 0.07], fur: coat * 0.3, comb: DOWN, detail: 1.4 });
        arm.ball(0.044, paws, { at: [s * -0.02, -0.4, 0.13], fur: coat * 0.15 });
    }
    for (const [foot, s] of [[p.legL, 1], [p.legR, -1]] as const) {
        foot.tube([[0, 0.05, 0], [s * 0.012, -0.08, 0.005], [s * 0.02, -0.18, 0.02]], 0.128, leg, { fur: legCoat, comb: DOWN, detail: 1.2 });
        foot.ball(1, feet, { at: [s * 0.025, -0.206, 0.07], scale: [0.138, 0.1, 0.19], fur: q => coat * 0.2 * smooth(-0.6, -0.2, q.y), comb: [0, -0.2, 1], detail: 1.4, warp: q => { if (q.y < -0.62) q.y = -0.62; } });
    }
}

export const skull = (p: Parts, look: Look, warp?: (q: Vector3) => void) => p.head.ball(1, look.fur, {
    at: [0, 0.42, 0.02], scale: look.head, detail: 1.8, warp, fur: coatOf(look), comb: away,
    paint: look.facePaint ?? ((q, c) => { if (look.brow !== 'none') blend(c, look.fur, '#ff8fa3', blush(q) * 0.5); }),
});
export const nose = (p: Parts, color: string, y: number, z: number, w = 0.075) => p.head.ball(1, color, { gloss: true, at: [0, y, z], scale: [w, w * 0.72, w * 0.66], detail: 1.5, warp: q => { q.x *= q.y < 0 ? 1 + q.y * 0.42 : 1; } });
export const snout = (p: Parts, color: string, y: number, z: number, r: Vec, coat: number) => p.head.ball(1, color, { at: [0, y, z], scale: r, detail: 1.3, fur: q => coat * 0.42 * smooth(0.95, 0.4, q.z), comb: q => [q.x, q.y - 0.3, -0.8] });
export const whiskers = (p: Parts, color: string, y: number, z: number) => p.head.both(() => {
    for (const [dy, up] of [[0.02, 0.05], [-0.04, -0.02]]) p.head.tube([[0.17, y + dy, z], [0.33, y + dy + up * 0.5, z - 0.03], [0.48, y + dy + up, z - 0.12]], t => 0.0085 * (1 - 0.7 * t), color);
});
export const roundEars = (p: Parts, look: Look, x: number, y: number, r: number, inside: string, coat = look.coat) => p.head.both(() => {
    p.head.ball(1, look.fur === '#ffffff' ? look.inner : look.fur, { at: [x, y, -0.04], scale: [r, r, r * 0.42], detail: 1.4, fur: coat * 0.55, comb: [0.4, 1, 0] });
    p.head.ball(1, inside, { at: [x * 0.99, y - r * 0.05, -0.04 + r * 0.2], scale: [r * 0.66, r * 0.66, r * 0.3], detail: 1.2, fur: coat * 0.2, comb: [0, 1, 0.2] });
});

const LOOKS: Record<CritterKind, Look> = {
    ...CLOUD_LOOKS,
    fox: {
        fur: '#ee6d18', dark: '#54240f', light: '#fff8ef', inner: '#7a3b2c', coat: 1, head: [0.59, 0.535, 0.5], paws: '#fff8ef', brow: '#8a3c14',
        eyes: { x: 0.215, y: 0.462, z: 0.452, size: 0.152, iris: '#b45f16' }, mouth: { y: 0.165, z: 0.6, w: 0.165, on: [0, 0.225, 0.42, 0.215, 0.15, 0.215] },
        build(p, look) {
            const { fur: O, dark: D, light: L } = look, denim = '#3d78c9';
            const pear = (q: Vector3) => { const k = 1 + 0.14 * smooth(0.5, -0.7, q.y); q.x *= k; q.z *= k; };
            // Trousers and bib sit a little above the body; the fur starts where the cloth ends
            const waist = (q: Vector3) => (q.z > 0.15 ? 0.06 + 0.3 * smooth(0.66, 0.5, Math.abs(q.x)) : 0.06);
            p.body.ball(1, O, {
                at: [0, 0.55, 0], scale: [0.37, 0.45, 0.33], detail: 1.6, warp: pear, comb: DOWN,
                paint: (q, c) => blend(c, O, L, smooth(0.6, 0.46, Math.abs(q.x)) * smooth(0.1, 0.35, q.z)),
                fur: q => 0.85 * smooth(0.04, 0.16, q.y - waist(q)),
            });
            p.body.ball(1, denim, {
                at: [0, 0.55, 0], scale: [0.388, 0.468, 0.35], detail: 2.2,
                warp: q => { const top = waist(q); if (q.y > top) { const r = Math.hypot(q.x, q.z) || 1, k = Math.sqrt(1 - top * top) * 0.985; q.x *= k / r; q.z *= k / r; q.y = top; } pear(q); },
            });
            for (const x of [-1, 1]) {
                p.body.tube([[x * 0.155, 0.69, 0.335], [x * 0.185, 0.83, 0.285], [x * 0.2, 0.93, 0.13], [x * 0.18, 0.9, -0.12], [x * 0.14, 0.72, -0.3]], 0.034, '#3369b3');
                p.body.ball(0.036, '#ffd34d', { at: [x * 0.155, 0.675, 0.365], scale: [1, 1, 0.6], detail: 1.3 });
            }
            p.body.box(0.2, 0.12, 0.04, '#5a92dc', { at: [0, 0.535, 0.372], rot: [-5, 0, 0], round: 0.018 });
            limbs(p, look, O, denim, 0);

            // Light face: up on the cheeks, low under the eyes, up again beside the nose
            const face = (q: Vector3) => {
                const x = Math.abs(q.x), edge = -0.14 - 0.17 * Math.sin(clamp((x - 0.12) / 0.76) * Math.PI) + 0.2 * smooth(0.72, 1.05, x) + 0.16 * smooth(0.2, 0, x);
                return smooth(edge + 0.05, edge - 0.05, q.y) * smooth(-0.34, -0.02, q.z);
            };
            const coat = coatOf(look);
            p.head.ball(1, O, {
                at: [0, 0.42, 0.02], scale: look.head, detail: 1.9, paint: (q, c) => blend(c, O, L, face(q)), comb: away,
                warp: q => {
                    const cheek = Math.exp(-(((q.y + 0.22) / 0.27) ** 2)) * smooth(0.4, 1, Math.abs(q.x));
                    q.x += Math.sign(q.x) * 0.15 * cheek; q.y -= 0.09 * cheek;
                    q.y *= q.y > 0 ? 1 - 0.08 * smooth(0.2, 0.9, Math.abs(q.x)) : 0.96;
                },
                fur: q => coat(q) * (1 + 0.95 * smooth(0.75, 1.1, Math.abs(q.x)) * smooth(0.12, -0.3, q.y) + 0.8 * smooth(0.22, 0, Math.abs(q.x)) * smooth(0.8, 1, q.y)),
            });
            snout(p, L, 0.225, 0.42, [0.215, 0.15, 0.215], 0.8);
            nose(p, '#33201b', 0.305, 0.612, 0.084);
            p.head.tube([[0, 0.265, 0.632], [0, 0.225, 0.638], [0, 0.18, 0.632]], 0.009, INK);
            p.head.both(() => p.head.group({ at: [0.375, 0.83, -0.02], rot: [-4, 6, -17] }, () => {
                const ear = (q: Vector3) => { const k = smooth(-0.9, 1, q.y); q.x = q.x * (1.12 - 0.62 * k * k) + 0.05 * q.y; };
                const shell = (q: Vector3) => { ear(q); if (q.z > 0) q.z = -0.35 * q.z; };
                p.head.ball(1, O, { scale: [0.262, 0.46, 0.13], detail: 1.8, fur: q => (q.z > -0.1 && Math.abs(q.x) < 0.75 && q.y < 0.8 ? 0 : 0.5), comb: [0.1, 1, 0], warp: shell, paint: (q, c) => blend(c, O, D, smooth(0.32, 0.62, q.y + 0.1 * Math.abs(q.x))) });
                p.head.ball(1, '#fff1e4', { at: [-0.004, -0.045, 0.004], scale: [0.2, 0.37, 0.045], detail: 1.6, warp: q => { ear(q); if (q.z > 0) q.z *= 0.4; }, paint: (q, c) => blend(c, '#fff1e4', '#a8604f', smooth(0.5, 0.16, Math.abs(q.x + 0.05)) * smooth(-0.9, 0, q.y) * smooth(0.92, 0.5, q.y)), fur: q => 0.85 * smooth(0.3, 0.62, Math.abs(q.x + 0.05)), comb: q => [-q.x * 0.8, 0.9, 0.25] });
            }));
            p.tail.tube([[0, 0, 0.06], [0.16, -0.06, -0.12], [0.4, -0.05, -0.2], [0.62, 0.12, -0.18], [0.74, 0.4, -0.12], [0.76, 0.68, -0.08], [0.72, 0.86, -0.06]],
                t => 0.07 + 0.19 * Math.sin(Math.PI * clamp(t * 0.86 + 0.02)) ** 0.8 * (1 - 0.25 * smooth(0.8, 1, t)) - 0.03 * smooth(0.9, 1, t), O, {
                    detail: 2, fur: 1.25, comb: q => (q.x > 0.55 ? [0.05, 1, 0] : [1, 0.25, -0.2]),
                    paint: (q, c) => blend(c, O, L, smooth(0.38, 0.5, q.y + 0.05 * Math.sin(q.x * 40) + 0.04 * Math.sin(q.z * 34))),
                });
        },
    },
    mouse: {
        fur: '#9fabc4', dark: '#7e8aa6', light: '#eef2f8', inner: '#ffb0c6', coat: 0.55, head: [0.53, 0.5, 0.46], size: 0.8, feet: '#ffb0c6', paws: '#ffc3d3',
        eyes: { x: 0.2, y: 0.45, z: 0.425, size: 0.135, iris: '#5a3a26' }, mouth: { y: 0.185, z: 0.6, w: 0.11, on: [0, 0.24, 0.42, 0.19, 0.14, 0.18] },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            roundEars(p, look, 0.46, 0.87, 0.29, look.inner);
            snout(p, look.light, 0.24, 0.42, [0.19, 0.14, 0.18], 0.5); nose(p, '#f0708f', 0.3, 0.592, 0.055); whiskers(p, '#5d6780', 0.24, 0.5);
            p.tail.tube([[0, -0.08, 0], [0.2, -0.16, -0.16], [0.5, -0.1, -0.2], [0.62, 0.14, -0.14], [0.52, 0.34, -0.1], [0.62, 0.52, -0.08]], t => 0.036 * (1 - 0.6 * t), '#f5a3ba');
        },
    },
    rabbit: {
        fur: '#f6e3cb', dark: '#dcc3a8', light: '#ffffff', inner: '#ffb0c6', coat: 0.85, head: [0.53, 0.51, 0.47], size: 0.9,
        eyes: { x: 0.205, y: 0.46, z: 0.435, size: 0.14, iris: '#8a5230' }, mouth: { y: 0.19, z: 0.612, w: 0.13, on: [0, 0.235, 0.455, 0.215, 0.11, 0.145] },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.both(() => p.head.group({ at: [0.19, 1.26, -0.05], rot: [-8, 8, -11] }, () => {
                p.head.ball(1, look.fur, { scale: [0.125, 0.47, 0.075], detail: 1.5, fur: 0.5, comb: [0, 1, 0], warp: q => { q.x *= 1.12 - 0.28 * smooth(0, 1, Math.abs(q.y)); } });
                p.head.ball(1, look.inner, { at: [0, -0.01, 0.035], scale: [0.07, 0.37, 0.045], detail: 1.2 });
            }));
            for (const s of [-1, 1]) p.head.ball(1, look.light, { at: [s * 0.075, 0.235, 0.47], scale: [0.115, 0.1, 0.13], detail: 1.2, fur: 0.25, comb: [s, -0.3, -0.6] });
            p.head.box(0.075, 0.075, 0.03, '#ffffff', { at: [0, 0.128, 0.585], round: 0.012 });
            nose(p, '#f0708f', 0.308, 0.585, 0.055);
            p.tail.ball(0.15, '#ffffff', { at: [0, 0.02, -0.12], fur: 1, comb: [0, 0, -1], detail: 1.3 });
        },
    },
    bear: {
        fur: '#b87a45', dark: '#8a5730', light: '#f4dcbd', inner: '#f0c99c', coat: 0.8, head: [0.6, 0.53, 0.5], size: 1.12,
        eyes: { x: 0.21, y: 0.47, z: 0.462, size: 0.125, iris: '#5b3216' }, mouth: { y: 0.175, z: 0.698, w: 0.14, on: [0, 0.24, 0.45, 0.23, 0.175, 0.24] },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            roundEars(p, look, 0.44, 0.84, 0.18, look.inner);
            snout(p, look.light, 0.24, 0.45, [0.23, 0.175, 0.24], 0.7); nose(p, '#33201b', 0.325, 0.672, 0.08);
            p.head.tube([[0, 0.28, 0.689], [0, 0.24, 0.694], [0, 0.19, 0.686]], 0.009, INK);
            // Baker's apron
            p.body.ball(1, '#ffffff', { at: [0, 0.545, 0.012], scale: [0.4, 0.47, 0.36], detail: 1.8, warp: q => { const s = Math.abs(q.x); if (q.z < 0.1) q.z = Math.max(q.z, 0.05); if (q.y > 0.32) q.y = 0.32 + (q.y - 0.32) * 0.1; if (q.y > 0.02 && s > 0.5) q.x *= 0.5 / s; const k = 1 + 0.14 * smooth(0.5, -0.7, q.y); q.x *= k; q.z *= k; } });
            p.body.box(0.2, 0.11, 0.04, '#ffd9a8', { at: [0, 0.5, 0.385], rot: [-4, 0, 0], round: 0.018 });
            p.body.both(() => p.body.tube([[0.17, 0.69, 0.32], [0.2, 0.85, 0.24], [0.17, 0.93, 0.02]], 0.022, '#ffffff'));
            p.tail.ball(0.1, look.fur, { at: [0, 0.04, -0.12], fur: 0.8 });
        },
    },
    frog: {
        fur: '#63c25e', dark: '#3d9a49', light: '#eaf7c3', inner: '#63c25e', coat: 0, head: [0.61, 0.42, 0.49], size: 0.86, brow: 'none',
        eyes: { x: 0.285, y: 0.84, z: 0.255, size: 0.158, iris: '#c98c1d' }, belly: 0.72,
        facePaint: (q, c) => blend(c, '#63c25e', '#eaf7c3', smooth(-0.34, -0.52, q.y - 0.1 * q.x * q.x) * smooth(-0.1, 0.2, q.z)),
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.both(() => {
                p.head.ball(0.185, look.fur, { at: [0.285, 0.8, 0.12], detail: 1.4 });
                p.head.ball(1, '#ff9aa9', { at: [0.4, 0.33, 0.4], rot: [0, 42, 0], scale: [0.075, 0.05, 0.02] });
                p.head.ball(0.013, INK, { at: [0.05, 0.47, 0.505] });
            });
        },
    },
    panda: {
        fur: '#ffffff', dark: '#2e344c', light: '#ffffff', inner: '#2e344c', coat: 0.9, head: [0.6, 0.53, 0.49], size: 1.02, paws: '#2e344c',
        eyes: { x: 0.21, y: 0.45, z: 0.475, size: 0.118, iris: '#6b3f1f' }, mouth: { y: 0.195, z: 0.62, w: 0.115, on: [0, 0.25, 0.42, 0.19, 0.14, 0.19] },
        bodyPaint: (q, c) => blend(c, '#ffffff', '#2e344c', smooth(0.3, 0.42, q.y)),
        build(p, look) {
            torso(p, look); limbs(p, look, look.dark, look.dark); skull(p, look);
            roundEars(p, look, 0.43, 0.85, 0.175, '#444b69');
            p.head.both(() => p.head.ball(1, look.dark, { at: [0.225, 0.435, 0.432], rot: [-6, 20, -28], scale: [0.15, 0.19, 0.075], detail: 1.4, fur: 0.16, comb: [0.4, -1, 0] }));
            snout(p, '#ffffff', 0.25, 0.42, [0.19, 0.14, 0.19], 0.5); nose(p, '#22283d', 0.31, 0.6, 0.07);
            p.tail.ball(0.1, '#ffffff', { at: [0, 0.04, -0.12], fur: 0.8 });
        },
    },
    owl: {
        fur: '#9778d8', dark: '#6f4fb5', light: '#f0e7ff', inner: '#6f4fb5', coat: 0.62, head: [0.6, 0.52, 0.49], size: 0.94, feet: '#ffa52e', paws: '#8566c8', brow: 'none',
        eyes: { x: 0.215, y: 0.46, z: 0.485, size: 0.15, iris: '#e09a1c' },
        bodyPaint: (q, c, ) => { const scale = Math.sin(q.y * 26 + Math.sin(q.x * 18) * 0.8) > 0.35 ? '#cdb9f3' : '#f0e7ff'; blend(c, '#9778d8', scale, smooth(0.76, 0.62, Math.hypot(q.x, (q.y + 0.1) * 0.72)) * smooth(0.1, 0.35, q.z)); },
        build(p, look) {
            torso(p, look); skull(p, look);
            for (const [wing, s] of [[p.armL, 1], [p.armR, -1]] as const) wing.ball(1, look.fur, { at: [s * 0.07, -0.21, 0.01], rot: [0, 0, s * 8], scale: [0.095, 0.29, 0.17], detail: 1.6, fur: 0.6, comb: DOWN, paint: (q, c) => blend(c, look.fur, look.dark, smooth(0.1, -0.7, q.y)) });
            for (const foot of [p.legL, p.legR]) foot.rod(0.032, 0.036, 0.2, '#f59a1f', { at: [0, -0.215, 0.02] });
            for (const [foot, s] of [[p.legL, 1], [p.legR, -1]] as const) for (const a of [-24, 0, 24]) foot.ball(1, '#ffa52e', { at: [s * 0.02 + a * 0.0024, -0.225, 0.09], rot: [0, a, 0], scale: [0.045, 0.045, 0.13] });
            p.head.both(() => {
                p.head.ball(1, '#fdf9ff', { at: [0.215, 0.45, 0.435], rot: [-4, 16, 0], scale: [0.225, 0.235, 0.08], detail: 1.5, fur: q => 0.35 * smooth(0.7, 0.95, Math.hypot(q.x, q.y)), comb: q => [q.x, q.y, 0] });
                p.head.group({ at: [0.4, 0.86, -0.02], rot: [-6, 0, -34] }, () => p.head.ball(1, look.dark, { scale: [0.115, 0.25, 0.08], detail: 1.3, fur: 0.6, comb: [0, 1, 0], warp: q => { q.x *= 1 - 0.75 * smooth(-0.4, 1, q.y); } }));
            });
            p.tail.ball(1, look.dark, { at: [0, -0.02, -0.12], rot: [-40, 0, 0], scale: [0.16, 0.2, 0.05], fur: 0.4, comb: DOWN });
        },
    },
    pig: {
        fur: '#ffabc3', dark: '#f07f9f', light: '#ffd3df', inner: '#f58eac', coat: 0, head: [0.57, 0.49, 0.48], size: 0.98, belly: 0.55,
        eyes: { x: 0.215, y: 0.475, z: 0.435, size: 0.125, iris: '#5b3a2a' }, mouth: { y: 0.15, z: 0.51, w: 0.17, on: [0, 0.42, 0.02, 0.57, 0.49, 0.48] },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.group({ at: [0, 0.29, 0.43], rot: [86, 0, 0] }, () => p.head.lathe([[0.001, 0], [0.16, 0], [0.178, 0.07], [0.172, 0.12], [0.14, 0.145], [0.001, 0.15]], '#f590ad', { scale: [1, 1, 0.8] }));
            p.head.both(() => {
                p.head.ball(1, '#b84d70', { at: [0.055, 0.3, 0.575], scale: [0.026, 0.042, 0.02] });
                p.head.group({ at: [0.36, 0.84, 0.04], rot: [28, 14, -30] }, () => p.head.ball(1, look.dark, { scale: [0.155, 0.2, 0.055], detail: 1.4, warp: q => { q.x *= 1.1 - 0.8 * smooth(-0.3, 1, q.y); q.z += 0.5 * smooth(0.2, 1, q.y); }, paint: (q, c) => blend(c, look.fur, '#f58eac', smooth(0, 0.3, q.z)) }));
            });
            p.tail.tube(Array.from({ length: 12 }, (_, i): Vec => { const a = i * 0.85; return [Math.cos(a) * 0.055, 0.03 + Math.sin(a) * 0.055, -0.08 - i * 0.016]; }), 0.022, look.dark);
        },
    },
    koala: {
        fur: '#97a5bd', dark: '#73809b', light: '#eef2f8', inner: '#f6d3dc', coat: 1, head: [0.57, 0.5, 0.47], size: 0.94,
        eyes: { x: 0.235, y: 0.47, z: 0.42, size: 0.118, iris: '#5b3a2a' }, mouth: { y: 0.15, z: 0.525, w: 0.12, on: [0, 0.2, 0.36, 0.21, 0.13, 0.17] },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.both(() => {
                p.head.ball(1, look.fur, { at: [0.54, 0.72, -0.04], scale: [0.25, 0.25, 0.115], detail: 1.6, fur: 1.25, comb: q => [q.x, q.y, 0.1] });
                p.head.ball(1, '#f4eef4', { at: [0.53, 0.705, 0.03], scale: [0.15, 0.15, 0.06], detail: 1.3, fur: 0.75, comb: q => [q.x + 0.3, q.y - 0.2, 0.3] });
            });
            p.head.ball(1, look.light, { at: [0, 0.2, 0.36], scale: [0.21, 0.13, 0.17], detail: 1.2, fur: 0.4, comb: [0, -1, 0] });
            p.head.ball(1, '#2b3044', { gloss: true, at: [0, 0.33, 0.49], scale: [0.088, 0.145, 0.085], detail: 1.6 });
        },
    },
    cat: {
        fur: '#ffbe4a', dark: '#dd8f25', light: '#fff4dc', inner: '#ffa9bd', coat: 0.8, head: [0.58, 0.5, 0.48], size: 0.93, paws: '#fff4dc', feet: '#fff4dc',
        eyes: { x: 0.21, y: 0.455, z: 0.44, size: 0.142, iris: '#4f9a3c' }, mouth: { y: 0.198, z: 0.612, w: 0.13, on: [0, 0.245, 0.455, 0.215, 0.105, 0.145] },
        facePaint: (q, c) => { const x = Math.abs(q.x), stripe = Math.max(smooth(0.09, 0.05, x) * smooth(0.45, 0.6, q.y), smooth(0.07, 0.03, Math.abs(x - 0.27)) * smooth(0.55, 0.68, q.y), x > 0.72 ? smooth(0.05, 0.02, Math.abs(Math.abs(q.y + 0.02) - 0.13)) : 0); blend(c, '#ffbe4a', '#dd8f25', stripe * smooth(-0.6, 0, q.z)); },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.both(() => p.head.group({ at: [0.36, 0.8, -0.02], rot: [-6, 12, -22] }, () => {
                const ear = (q: Vector3) => { const k = smooth(-1, 1, q.y); q.x *= 1.1 - 0.9 * k; if (q.z > 0) q.z *= 0.35; };
                p.head.ball(1, look.fur, { scale: [0.23, 0.31, 0.11], detail: 1.5, fur: 0.5, comb: [0, 1, 0], warp: ear });
                p.head.ball(1, look.inner, { at: [0, -0.02, 0.028], scale: [0.15, 0.22, 0.04], detail: 1.2, warp: ear });
            }));
            for (const s of [-1, 1]) p.head.ball(1, look.light, { at: [s * 0.075, 0.245, 0.47], scale: [0.12, 0.095, 0.13], detail: 1.2, fur: 0.25, comb: [s, -0.3, -0.6] });
            nose(p, '#f0708f', 0.31, 0.595, 0.055); whiskers(p, '#b87722', 0.25, 0.53);
            p.tail.tube([[0, -0.06, 0.02], [0.2, -0.12, -0.16], [0.48, -0.02, -0.2], [0.6, 0.26, -0.14], [0.5, 0.5, -0.1], [0.58, 0.7, -0.08]], t => 0.078 - 0.018 * t, look.fur, { detail: 1.4, fur: 0.6, comb: [0, 1, 0], paint: (q, c) => blend(c, look.fur, look.light, smooth(0.5, 0.58, q.y)) });
        },
    },
    penguin: {
        fur: '#3c4f86', dark: '#2b3966', light: '#ffffff', inner: '#3c4f86', coat: 0.34, head: [0.57, 0.52, 0.48], size: 0.9, feet: '#ffa52e', belly: 0.8, brow: 'none',
        eyes: { x: 0.2, y: 0.45, z: 0.445, size: 0.128, iris: '#5b3a2a' },
        facePaint: (q, c) => { const x = Math.abs(q.x), lobe = Math.hypot((x - 0.32) / 0.42, (q.y - 0.02) / 0.5), jaw = Math.hypot(x / 0.66, (q.y + 0.42) / 0.46); blend(c, '#3c4f86', '#ffffff', smooth(1.06, 0.94, Math.min(lobe, jaw)) * smooth(0, 0.2, q.z)); if (q.z > 0.2) blend(c, `#${c.getHexString()}`, '#ff9aae', blush(q) * 0.45); },
        build(p, look) {
            torso(p, look); skull(p, look);
            for (const [wing, s] of [[p.armL, 1], [p.armR, -1]] as const) wing.ball(1, look.fur, { at: [s * 0.075, -0.2, 0.01], rot: [0, 0, s * 12], scale: [0.065, 0.28, 0.135], detail: 1.5, fur: 0.25, comb: DOWN });
            for (const [foot, s] of [[p.legL, 1], [p.legR, -1]] as const) { foot.rod(0.045, 0.05, 0.2, '#f59a1f', { at: [0, -0.215, 0.02] }); foot.ball(1, '#ffa52e', { at: [s * 0.03, -0.215, 0.09], rot: [0, s * 10, 0], scale: [0.13, 0.055, 0.18], detail: 1.3 }); }
            // Sailor's scarf
            p.body.ring(0.235, 0.062, '#e8454f', { at: [0, 0.93, 0.02], rot: [98, 0, 0], scale: [1.08, 1, 0.8] });
            p.body.group({ at: [0, 0.875, 0.27], rot: [-10, 0, 0] }, () => { p.body.ball(0.055, '#c5363f'); for (const s of [-1, 1]) p.body.plate([[0, 0], [s * 0.12, -0.15], [s * 0.02, -0.17]], 0.04, s > 0 ? '#e8454f' : '#ffffff', { bevel: 0.01 }); });
            p.tail.ball(1, look.dark, { at: [0, -0.06, -0.12], rot: [-50, 0, 0], scale: [0.1, 0.14, 0.045] });
        },
    },
    hedgehog: {
        fur: '#efcfa6', dark: '#75523c', light: '#fff0dc', inner: '#c79a72', coat: 0.4, head: [0.53, 0.48, 0.46], size: 0.86, belly: 0.75, feet: '#c79a72',
        eyes: { x: 0.2, y: 0.44, z: 0.425, size: 0.13, iris: '#5b3216' }, mouth: { y: 0.195, z: 0.61, w: 0.11, on: [0, 0.25, 0.43, 0.17, 0.13, 0.2] },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            snout(p, look.light, 0.25, 0.43, [0.17, 0.13, 0.2], 0.4); nose(p, '#33201b', 0.31, 0.62, 0.065);
            p.head.both(() => { p.head.ball(1, look.fur, { at: [0.41, 0.7, 0.2], rot: [0, 30, 0], scale: [0.1, 0.1, 0.05], fur: 0.2 }); p.head.ball(1, '#e0a184', { at: [0.42, 0.695, 0.225], rot: [0, 30, 0], scale: [0.06, 0.06, 0.04] }); });
            // Spines on head and back, spread evenly on a sphere
            const spines = (k: Kit, count: number, at: Vec, r: Vec, keep: (d: Vec) => boolean, long: number) => {
                for (let i = 0; i < count; i++) {
                    const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996, d: Vec = [Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)];
                    if (!keep(d)) continue;
                    const pitch = Math.atan2(Math.hypot(d[0], d[2]), d[1]) * 57.3, turn = Math.atan2(d[0], d[2]) * 57.3;
                    k.group({ at: [at[0] + d[0] * r[0] * 0.93, at[1] + d[1] * r[1] * 0.93, at[2] + d[2] * r[2] * 0.93], rot: [0, turn, 0] }, () => k.group({ rot: [pitch, 0, 0] }, () => k.rod(0.062, 0.004, long * (0.9 + 0.2 * ((i * 7) % 5) / 5), look.dark, { detail: 0.8, paint: (q, c) => blend(c, '#5f402d', '#b98a63', smooth(0.05, long, q.y)) })));
                }
            };
            spines(p.head, 190, [0, 0.42, 0.02], look.head, d => d[2] < 0.42 && d[1] > -0.5 && d[1] + 0.9 * -d[2] > 0.12, 0.22);
            spines(p.body, 120, [0, 0.55, 0], [0.4, 0.47, 0.35], d => d[2] < -0.05 && d[1] < 0.75, 0.2);
        },
    },
    dragon: {
        fur: '#45c4b4', dark: '#23958a', light: '#fdf0b4', inner: '#23958a', coat: 0, head: [0.57, 0.49, 0.48], size: 0.98,
        eyes: { x: 0.215, y: 0.49, z: 0.432, size: 0.145, iris: '#d9851f' }, mouth: { y: 0.175, z: 0.63, w: 0.17, on: [0, 0.255, 0.4, 0.27, 0.165, 0.235] },
        bodyPaint: (q, c) => { const rib = Math.sin(q.y * 21) > 0.82 ? '#f3dc8c' : '#fdf0b4'; blend(c, '#45c4b4', rib, smooth(0.62, 0.54, Math.abs(q.x) + 0.12 * q.y * q.y) * smooth(0.1, 0.3, q.z)); },
        build(p, look) {
            torso(p, look); limbs(p, look); skull(p, look);
            p.head.ball(1, '#6fd6c8', { at: [0, 0.255, 0.4], scale: [0.27, 0.165, 0.235], detail: 1.4 });
            p.head.both(() => {
                p.head.ball(0.018, '#166b62', { at: [0.075, 0.335, 0.6] });
                p.head.group({ at: [0.27, 0.86, -0.05], rot: [-16, 0, -22] }, () => p.head.rod(0.075, 0.018, 0.24, '#fff0b8', { warp: q => { q.z -= q.y * q.y * 1.6; } }));
                p.head.group({ at: [0.55, 0.52, -0.06], rot: [0, 24, -64] }, () => p.head.ball(1, look.dark, { scale: [0.1, 0.2, 0.03], warp: q => { q.x *= 1 - 0.8 * smooth(-0.2, 1, q.y); } }));
                p.body.group({ at: [0.14, 0.72, -0.3], rot: [0, 38, 0] }, () => p.body.plate([[0, 0], [0.18, 0.24], [0.52, 0.3], [0.47, 0.13], [0.5, -0.02], [0.35, 0], [0.31, -0.13], [0.18, -0.05]], 0.035, '#2fa99b', { bevel: 0.012 }));
            });
            for (let i = 0; i < 5; i++) { const a = -0.35 + i * 0.42; p.head.group({ at: [0, 0.42 + Math.cos(a) * 0.475, 0.02 - Math.sin(a) * 0.46], rot: [-a * 57.3, 0, 0] }, () => p.head.rod(0.055, 0.006, 0.13, '#ff9a4d', { scale: [0.6, 1, 1.3], detail: 0.8 })); }
            p.tail.tube([[0, -0.05, 0.1], [0.1, -0.13, -0.16], [0.34, -0.14, -0.3], [0.62, -0.02, -0.26], [0.72, 0.2, -0.16]], t => 0.17 * (1 - 0.78 * t), look.fur, { detail: 1.3 });
            p.tail.group({ at: [0.74, 0.25, -0.15], rot: [0, 0, -12] }, () => p.tail.plate([[0, -0.08], [0.09, 0.05], [0, 0.2], [-0.09, 0.05]], 0.05, '#ff9a4d', { bevel: 0.015 }));
        },
    },
};

function faceKit(kind: CritterKind, look: Look, face: Face, fine: number) {
    const k = new Kit(fine), { x, y, z, size, iris } = look.eyes, dark = kind === 'panda' ? '#ffffff' : INK;
    if (face === 'open' || face === 'think') for (const s of [-1, 1]) eye(k, s * x, y, z, size, iris, face === 'think' ? [0.75, 1] : [0, 0]);
    else k.both(() => (dark === INK ? lid(k, x, y - 0.01, z + 0.016, size * 1.02, face === 'happy' ? 1 : -0.75) : k.group({ at: [x, y - 0.01, z + 0.03], rot: [0, x * 62, 0], scale: size }, () => k.tube([[-0.85, -0.25, 0.24], [0, face === 'happy' ? 0.4 : -0.6, 0.4], [0.85, -0.25, 0.24]], 0.12, dark))));
    if (look.brow && look.brow !== 'none') for (const s of [-1, 1]) {
        const up = face === 'think' ? (s > 0 ? 0.06 : -0.005) : face === 'happy' ? 0.045 : 0.015;
        k.tube([[s * 0.13, 0.7 + up, 0.463], [s * 0.2, 0.732 + up, 0.432], [s * 0.28, 0.728 + up, 0.39], [s * 0.335, 0.7 + up, 0.352]], t => 0.0165 * (0.35 + 0.75 * Math.sin(Math.PI * t)), look.brow);
    }
    if (kind === 'frog') {
        if (face === 'happy') { k.ball(1, '#a8323f', { at: [0, 0.335, 0.4], scale: [0.27, 0.19, 0.115], warp: q => { if (q.y > 0) q.y *= 0.1; } }); k.ball(1, '#f2788a', { at: [0, 0.225, 0.45], scale: [0.15, 0.07, 0.075] }); }
        const up = face === 'happy' ? 0.03 : 0;
        k.tube(face === 'think' ? [[-0.12, 0.3, 0.485], [0.02, 0.32, 0.5], [0.17, 0.295, 0.478]] : [[-0.33, 0.37 + up, 0.405], [-0.18, 0.305 + up, 0.476], [0, 0.285 + up * 1.6, 0.5], [0.18, 0.305 + up, 0.476], [0.33, 0.37 + up, 0.405]], 0.014, '#1f5a2b');
    } else if (kind === 'owl' || kind === 'penguin') {
        const open = face === 'happy' ? 0.055 : 0;
        k.ball(1, '#ffa52e', { at: [0, 0.325, 0.51], rot: [24, 0, 0], scale: [0.085, 0.06, 0.13], detail: 1.3, warp: q => { const n = 1 - 0.55 * smooth(0, 1, q.z); q.x *= n; if (q.z > 0) q.y -= 0.35 * q.z * q.z; } });
        k.ball(1, '#e88a17', { at: [0, 0.285 - open, 0.49], rot: [18 + open * 260, 0, 0], scale: [0.062, 0.035, 0.09], detail: 1.1 });
    } else if (kind === 'duck') {
        const open = face === 'happy' ? 0.05 : 0, flat = (q: Vector3) => { q.x *= 0.8 + 0.35 * smooth(-0.2, 0.7, q.z); if (q.z > 0) q.y += 0.7 * q.z * q.z; };
        k.ball(1, '#ff9a2e', { at: [0, 0.3, 0.52], rot: [8, 0, 0], scale: [0.17, 0.045, 0.19], detail: 1.6, warp: flat });
        k.ball(1, '#e87d17', { at: [0, 0.262 - open, 0.5], rot: [10 + open * 280, 0, 0], scale: [0.135, 0.032, 0.15], detail: 1.3 });
        for (const s of [-1, 1]) k.ball(0.014, '#b85d0c', { at: [s * 0.045, 0.345, 0.56] });
    } else if (look.mouth) mouth(k, face, look.mouth);
    return k;
}

export interface Pose {
    /** Degrees: raise sideways, swing forward */
    armL?: [number, number]; armR?: [number, number];
    head?: Vec; body?: Vec; tail?: number;
}
export const POSES = {
    stand: { armL: [18, 8], armR: [18, 8] },
    wave: { armL: [16, 10], armR: [128, 14], head: [0, 4, 6], body: [0, 0, 2] },
    cheer: { armL: [118, 16], armR: [118, 16], head: [-7, 0, 0] },
    think: { armL: [12, 6], armR: [-24, 112], head: [4, 10, -7] },
    hold: { armL: [-24, 64], armR: [-24, 64], head: [3, 0, 0] },
    point: { armL: [16, 8], armR: [84, 24], head: [0, -10, 4] },
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

/** Builds the meshes of a figure once and moves its joints afterwards */
export class Figure {
    readonly root = new Group();
    readonly joints: Record<PartName, Bone>;
    readonly kind: CritterKind;
    readonly size: number;
    private readonly face: Mesh;
    private readonly faces: Record<Face, ReturnType<Kit['build']>>;
    private readonly material: Material;
    private readonly fine: number;
    private worn: Mesh[] = [];

    /** `skinned` puts all parts into one draw call, for the live island */
    constructor(kind: CritterKind, material: Material, fine = 1, skinned = false) {
        const look = LOOKS[kind];
        this.kind = kind; this.size = look.size ?? 1; this.material = material; this.fine = fine;
        const parts = Object.fromEntries((['body', 'head', 'tail', 'armL', 'armR', 'legL', 'legR'] as const).map(n => [n, new Kit(fine)])) as Parts;
        look.build(parts, look);
        const at: Record<PartName, Vec> = { body: [0, 0, 0], head: NECK, armL: ARM, armR: [-ARM[0], ARM[1], ARM[2]], legL: LEG, legR: [-LEG[0], LEG[1], LEG[2]], tail: TAIL };
        const all = new Kit(fine), bones: Bone[] = [], owner: number[] = [];
        const joint = (name: PartName) => {
            const g = new Bone();
            g.position.set(at[name][0], at[name][1], at[name][2]);
            this.root.add(g);
            if (parts[name].empty) return g;
            const geo = parts[name].build();
            if (!skinned) { g.add(new Mesh(geo, material)); return g; }
            all.merge(geo, { at: at[name] });
            for (let i = geo.getAttribute('position').count; i > 0; i--) owner.push(bones.length);
            bones.push(g); geo.dispose();
            return g;
        };
        this.joints = { body: joint('body'), head: joint('head'), armL: joint('armL'), armR: joint('armR'), legL: joint('legL'), legR: joint('legR'), tail: joint('tail') };
        if (skinned) {
            const geo = all.build(), index = new Uint16Array(owner.length * 4), weight = new Float32Array(owner.length * 4);
            owner.forEach((o, i) => { index[i * 4] = o; weight[i * 4] = 1; });
            geo.setAttribute('skinIndex', new BufferAttribute(index, 4)); geo.setAttribute('skinWeight', new BufferAttribute(weight, 4));
            const mesh = new SkinnedMesh(geo, material);
            mesh.frustumCulled = false;
            mesh.bind(new Skeleton(bones, bones.map(b => new Matrix4().makeTranslation(-b.position.x, -b.position.y, -b.position.z))), new Matrix4());
            this.root.add(mesh);
        }
        const face = (f: Face) => faceKit(kind, look, f, fine).build();
        this.faces = { open: face('open'), happy: face('happy'), blink: face('blink'), think: face('think') };
        this.face = new Mesh(this.faces.open, material);
        this.joints.head.add(this.face);
        this.setPose(POSES.stand);
    }

    private shown: Face = 'open';
    setFace(face: Face) {
        this.shown = face;
        this.face.geometry = this.faces[face];
    }

    /** Closes the eyes for a moment, only when they are open */
    blink(shut: boolean) {
        this.face.geometry = this.faces[shut && this.shown === 'open' ? 'blink' : this.shown];
    }

    setMood(mood: Mood) {
        this.setFace(mood === 'happy' ? 'happy' : mood === 'think' ? 'think' : 'open');
    }

    setPose({ armL = [18, 8], armR = [18, 8], head = [0, 0, 0], body = [0, 0, 0], tail = 0 }: Pose) {
        const rad = Math.PI / 180, j = this.joints;
        j.armL.rotation.set(-armL[1] * rad, 0, armL[0] * rad);
        j.armR.rotation.set(-armR[1] * rad, 0, -armR[0] * rad);
        j.head.rotation.set(head[0] * rad, head[1] * rad, head[2] * rad);
        j.body.rotation.set(body[0] * rad, body[1] * rad, body[2] * rad);
        j.tail.rotation.set(0, 0, tail * rad);
    }

    /** Clothes are only cut for Foxi */
    setOutfit(outfit: Outfit) {
        for (const mesh of this.worn) { mesh.removeFromParent(); mesh.geometry.dispose(); }
        this.worn = [];
        const on = dress(outfit, this.fine);
        if (!on.head.empty) { const m = new Mesh(on.head.build(), this.material); this.joints.head.add(m); this.worn.push(m); }
        if (!on.body.empty) { const m = new Mesh(on.body.build(), this.material); this.joints.body.add(m); this.worn.push(m); }
    }

    dispose() {
        this.root.traverse(o => { if (o instanceof Mesh) o.geometry.dispose(); });
        Object.values(this.faces).forEach(g => g.dispose());
    }
}

export type { CritterKind, Mood, Outfit };
