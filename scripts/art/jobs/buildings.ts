import { Group, Mesh } from 'three';
import { building, TOP } from '../../../src/world3d/buildings';
import { type Shot, shoot, skin, withFur } from '../studio';

export function place({ id, stage = 1, turn = -24, shot }: { id: string; stage?: number; turn?: number; shot: Shot }) {
    const b = building(id, stage, 3), root = new Group();
    root.add(new Mesh(b.base.build(), skin));
    for (const m of b.moving) { if (m.name === 'beam') continue; const g = new Mesh(m.kit.build(), skin); g.position.set(m.at[0], m.at[1], m.at[2]); root.add(g); }
    root.rotation.y = (turn * Math.PI) / 180;
    withFur(root);
    const h = Math.max(2.5, TOP[id] + 0.25);
    return shoot(root, { eye: [0, h * 0.5 + 2.6, 9], look: [0, h * 0.44, 0], fov: h * 6.9, span: 3, ...shot });
}
