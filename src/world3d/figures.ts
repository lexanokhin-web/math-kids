import { type Color, Group, type Material, Mesh, type Vector3 } from 'three';
import type { CritterKind, Mood, Outfit } from '../world/Critter';
import { blend, clamp, Kit, type Paint, smooth, type Vec } from './kit';

/** Joints in the figure's own space. A figure is about 2 units tall and looks towards +z. */
const NECK: Vec = [0, 0.96, 0.02], ARM: Vec = [0.33, 0.86, 0.06], LEG: Vec = [0.19, 0.27, 0.02], TAIL: Vec = [0, 0.3, -0.26];
const INK = '#2a1a16';

export type Face = 'open' | 'happy' | 'blink' | 'think';
type PartName = 'body' | 'head' | 'armL' | 'armR' | 'legL' | 'legR' | 'tail';
type Parts = Record<PartName, Kit> & { faces: Record<Face, Kit> };

/** Eye with white, iris, pupil and two lights, sitting on the head and looking slightly outwards */
function eye(k: Kit, x: number, y: number, z: number, size: number, iris: string, look: Vec = [0, 0, 0], white = '#ffffff') {
    k.group({ at: [x, y, z], rot: [-4, x * 58, 0], scale: size }, () => {
        k.ball(1, white, { gloss: true, scale: [0.94, 1.1, 0.44], detail: 1.2 });
        k.ball(1, iris, { gloss: true, at: [look[0] * 0.2 - x * 0.18, look[1] * 0.2 - 0.02, 0.1], scale: [0.74, 0.9, 0.4], detail: 1.2 });
        k.ball(1, '#1c100d', { gloss: true, at: [look[0] * 0.24 - x * 0.2, look[1] * 0.24 - 0.02, 0.17], scale: [0.53, 0.67, 0.38], detail: 1.2 });
        k.ball(0.23, '#ffffff', { at: [0.26 + look[0] * 0.16, 0.36 + look[1] * 0.16, 0.45], scale: [1, 1.1, 0.5], detail: 1.4 });
        k.ball(0.1, '#ffffff', { at: [-0.24 + look[0] * 0.16, -0.32 + look[1] * 0.16, 0.46], scale: [1, 1, 0.5], detail: 1.2 });
    });
}

/** Closed eye: an arc that smiles (up) or sleeps (down) */
function lid(k: Kit, x: number, y: number, z: number, size: number, up: number) {
    k.group({ at: [x, y, z], rot: [0, x * 58, 0], scale: size }, () => {
        k.tube([[-0.82, -0.3 * up, 0.28], [-0.45, 0.22 * up, 0.42], [0, 0.42 * up, 0.46], [0.45, 0.22 * up, 0.42], [0.82, -0.3 * up, 0.28]], t => 0.13 * (0.55 + 0.45 * Math.sin(Math.PI * t)), INK);
    });
}

function mouth(k: Kit, kind: 'smile' | 'open' | 'small', y: number, z: number, w: number) {
    if (kind === 'open') {
        k.group({ at: [0, y, z] }, () => {
            k.ball(1, '#7c1f2b', { scale: [w * 0.82, w * 0.74, w * 0.36], warp: p => { p.y = p.y > 0 ? p.y * 0.16 : p.y; } });
            k.ball(1, '#f2788a', { at: [0, -w * 0.46, w * 0.1], scale: [w * 0.5, w * 0.26, w * 0.32] });
            k.tube([[-w, w * 0.16, -w * 0.18], [-w * 0.5, 0, w * 0.18], [0, w * 0.06, w * 0.3], [w * 0.5, 0, w * 0.18], [w, w * 0.16, -w * 0.18]], 0.014, INK);
        });
    } else if (kind === 'small') {
        k.tube([[-w * 0.3, y, z + 0.005], [0.01, y + 0.018, z + 0.015], [w * 0.45, y - 0.004, z]], 0.014, INK);
    } else {
        k.tube([[-w, y + w * 0.42, z - w * 0.36], [-w * 0.55, y + w * 0.02, z - w * 0.06], [0, y + w * 0.16, z + 0.012], [w * 0.55, y + w * 0.02, z - w * 0.06], [w, y + w * 0.42, z - w * 0.36]], 0.0135, INK);
    }
}

