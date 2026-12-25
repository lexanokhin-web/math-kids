import { Group, Mesh } from 'three';
import { building, TOP } from '../../../src/world3d/buildings';
import { settle } from '../../../src/world3d/houseparts';
import { footprint, type Shot, shoot, skin, withFur } from '../studio';

export function place({ id, stage = 1, turn = -20, shot }: { id: string; stage?: number; turn?: number; shot: Shot }) {
    const b = building(id, stage, 3), root = new Group();
    root.add(new Mesh(b.base.build(), skin), footprint(1.75, 1.6, 0.3));
    for (const m of b.moving) { if (m.name === 'beam') continue; const g = new Mesh(m.kit.build(), skin); settle(g, m, 0); root.add(g); }
    root.rotation.y = (turn * Math.PI) / 180;
    withFur(root);
    const h = Math.max(2.55, TOP[id] + 0.3), size = Math.max(h, stage > 1 ? 3.05 : 2.75);
    return shoot(root, { eye: [0, h * 0.5 + 2.7, 9], look: [0, h * 0.42, 0], fov: size * 6.7, span: 3, ground: 0, ...shot });
}
