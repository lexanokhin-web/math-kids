import { type CritterKind, Figure, type Mood, POSES } from '../../../src/world3d/figures';
import { type Shot, shoot, skin, withFur } from '../studio';

export function figure({ kind = 'fox', mood = 'idle', pose = 'stand', turn = 0, shot }: { kind?: CritterKind; mood?: Mood; pose?: string; turn?: number; shot: Shot }) {
    const f = new Figure(kind, skin, 4);
    f.setMood(mood); f.setPose(POSES[pose]); f.root.rotation.y += turn * Math.PI / 180;
    withFur(f.root);
    return shoot(f.root, shot);
}