const faceSet = (fine: number, draw: (k: Kit, face: Face) => void) => {
    const make = (face: Face) => { const k = new Kit(fine); draw(k, face); return k; };
    return { open: make('open'), happy: make('happy'), blink: make('blink'), think: make('think') };
};

function fox(fine: number): Parts {
    const O = '#f5822a', D = '#5d2a14', L = '#fff4e6';
    const [body, head, armL, armR, legL, legR, tail] = Array.from({ length: 7 }, () => new Kit(fine));

    // Pear-shaped body with dungarees painted on, like the fox in the picture at the start
    const denim = '#3f7fd0';
    body.ball(1, O, {
        at: [0, 0.56, 0], scale: [0.4, 0.47, 0.35], detail: 1.6,
        warp: p => { const k = 1 + 0.16 * smooth(0.5, -0.7, p.y); p.x *= k; p.z *= k; },
        paint: (p, c) => blend(c, O, L, smooth(0.62, 0.48, Math.abs(p.x)) * smooth(0.1, 0.35, p.z) * smooth(-0.2, 0.2, p.y)),
        fur: p => smooth(-0.02, 0.12, p.y) * 0.8,
    });
    body.ball(1, denim, {
        at: [0, 0.545, 0.004], scale: [0.425, 0.475, 0.375], detail: 1.6,
        warp: p => { const k = 1 + 0.16 * smooth(0.5, -0.7, p.y); p.x *= k; p.z *= k; const top = p.z > 0.2 && Math.abs(p.x) < 0.62 ? 0.3 : 0.02; if (p.y > top) p.y = top; },
    });
    for (const x of [-1, 1]) {
        body.tube([[x * 0.17, 0.69, 0.355], [x * 0.2, 0.84, 0.29], [x * 0.21, 0.95, 0.12], [x * 0.19, 0.93, -0.12], [x * 0.14, 0.76, -0.31]], 0.036, '#356fbb');
        body.ball(0.036, '#ffd34d', { at: [x * 0.17, 0.675, 0.385], scale: [1, 1, 0.6] });
    }
    body.box(0.22, 0.13, 0.05, '#5b97e2', { at: [0, 0.545, 0.405], rot: [-6, 0, 0], round: 0.024 });

    const cream = (p: Vector3) => {
        // Border of the light face: up on the cheeks, low under the eyes, up again beside the nose
        const x = Math.abs(p.x), edge = -0.13 - 0.2 * Math.sin(clamp((x - 0.16) / 0.72) * Math.PI) + 0.16 * smooth(0.7, 1.05, x) + 0.16 * smooth(0.16, 0, x);
        return smooth(edge + 0.05, edge - 0.05, p.y) * smooth(-0.32, -0.02, p.z);
    };
    const facePaint: Paint = (p, c) => blend(c, O, L, cream(p));
    head.ball(1, O, {
        at: [0, 0.42, 0.02], scale: [0.62, 0.53, 0.5], detail: 1.9, paint: facePaint,
        warp: p => {
            const side = smooth(0.45, 1, Math.abs(p.x)), cheek = Math.exp(-(((p.y + 0.3) / 0.28) ** 2)) * side;
            p.x += Math.sign(p.x) * 0.2 * cheek; p.y -= 0.1 * cheek;
            p.y *= p.y > 0 ? 1 - 0.1 * smooth(0.2, 0.9, Math.abs(p.x)) : 0.96;
        },
        fur: p => {
            const nearEye = Math.min(Math.hypot((Math.abs(p.x) - 0.4) / 0.3, (p.y - 0.1) / 0.34), 1), snout = Math.min(Math.hypot(p.x / 0.42, (p.y + 0.3) / 0.36), 1);
            return p.z > 0 ? (0.12 + 0.88 * smooth(0.75, 1, nearEye)) * (0.25 + 0.75 * smooth(0.6, 1, snout)) * (1 + 0.9 * smooth(0.75, 1.1, Math.abs(p.x)) * smooth(0.15, -0.3, p.y)) : 1;
        },
        comb: p => [p.x * 1.5, p.y * 0.8 - 0.55, -0.55],
    });
    // Muzzle and nose
    head.ball(1, L, { at: [0, 0.225, 0.42], scale: [0.27, 0.185, 0.27], detail: 1.3, fur: 0.16, comb: p => [p.x, -0.4, -0.6], warp: p => { p.x *= 1 - 0.22 * smooth(0, 1, p.z); } });
    head.ball(1, '#33201b', { gloss: true, at: [0, 0.315, 0.672], scale: [0.092, 0.066, 0.062], detail: 1.5, warp: p => { p.x *= p.y < 0 ? 1 + p.y * 0.42 : 1; } });
    head.tube([[0, 0.262, 0.695], [0, 0.225, 0.7], [0, 0.205, 0.697]], 0.011, INK);
    // Tall ears with dark tips
    head.both(() => head.group({ at: [0.335, 0.76, -0.02], rot: [-8, 10, -17] }, () => {
        head.ball(1, O, {
            scale: [0.235, 0.5, 0.115], detail: 1.7, fur: 0.45, comb: [0.2, 1, 0],
            warp: p => { const k = smooth(-1, 1, p.y); p.x *= 1.08 - 0.86 * k * k * k - 0.12 * k; if (p.z > 0) p.z *= 0.35; p.x += 0.06 * p.y; },
            paint: (p, c) => blend(c, O, D, smooth(0.3, 0.62, p.y + 0.14 * Math.abs(p.x))),
        });
        head.ball(1, '#7a3b2c', { at: [0, -0.05, 0.042], scale: [0.155, 0.36, 0.05], detail: 1.3, warp: p => { const k = smooth(-1, 1, p.y); p.x *= 1.08 - 0.9 * k * k; }, paint: (p, c) => blend(c, '#fbe3d2', '#a4553f', smooth(0.75, 0.15, Math.abs(p.x)) * smooth(-0.75, 0, p.y)), fur: p => 0.5 * smooth(0.3, 0.9, Math.abs(p.x)), comb: [0, 1, 0.2] });
    }));

    const faces = faceSet(fine, (k, face) => {
        const y = 0.475, z = 0.455, x = 0.235, size = 0.135;
        k.both(() => {
            if (face === 'happy') lid(k, x, y - 0.01, z + 0.01, size * 1.05, 1);
            else if (face === 'blink') lid(k, x, y, z + 0.01, size, -0.75);
        });
        if (face === 'open' || face === 'think') for (const s of [-1, 1]) eye(k, s * x, y, z, size, '#9a4f17', face === 'think' ? [0.7, 0.9, 0] : [0, 0, 0]);
        // Eyebrows carry the mood
        for (const s of [-1, 1]) {
            const up = face === 'think' ? (s > 0 ? 0.07 : 0.0) : face === 'happy' ? 0.05 : 0.02, tilt = face === 'think' && s < 0 ? -0.02 : 0;
            k.tube([[s * 0.15, 0.665 + up + tilt, 0.432], [s * 0.24, 0.7 + up, 0.392], [s * 0.335, 0.675 + up, 0.325]], t => 0.021 * (0.5 + Math.sin(Math.PI * clamp(t * 0.9 + 0.1))), '#7d3513');
        }
        mouth(k, face === 'happy' ? 'open' : face === 'think' ? 'small' : 'smile', face === 'happy' ? 0.176 : 0.158, face === 'happy' ? 0.655 : 0.672, 0.145);
    });

    for (const [arm, s] of [[armL, 1], [armR, -1]] as const) {
        arm.tube([[0, 0.02, 0], [s * 0.06, -0.12, 0.01], [s * 0.08, -0.26, 0.03], [s * 0.07, -0.38, 0.06]], t => 0.112 - 0.018 * t, O, { fur: 0.5, comb: [0, -1, 0], detail: 1.4 });
        arm.ball(1, L, { at: [s * 0.068, -0.4, 0.07], scale: [0.112, 0.112, 0.112], fur: 0.3, comb: [0, -1, 0], detail: 1.4 });
        arm.ball(0.045, L, { at: [s * -0.02, -0.39, 0.13], fur: 0.15 });
    }
    for (const [leg, s] of [[legL, 1], [legR, -1]] as const) {
        leg.tube([[0, 0.05, 0], [s * 0.012, -0.08, 0.005], [s * 0.02, -0.18, 0.02]], 0.135, denim, { detail: 1.2 });
        leg.ball(1, D, { at: [s * 0.025, -0.185, 0.075], scale: [0.145, 0.095, 0.205], fur: 0.22, comb: [0, -0.2, 1], detail: 1.4, warp: p => { if (p.y < -0.6) p.y = -0.6; } });
    }
    tail.tube([[0, 0, 0.06], [0.16, -0.06, -0.12], [0.4, -0.05, -0.2], [0.62, 0.12, -0.18], [0.74, 0.4, -0.12], [0.76, 0.68, -0.08], [0.72, 0.86, -0.06]],
        t => 0.07 + 0.2 * Math.sin(Math.PI * clamp(t * 0.86 + 0.02)) ** 0.8 * (1 - 0.25 * smooth(0.8, 1, t)) - 0.03 * smooth(0.9, 1, t), O, {
            detail: 2, fur: 1.25, comb: p => (p.x > 0.55 ? [0.05, 1, 0] : [1, 0.25, -0.2]),
            paint: (p, c) => blend(c, O, L, smooth(0.4, 0.5, p.y + 0.05 * Math.sin(p.x * 40) + 0.04 * Math.sin(p.z * 34))),
        });
    return { body, head, armL, armR, legL, legR, tail, faces };
}

