// Pictures for words whose emoji is too new for many tablets, see src/components/ui/Emoji.tsx
import { Mesh } from 'three';
import { Kit, smooth, type Vec } from '../../../src/world3d/kit';
import { footprint, type Shot, shoot, skin, withFur } from '../studio';

const INK = '#2a3354';
const eyes = (k: Kit, at: Vec, gap: number, r = 0.05) => { for (const x of [-gap, gap]) { k.ball(r, INK, { at: [at[0] + x, at[1], at[2]], scale: [0.9, 1.15, 0.6], gloss: true }); k.ball(r * 0.36, '#ffffff', { at: [at[0] + x + r * 0.3, at[1] + r * 0.5, at[2] + r * 0.55] }); } };

const WORDS: Record<string, { draw: (k: Kit) => void; turn?: number; size?: number }> = {
    kamm: { turn: -8, draw: k => k.group({ at: [0, 0.5, 0], rot: [-8, 0, 16] }, () => {
        k.box(1.16, 0.2, 0.13, '#ff7fa6', { at: [0, 0.2, 0], round: 0.06 });
        for (let i = 0; i < 12; i++) k.box(0.05, i === 0 || i === 11 ? 0.44 : 0.4, 0.09, '#ff7fa6', { at: [-0.53 + i * 0.0964, -0.06, 0], round: 0.022 });
    }) },
    buerste: { turn: -6, draw: k => k.group({ at: [0.02, 0.5, 0], rot: [-10, 0, -38] }, () => {
        k.ball(1, '#9d7bea', { at: [0, 0.2, 0], scale: [0.27, 0.38, 0.08], detail: 1.3 });
        k.ball(1, '#d9ccff', { at: [0, 0.2, 0.05], scale: [0.215, 0.32, 0.06], detail: 1.3 });
        k.tube([[0, -0.12, 0], [0, -0.32, 0.01], [0, -0.56, 0]], t => 0.055 + 0.03 * t, '#9d7bea'); k.ball(0.086, '#9d7bea', { at: [0, -0.56, 0] });
        for (let y = -3; y <= 3; y++) for (let x = -2; x <= 2; x++) { const px = x * 0.082 + (y % 2 ? 0.04 : 0), py = y * 0.082; if ((px / 0.19) ** 2 + (py / 0.29) ** 2 < 1) { k.rod(0.012, 0.01, 0.13, INK, { at: [px, 0.2 + py, 0.09], rot: [90, 0, 0] }); k.ball(0.021, '#ffd04a', { at: [px, 0.2 + py, 0.225] }); } }
    }) },
    gans: { turn: -14, draw: k => {
        for (const x of [-0.06, 0.1]) { k.rod(0.026, 0.024, 0.2, '#ff8f2e', { at: [x, 0.02, x] }); k.plate([[-0.02, -0.03], [0.19, -0.1], [0.23, 0], [0.19, 0.1], [-0.02, 0.03]], 0.035, '#ff8f2e', { at: [x - 0.02, 0.02, x], rot: [-90, 0, 0], bevel: 0.012 }); }
        k.ball(1, '#ffffff', { at: [-0.04, 0.4, 0], scale: [0.42, 0.26, 0.27], detail: 1.4, fur: 0.25, comb: [-1, 0, 0], warp: p => { if (p.x < -0.4) p.y += (-0.4 - p.x) * 0.6; } });
        k.tube([[0.2, 0.44, 0], [0.36, 0.58, 0], [0.33, 0.8, 0], [0.38, 0.94, 0]], t => 0.13 - 0.045 * t, '#ffffff', { fur: 0.15 });
        k.ball(0.135, '#ffffff', { at: [0.4, 0.97, 0], scale: [1.12, 1, 0.95], fur: 0.12 });
        k.ball(1, '#ff8f2e', { at: [0.57, 0.945, 0], scale: [0.115, 0.05, 0.075], gloss: true });
        for (const z of [-0.105, 0.105]) { k.ball(0.03, INK, { at: [0.445, 1.005, z], gloss: true }); k.ball(1, '#e8eefb', { at: [-0.1, 0.43, z * 2.35], rot: [0, 0, 12], scale: [0.27, 0.155, 0.06], fur: 0.25, comb: [-1, 0, 0] }); }
    } },
    qualle: { turn: 0, draw: k => {
        k.ball(1, '#b98cf0', { at: [0, 0.68, 0], scale: [0.44, 0.38, 0.4], detail: 1.6, gloss: true, warp: p => { if (p.y < -0.12) p.y = -0.12 - (p.y + 0.12) * 0.25; }, paint: (p, c) => { c.lerp(c.clone().set('#ffb7e0'), smooth(0.2, 0.95, p.y)); } });
        for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; k.ball(0.1, '#d3b3ff', { at: [Math.cos(a) * 0.36, 0.63, Math.sin(a) * 0.33], scale: [1, 0.7, 1] }); }
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.4, x = Math.cos(a) * 0.24, z = Math.sin(a) * 0.2, s = i % 2 ? 0.07 : -0.07; k.tube([[x, 0.62, z], [x * 1.2 + s, 0.44, z], [x * 1.1 - s, 0.26, z], [x * 1.3 + s, 0.06 + (i % 3) * 0.04, z]], t => 0.048 - 0.03 * t, i % 2 ? '#ffb7e0' : '#cfa8ff'); }
        eyes(k, [0, 0.76, 0.375], 0.13, 0.055); k.tube([[-0.05, 0.685, 0.4], [0, 0.655, 0.41], [0.05, 0.685, 0.4]], 0.013, INK);
        for (const x of [-0.22, 0.22]) k.ball(0.045, '#ff8fb8', { at: [x, 0.69, 0.345], scale: [1, 0.65, 0.4] });
    } },
    esel: { turn: -26, size: 0.8, draw: k => {
        const grey = '#9aa4bd', pale = '#f4f1ee';
        k.ball(1, grey, { at: [0, 0.2, -0.12], scale: [0.3, 0.32, 0.26], fur: 0.3 });
        k.ball(1, grey, { at: [0, 0.6, 0], scale: [0.26, 0.29, 0.25], detail: 1.3, fur: 0.25 });
        k.ball(1, pale, { at: [0, 0.42, 0.17], scale: [0.205, 0.185, 0.2], detail: 1.3, fur: 0.15 });
        k.both(() => { k.group({ at: [0.15, 0.82, -0.03], rot: [0, 0, -17] }, () => { k.ball(1, grey, { at: [0, 0.2, 0], scale: [0.085, 0.28, 0.06], fur: 0.25 }); k.ball(1, '#ffc2cf', { at: [0, 0.19, 0.035], scale: [0.048, 0.2, 0.035] }); }); k.ball(0.022, '#6a7391', { at: [0.07, 0.44, 0.362], scale: [1, 1.3, 0.5] }); k.ball(1, pale, { at: [0.115, 0.66, 0.195], scale: [0.075, 0.085, 0.05] }); });
        eyes(k, [0, 0.66, 0.24], 0.115, 0.048); k.tube([[-0.09, 0.345, 0.335], [0, 0.315, 0.365], [0.09, 0.345, 0.335]], 0.012, '#6a7391');
        for (let i = 0; i < 6; i++) k.ball(0.085, '#46506f', { at: [0, 0.9 - i * 0.02 - (i > 2 ? (i - 2) * 0.09 : 0), 0.14 - i * 0.075], scale: [0.75, 1.15, 0.9], fur: 0.5, comb: [0, 1, 0.3] });
    } },
    erbse: { turn: 0, draw: k => k.group({ at: [0, 0.42, 0], rot: [-14, 0, 22] }, () => {
        k.ball(1, '#3fa35c', { at: [0, 0, -0.03], scale: [0.62, 0.235, 0.15], detail: 1.5, warp: p => { p.y += 0.35 * p.x * p.x - 0.1; } });
        k.ball(1, '#a5e07c', { at: [0, 0.02, 0.055], scale: [0.54, 0.165, 0.1], detail: 1.5, warp: p => { p.y += 0.42 * p.x * p.x - 0.1; } });
        for (const [x, r] of [[-0.33, 0.1], [-0.115, 0.125], [0.125, 0.125], [0.34, 0.1]]) k.ball(r, '#6fd05a', { at: [x, 0.02 + 0.28 * x * x, 0.14], gloss: true, detail: 1.3 });
        k.tube([[-0.6, 0.06, -0.03], [-0.7, 0.13, -0.03], [-0.76, 0.24, -0.02]], t => 0.035 - 0.012 * t, '#3fa35c'); k.ball(1, '#4cc27a', { at: [-0.61, 0.08, 0], scale: [0.1, 0.06, 0.09] });
    }) },
    bohne: { turn: 0, draw: k => { for (const [x, y, z, turn, c, s] of [[-0.2, 0.62, -0.1, 24, '#c4653a', 1], [0.25, 0.4, 0, -30, '#a8482c', 1.05], [-0.22, 0.2, 0.16, 4, '#d98a4e', 0.95]] as const) k.group({ at: [x, y, z], rot: [-8, 0, turn], scale: s }, () => { k.tube([[-0.24, 0.07, 0], [-0.13, -0.05, 0], [0, -0.09, 0], [0.13, -0.05, 0], [0.24, 0.07, 0]], t => 0.155 * Math.sqrt(Math.max(0.02, 1 - (2 * t - 1) ** 6)), c, { gloss: true, detail: 1.4 }); k.ball(1, '#fff0dc', { at: [0, 0.045, 0.09], scale: [0.06, 0.028, 0.03] }); }); } },
};
export const names = () => Object.keys(WORDS);

export function word({ name, shot }: { name: string; shot: Shot }) {
    const k = new Kit(3), w = WORDS[name];
    w.draw(k);
    const m = new Mesh(k.build(), skin);
    m.rotation.y = ((w.turn ?? 0) * Math.PI) / 180; m.scale.setScalar(w.size ?? 0.92); m.add(footprint(0.5, 0.34, 0.26));
    withFur(m);
    return shoot(m, { eye: [0, 1.3, 5], look: [0, 0.52, 0], fov: 15.4, span: 1.4, ground: 0, ...shot });
}
