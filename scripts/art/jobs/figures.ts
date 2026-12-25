import { Mesh, MeshPhysicalMaterial } from 'three';
import { type CritterKind, Figure, type Mood, type Outfit, type Pose, POSES, type PoseName } from '../../../src/world3d/figures';
import { Kit } from '../../../src/world3d/kit';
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

/** How far a star with round points reaches in a direction. 1 is the tip. */
const starReach = (angle: number) => {
    const deep = 0.56, corner = Math.PI / 5, bx = deep * Math.cos(corner) - 1, by = deep * Math.sin(corner);
    let sum = 0;
    for (let i = -8; i <= 8; i++) {
        // Angle to the next tip, from there a straight line to the inner corner
        const a = Math.abs(((((angle + i * 0.022 - Math.PI / 2) / (2 * corner)) % 1) + 1.5) % 1 - 0.5) * 2 * corner;
        sum += by / (Math.cos(a) * by - Math.sin(a) * bx);
    }
    return sum / 17;
};

/** The icon of the app: Foxi with the golden star of the island between the ears */
export function icon({ shot }: { shot: Shot }) {
    const f = new Figure('fox', skin, 4), star = new Kit(4), gold = '#dcb200';
    f.setFace('open'); f.root.rotation.y = 0.06;
    withFur(f.root);
    star.ball(1, gold, { at: [0.03, 2.33, 0.1], rot: [0, 0, -6], scale: 0.275, detail: 3, warp: p => { const reach = starReach(Math.atan2(p.y, p.x)); p.set(p.x * reach, p.y * reach, p.z * 0.46); } });
    f.root.add(new Mesh(star.build(), new MeshPhysicalMaterial({ color: gold, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25, emissive: gold, emissiveIntensity: 0.16 })));
    return shoot(f.root, { eye: [0, 1.75, 9], look: [0.02, 1.75, 0], fov: 11.9, ground: 0, frames: 40, type: 'image/png', paper: ['#76c9ff', '#3578e6'], ...shot });
}