const BUILDERS: Partial<Record<CritterKind, (fine: number) => Parts>> = { fox };

export interface Pose {
    /** Degrees: raise sideways, swing forward */
    armL?: [number, number]; armR?: [number, number];
    head?: Vec; body?: Vec; tail?: number;
}
export const POSES: Record<string, Pose> = {
    stand: { armL: [16, 6], armR: [16, 6] },
    wave: { armL: [14, 8], armR: [148, 12], head: [0, 4, 7], body: [0, 0, 2] },
    cheer: { armL: [146, 10], armR: [146, 10], head: [-8, 0, 0] },
    think: { armL: [10, 4], armR: [-30, 118], head: [4, 10, -8] },
    hold: { armL: [-26, 62], armR: [-26, 62], head: [2, 0, 0] },
    point: { armL: [14, 6], armR: [82, 22], head: [0, -10, 4] },
};

/** Builds the meshes of a figure once and moves its joints afterwards */
export class Figure {
    readonly root = new Group();
    readonly joints: Record<PartName, Group>;
    private readonly face: Mesh;
    private readonly faces: Record<Face, ReturnType<Kit['build']>>;
    readonly kind: CritterKind;

    constructor(kind: CritterKind, material: Material, fine = 1) {
        this.kind = kind;
        const parts = (BUILDERS[kind] ?? fox)(fine);
        const at: Record<PartName, Vec> = { body: [0, 0, 0], head: NECK, armL: ARM, armR: [-ARM[0], ARM[1], ARM[2]], legL: LEG, legR: [-LEG[0], LEG[1], LEG[2]], tail: TAIL };
        const joint = (name: PartName) => {
            const g = new Group();
            g.position.set(at[name][0], at[name][1], at[name][2]);
            if (!parts[name].empty) g.add(new Mesh(parts[name].build(), material));
            this.root.add(g);
            return g;
        };
        this.joints = { body: joint('body'), head: joint('head'), armL: joint('armL'), armR: joint('armR'), legL: joint('legL'), legR: joint('legR'), tail: joint('tail') };
        this.faces = { open: parts.faces.open.build(), happy: parts.faces.happy.build(), blink: parts.faces.blink.build(), think: parts.faces.think.build() };
        this.face = new Mesh(this.faces.open, material);
        this.joints.head.add(this.face);
    }

    setFace(face: Face) {
        this.face.geometry = this.faces[face];
    }

    setMood(mood: Mood) {
        this.setFace(mood === 'happy' ? 'happy' : mood === 'think' ? 'think' : 'open');
    }

    setPose({ armL = [16, 6], armR = [16, 6], head = [0, 0, 0], body = [0, 0, 0], tail = 0 }: Pose) {
        const rad = Math.PI / 180, j = this.joints;
        j.armL.rotation.set(-armL[1] * rad, 0, armL[0] * rad);
        j.armR.rotation.set(-armR[1] * rad, 0, -armR[0] * rad);
        j.head.rotation.set(head[0] * rad, head[1] * rad, head[2] * rad);
        this.root.rotation.set(body[0] * rad, body[1] * rad, body[2] * rad);
        j.tail.rotation.set(0, 0, tail * rad);
    }

    dispose() {
        this.root.traverse(o => { if (o instanceof Mesh) o.geometry.dispose(); });
        Object.values(this.faces).forEach(g => g.dispose());
    }
}

export type { CritterKind, Mood, Outfit, Color };
