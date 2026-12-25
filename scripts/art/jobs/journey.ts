// Pictures for the story of the second island: balloon, rain cloud, rainbow
import { Group, Mesh } from 'three';
import { type CritterKind, Figure, type Outfit, POSES, type PoseName } from '../../../src/world3d/figures';
import { balloon, farIslet, raindrops, smallCloud } from '../../../src/world3d/journey';
import { Kit, type Vec } from '../../../src/world3d/kit';
import { makeCloud } from '../../../src/world3d/land';
import { thing } from '../../../src/world3d/things';
import { type Shot, shoot, skin, withFur } from '../studio';

const FINE = 3, RAINBOW = ['#ff7f9f', '#ffa95c', '#ffd84d', '#63cf8d', '#5aaef5', '#a98be8'];
type Look = Partial<Shot>;
const SCENES: Record<string, (put: (k: Kit, at?: Vec, s?: number, turn?: number) => Mesh, who: (kind: CritterKind, at: Vec, s: number, turn: number, pose: PoseName, outfit?: Outfit, /** For the basket */ tailIn?: boolean) => void) => Look> = {
    ballon: (put, who) => {
        put(balloon(FINE)); who('fox', [0, 0.02, 0.04], 0.4, 4, 'wave', undefined, true);
        return { eye: [0, 1.2, 12], look: [0, 1.36, 0], fov: 14.2, ground: 0 };
    },
    insel: put => {
        put(farIslet(FINE)); put(makeCloud(FINE, [[0, 0, 0, 0.3], [-0.28, -0.06, 0, 0.2], [0.3, -0.05, 0, 0.22]]), [-1.35, 0.75, -0.6], 0.7); put(makeCloud(FINE, [[0, 0, 0, 0.3], [-0.28, -0.06, 0, 0.2], [0.3, -0.05, 0, 0.22]]), [1.3, 1.15, -0.8], 0.55);
        const k = new Kit(FINE); for (const [x, y, s] of [[-0.95, 1.15, 0.8], [0.72, 1.5, 1], [1.45, 0.45, 0.7], [-0.45, 1.55, 0.6]]) k.ball(1, '#ffd84d', { at: [x, y, 0.2], scale: [0.03 * s, 0.13 * s, 0.03 * s] }).ball(1, '#ffd84d', { at: [x, y, 0.2], scale: [0.13 * s, 0.03 * s, 0.03 * s] });
        put(k);
        return { eye: [0, 3.1, 9], look: [0, 0.26, 0], fov: 18.6, ground: 0 };
    },
    wolke: put => {
        put(smallCloud(FINE, false), [0, 1.5, 0], 1.25); put(raindrops(FINE, false), [0, 0.98, 0.1], 1.5); put(raindrops(FINE, false), [0.12, 0.66, 0.2], 1.3);
        put(makeCloud(FINE, [[0, -0.1, 0, 0.42], [-0.6, -0.12, 0, 0.36], [0.62, -0.12, 0, 0.36], [-1.1, -0.14, 0, 0.26], [1.12, -0.14, 0, 0.26], [0.3, -0.05, 0.25, 0.3], [-0.32, -0.06, 0.25, 0.3]]), [0, 0, 0], 1);
        for (const [x, s] of [[-0.55, 0.62], [0.05, 0.8], [0.6, 0.56]]) put(thing('🌷', FINE), [x, 0.18, 0.2], s);
        return { eye: [0, 1.4, 9], look: [0, 0.98, 0], fov: 15.6, ground: 0 };
    },
    regenbogen: (put, who) => {
        const k = new Kit(FINE); RAINBOW.forEach((c, i) => k.ring(1.62 - i * 0.125, 0.07, c, { at: [0, 0.1, -0.5], arc: 180, detail: 2 })); put(k);
        for (const s of [-1, 1]) put(makeCloud(FINE, [[0, 0, 0, 0.4], [-0.42, -0.08, 0, 0.29], [0.42, -0.08, 0, 0.29], [0.16, 0.16, -0.1, 0.28], [-0.12, -0.08, 0.2, 0.3]]), [s * 1.32, 0.12, -0.35], 0.95);
        who('unicorn', [-0.42, 0, 0.35], 0.5, 14, 'cheer'); who('fox', [0.42, 0, 0.35], 0.5, -10, 'cheer');
        return { eye: [0, 1.5, 9], look: [0, 0.82, 0], fov: 15.4, ground: 0.22 };
    },
    'wolke-froh': (put, who) => {
        put(smallCloud(FINE, true), [0, 1.36, 0.1], 0.95); put(raindrops(FINE, true), [0, 0.92, 0.15], 1.1);
        for (const [kind, x, z, s, turn] of [['elephant', -1.3, -0.35, 0.48, 26], ['sheep', -0.7, 0.3, 0.48, 14], ['duck', 0.04, 0.42, 0.46, 0], ['lion', 0.74, 0.2, 0.48, -14], ['raccoon', 1.36, 0.1, 0.46, -26]] as const) who(kind, [x, 0, z], s, turn, 'cheer');
        return { eye: [0, 1.7, 9], look: [0, 0.86, 0], fov: 18, ground: 0.24 };
    },
};

export function scene({ name, shot }: { name: string; shot: Shot }) {
    const root = new Group();
    const look = SCENES[name](
        (k, at = [0, 0, 0], s = 1, turn = 0) => { const m = new Mesh(k.build(), skin); m.position.set(...at); m.scale.setScalar(s); m.rotation.y = turn; root.add(m); return m; },
        (kind, at, s, turn, pose, outfit, tailIn) => { const f = new Figure(kind, skin, 3); f.setMood('happy'); f.setPose(POSES[pose]); if (outfit) f.setOutfit(outfit); if (tailIn) f.joints.tail.visible = false; f.root.position.set(...at); f.root.scale.setScalar(s * (f.size ?? 1)); f.root.rotation.y = (turn * Math.PI) / 180; root.add(f.root); },
    );
    withFur(root);
    return shoot(root, { span: 3, ...look, ...shot });
}
