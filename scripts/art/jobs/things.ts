import { Mesh } from 'three';
import { thing, thingSize } from '../../../src/world3d/things';
import { type Shot, shoot, skin, withFur } from '../studio';

export function item({ item, turn = -18, shot }: { item: string; turn?: number; shot: Shot }) {
    const m = new Mesh(thing(item, 3).build(), skin), s = thingSize(item);
    m.rotation.y = (turn * Math.PI) / 180; m.scale.setScalar(1 / s);
    withFur(m);
    return shoot(m, { eye: [0, 1.7, 5], look: [0, 0.5, 0], fov: 14.5, span: 1.4, ...shot });
}
