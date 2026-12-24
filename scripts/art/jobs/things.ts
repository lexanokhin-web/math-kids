import { Mesh } from 'three';
import { thing, thingSize } from '../../../src/world3d/things';
import { footprint, type Shot, shoot, skin, withFur } from '../studio';

export function item({ item, turn = -18, shot }: { item: string; turn?: number; shot: Shot }) {
    const m = new Mesh(thing(item, 3).build(), skin), s = thingSize(item);
    m.rotation.y = (turn * Math.PI) / 180; m.scale.setScalar(1 / s); m.add(footprint(0.55 * s, 0.42 * s, 0.3));
    withFur(m);
    return shoot(m, { eye: [0, 1.6, 5], look: [0, 0.49, 0], fov: 15.4, span: 1.4, ground: 0, ...shot });
}
