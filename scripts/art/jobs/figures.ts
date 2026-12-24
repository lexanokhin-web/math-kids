import { Mesh } from 'three';
import { type CritterKind, Figure, type Mood, type Outfit, type Pose, POSES, type PoseName } from '../../../src/world3d/figures';
import { footprint, holdOut, type Shot, shoot, skin, withFur } from '../studio';

/** Head and body stay straight, so that hats and scarves lie at the same place in every picture */
const straight = (p: Pose): Pose => ({ ...p, head: [0, 0, 0], body: [0, 0, 0] });

export function figure({ kind = 'fox', mood = 'idle', pose = 'stand', turn = 6, neutral = false, outfit, only, shadow = true, shot }: { kind?: CritterKind; mood?: Mood; pose?: PoseName; turn?: number; neutral?: boolean; outfit?: Outfit; /** Paint just the clothes */ only?: boolean; shadow?: boolean; shot: Shot }) {
    const f = new Figure(kind, skin, 4);
    f.setMood(mood); f.setPose(neutral ? straight(POSES[pose]) : POSES[pose]); f.root.rotation.y = (turn * Math.PI) / 180;
    const before = new Set<unknown>(); f.root.traverse(o => before.add(o));
    if (outfit) f.setOutfit(outfit);
    const worn: Mesh[] = []; f.root.traverse(o => { if (o instanceof Mesh && !before.has(o)) worn.push(o); });
    withFur(f.root);
    if (only) holdOut(f.root, worn); else if (shadow) f.root.add(footprint(0.8, 0.52));
    return shoot(f.root, { eye: [0, 1.5, 9], look: [0, 1.24, 0], fov: 17.2, ground: 0, ...shot });
}

/** Foxi's face for the app icon */
export function icon({ shot }: { shot: Shot }) {
    const f = new Figure('fox', skin, 4);
    f.setMood('happy'); f.setFace('open'); f.root.rotation.y = 0.1;
    withFur(f.root);
    return shoot(f.root, { eye: [0, 1.5, 9], look: [0.02, 1.46, 0], fov: 10.6, ground: 0, ...shot });
}
