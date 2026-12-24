import { Shape } from 'three';
import { blend, Kit, smooth, starShape, type Vec } from './kit';

/** Every building stands on y = 0, looks towards +z and is about 2.2 units wide */
export interface Building {
    base: Kit;
    /** Parts that move on the live island: name, place of the joint, shapes */
    moving: { name: 'sails' | 'swing' | 'star' | 'beam'; at: Vec; kit: Kit }[];
    /** Where smoke comes out */
    smoke?: Vec;
}

const GOLD = '#ffc62e', WHITE = '#ffffff', GLASS = '#a8dcf7', WOOD = '#b9784a', WOOD_D = '#8a5430';
const FLAGS = ['#f0565b', '#ffd04a', '#4d9bf5', '#4cc27a'];

const win = (k: Kit, x: number, y: number, z: number, w = 0.3, h = 0.34, turn = 0) => k.group({ at: [x, y, z], rot: [0, turn, 0] }, () => {
    k.box(w + 0.1, h + 0.1, 0.07, WHITE, { round: 0.03 });
    k.box(w, h, 0.05, GLASS, { at: [0, 0, 0.025], round: 0.012, gloss: true, glow: 1 });
    k.box(0.03, h, 0.03, WHITE, { at: [0, 0, 0.045], round: 0.008 }); k.box(w, 0.03, 0.03, WHITE, { at: [0, 0, 0.045], round: 0.008 });
    k.box(w + 0.16, 0.05, 0.12, WHITE, { at: [0, -h / 2 - 0.06, 0.03], round: 0.02 });
});
const roundWin = (k: Kit, x: number, y: number, z: number, r = 0.15, turn = 0) => k.group({ at: [x, y, z], rot: [0, turn, 0] }, () => {
    k.ring(r + 0.02, 0.04, WHITE); k.rod(r, r, 0.05, GLASS, { at: [0, 0, -0.02], rot: [90, 0, 0], gloss: true, glow: 1 });
    k.box(0.025, r * 2, 0.025, WHITE, { at: [0, 0, 0.03] }); k.box(r * 2, 0.025, 0.025, WHITE, { at: [0, 0, 0.03] });
});
const arch = (w: number, h: number) => { const s = new Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0); return s; };
const door = (k: Kit, x: number, z: number, w = 0.38, h = 0.62, color = '#8a4b1c', y = 0) => k.group({ at: [x, y, z] }, () => {
    k.plate(arch(w + 0.12, h + 0.07), 0.07, WHITE, { bevel: 0.02 });
    k.plate(arch(w, h), 0.07, color, { at: [0, 0, 0.03], bevel: 0.015 });
    k.ball(0.032, '#ffd84d', { at: [w * 0.28, h * 0.42, 0.085], gloss: true });
    k.box(w + 0.24, 0.06, 0.22, '#d8cfc2', { at: [0, 0.03, 0.1], round: 0.02 });
});
export const flower = (k: Kit, x: number, z: number, color: string, h = 0.26, y = 0, size = 1) => k.group({ at: [x, y, z] }, () => {
    k.rod(0.016, 0.013, h, '#3fa35c'); k.ball(0.05, '#4cc27a', { at: [0.045, h * 0.4, 0], scale: [1.2, 0.35, 0.7], rot: [0, 0, 28] });
    k.group({ at: [0, h, 0.01], rot: [-38, 0, 0], scale: size }, () => {
        for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; k.ball(0.052, color, { at: [Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0], scale: [1, 1, 0.5] }); }
        k.ball(0.042, '#fff3b0', { at: [0, 0, 0.02], scale: [1, 1, 0.7] });
    });
});
export const bush = (k: Kit, x: number, z: number, s = 1, color = '#58bd6a') => {
    k.ball(0.2 * s, color, { at: [x, 0.14 * s, z], scale: [1.15, 0.9, 1], fur: 0.35 }); k.ball(0.14 * s, color, { at: [x + 0.19 * s, 0.1 * s, z + 0.05 * s], fur: 0.35 }); k.ball(0.13 * s, color, { at: [x - 0.18 * s, 0.09 * s, z + 0.06 * s], fur: 0.35 });
};
/** Two thick slabs leaning on each other; the ridge runs from front to back */
const gable = (k: Kit, w: number, d: number, y: number, h: number, color: string, gold: boolean, cap = color) => {
    const half = w / 2, len = Math.hypot(half, h) + 0.08, deg = (Math.atan2(h, half) * 180) / Math.PI;
    k.both(() => k.group({ at: [half / 2 + 0.01, y + h / 2, 0], rot: [0, 0, -deg] }, () => {
        k.box(len, 0.13, d, color, { round: 0.05, gloss: gold });
        for (let i = 0; i < 4; i++) k.box(0.05, 0.035, d + 0.02, cap, { at: [-len / 2 + (len * (i + 0.75)) / 4, 0.066, 0], round: 0.015, gloss: gold });
    }));
    k.rod(0.075, 0.075, d + 0.06, cap, { at: [0, y + h + 0.05, -d / 2 - 0.03], rot: [90, 0, 0], gloss: gold });
};
const awning = (k: Kit, w: number, y: number, z: number, a: string, b: string, out = 0.42, count = 6) => {
    const step = w / count;
    for (let i = 0; i < count; i++) k.group({ at: [-w / 2 + step * (i + 0.5), y, z], rot: [30, 0, 0] }, () => {
        k.box(step * 1.01, 0.055, out, i % 2 ? b : a, { at: [0, 0, out / 2], round: 0.015 });
        k.rod(step / 2, step / 2, 0.055, i % 2 ? b : a, { at: [0, -0.0275, out], detail: 0.8 });
    });
};
const cone = (k: Kit, x: number, y: number, z: number, r: number, h: number, color: string, gold: boolean) => {
    k.lathe([[0.001, 0], [r * 0.92, 0], [r, 0.03], [r * 0.96, 0.07], [r * 0.42, h * 0.55], [0.03, h], [0.001, h + 0.02]], color, { at: [x, y, z], gloss: gold, detail: 1.2 });
    k.ball(0.055, GOLD, { at: [x, y + h + 0.03, z], gloss: true });
};
const flag = (k: Kit, x: number, y: number, z: number, color: string, h = 0.42) => { k.rod(0.018, 0.014, h, '#e9e3da', { at: [x, y, z] }); k.plate([[0, 0], [0.28, -0.075], [0, -0.16]], 0.03, color, { at: [x + 0.012, y + h - 0.01, z], bevel: 0.008 }); };
const lamp = (k: Kit, x: number, z: number) => { k.rod(0.055, 0.04, 0.06, '#5b6b8f', { at: [x, 0, z] }); k.rod(0.022, 0.018, 0.62, '#5b6b8f', { at: [x, 0.04, z] }); k.ball(0.085, '#fff0b8', { at: [x, 0.74, z], glow: 1.4, gloss: true }); k.lathe([[0.001, 0.05], [0.1, 0], [0.11, 0.02], [0.03, 0.09], [0.001, 0.1]], '#5b6b8f', { at: [x, 0.78, z] }); };

const DRAW: Record<string, (k: Kit, gold: boolean, b: Building) => void> = {
    house(k, gold, b) {
        const wall = '#fff1da', roof = gold ? GOLD : '#f2703a';
        k.box(1.72, 0.14, 1.46, '#d8cfc2', { at: [0, 0.07, 0], round: 0.05 });
        k.box(1.52, 1, 1.26, wall, { at: [0, 0.58, 0], round: 0.08 });
        for (const z of [0.56, -0.56]) k.plate([[-0.75, 0], [0.75, 0], [0, 0.72]], 0.14, wall, { at: [0, 1.02, z], bevel: 0.03 });
        gable(k, 1.9, 1.62, 0.98, 0.8, roof, gold, gold ? '#ffe08a' : '#d9541f');
        // Foxi's house has ears
        k.both(() => k.group({ at: [0.45, 1.4, 0.56], rot: [0, 0, -20] }, () => { k.rod(0.2, 0.02, 0.44, roof, { scale: [1, 1, 0.62], gloss: gold }); k.rod(0.115, 0.012, 0.28, '#fff1e4', { at: [0, 0.03, 0.055], scale: [1, 1, 0.6] }); }));
        roundWin(k, 0, 1.36, 0.645, 0.14); door(k, 0, 0.64, 0.4, 0.66, '#3d78c9', 0.12);
        for (const x of [-0.5, 0.5]) { win(k, x, 0.68, 0.64, 0.26, 0.32); k.box(0.42, 0.1, 0.13, WOOD, { at: [x, 0.42, 0.72], round: 0.03 }); for (let i = -1; i < 2; i++) k.ball(0.055, FLAGS[(i + 4) % 3], { at: [x + i * 0.12, 0.5, 0.73] }); }
        for (const s of [-1, 1]) win(k, s * 0.77, 0.7, 0, 0.28, 0.32, s * 90);
        k.box(0.25, 0.62, 0.25, '#c98a62', { at: [0.5, 1.7, -0.34], round: 0.04 }); k.box(0.33, 0.1, 0.33, WHITE, { at: [0.5, 2.02, -0.34], round: 0.03 });
        b.smoke = [0.5, 2.12, -0.34];
        bush(k, -0.98, 0.55, 0.9); bush(k, 0.98, 0.5, 0.8, '#6ccb74');
    },
    garden(k, gold) {
        k.rod(1.1, 1.06, 0.1, '#7ccb63', { detail: 1.4 });
        for (const [x, z, w] of [[-0.55, 0.3, 0.66], [0.55, 0.3, 0.66], [-0.55, -0.35, 0.66], [0.55, -0.35, 0.66]]) { k.box(w, 0.16, 0.44, WOOD, { at: [x, 0.14, z], round: 0.04 }); k.box(w - 0.1, 0.12, 0.34, '#6b4630', { at: [x, 0.19, z], round: 0.03 }); }
        const colors = ['#ff6f91', '#ffd04a', '#a98be0', '#ff8a4d', '#4d9bf5', '#ffffff'];
        for (let i = 0; i < 12; i++) flower(k, (i % 6 < 3 ? -0.76 : 0.34) + (i % 3) * 0.21, i < 6 ? 0.32 + (i % 2) * 0.05 : -0.32 - (i % 2) * 0.05, colors[(i * 5) % 6], 0.28 + ((i * 7) % 4) * 0.045, 0.22, 1.25);
        const post = gold ? GOLD : WHITE;
        k.tube([[-0.36, 0.05, 0.02], [-0.37, 0.7, 0.02], [-0.27, 1.16, 0.02], [0, 1.34, 0.02], [0.27, 1.16, 0.02], [0.37, 0.7, 0.02], [0.36, 0.05, 0.02]], 0.045, post, { gloss: gold });
        k.tube([[-0.36, 0.05, -0.2], [-0.37, 0.7, -0.2], [-0.27, 1.16, -0.2], [0, 1.34, -0.2], [0.27, 1.16, -0.2], [0.37, 0.7, -0.2], [0.36, 0.05, -0.2]], 0.045, post, { gloss: gold });
        for (let i = 0; i < 13; i++) { const a = (i / 12) * Math.PI, x = -Math.cos(a) * 0.37, y = 0.62 + Math.sin(a) * 0.7; k.ball(0.105, '#5cb55f', { at: [x, y, -0.09], fur: 0.25 }); if (i % 2 === 0) k.ball(0.065, i % 4 ? '#ffd0de' : '#ff7fa6', { at: [x * 1.06, y + 0.05, 0.03] }); }
        for (let i = 0; i < 15; i++) { const a = -1.15 + (i / 14) * 2.3 + Math.PI; const x = Math.sin(a) * 1.0, z = Math.cos(a) * 1.0; k.box(0.075, 0.34, 0.045, post, { at: [x, 0.24, z], rot: [0, (a * 180) / Math.PI, 0], round: 0.02, gloss: gold }); k.rod(0.045, 0.004, 0.07, post, { at: [x, 0.4, z], detail: 0.6, gloss: gold }); }
        k.group({ at: [0.02, 0.1, 0.72], rot: [0, -28, 0] }, () => { k.rod(0.13, 0.12, 0.22, '#4d9bf5'); k.tube([[0.1, 0.06, 0], [0.22, 0.14, 0], [0.31, 0.25, 0]], 0.03, '#4d9bf5'); k.rod(0.04, 0.065, 0.04, '#8cc0fa', { at: [0.31, 0.24, 0], rot: [0, 0, -35] }); k.tube([[-0.11, 0.05, 0], [-0.23, 0.14, 0], [-0.1, 0.24, 0]], 0.02, '#2467c4'); });
    },
    bakery(k, gold, b) {
        const roof = gold ? GOLD : '#b8763f';
        k.box(1.92, 0.14, 1.4, '#d8cfc2', { at: [0, 0.07, 0], round: 0.05 });
        k.box(1.74, 1.06, 1.2, '#ffe3b5', { at: [0, 0.62, 0], round: 0.09 });
        k.box(1.9, 0.46, 1.36, roof, { at: [0, 1.34, 0], round: 0.16, gloss: gold, warp: p => { if (p.y > 0) { p.x *= 0.84; p.z *= 0.76; } } });
        k.box(1.94, 0.09, 1.4, WHITE, { at: [0, 1.13, 0], round: 0.04 });
        awning(k, 1.78, 1.06, 0.58, '#f0565b', WHITE);
        door(k, -0.5, 0.6, 0.38, 0.64, '#8a4b1c', 0.12);
        k.box(0.92, 0.5, 0.07, WHITE, { at: [0.3, 0.6, 0.6], round: 0.03 }); k.box(0.82, 0.4, 0.06, GLASS, { at: [0.3, 0.6, 0.625], gloss: true, glow: 1, round: 0.02 });
        k.box(0.94, 0.06, 0.24, WOOD, { at: [0.3, 0.33, 0.7], round: 0.02 });
        for (let i = 0; i < 4; i++) k.ball(0.1, ['#d99548', '#e8b063', '#c77f36', '#e0a050'][i], { at: [-0.02 + i * 0.215, 0.42, 0.72], scale: [1.05, 0.72, 0.9] });
        k.group({ at: [0, 1.92, 0.1], rot: [-10, 0, 0], scale: 1.1 }, () => {
            k.tube([[-0.13, -0.24, 0.05], [0.04, -0.02, 0.06], [0.26, 0.16, 0], [0.32, -0.04, 0], [0.16, -0.24, 0], [0, -0.27, 0], [-0.16, -0.24, 0], [-0.32, -0.04, 0], [-0.26, 0.16, 0], [-0.04, -0.02, -0.02], [0.13, -0.24, -0.02]], 0.062, '#c9832f', { detail: 1.6 });
            for (const [x, y] of [[-0.29, 0.08], [0.29, 0.06], [-0.26, -0.13], [0.25, -0.14], [0.02, -0.26]]) k.box(0.03, 0.03, 0.03, WHITE, { at: [x, y, 0.06], rot: [30, 40, 0] });
        });
        k.box(0.22, 0.5, 0.22, '#d9a27a', { at: [0.66, 1.66, -0.36], round: 0.04 }); k.box(0.29, 0.09, 0.29, WHITE, { at: [0.66, 1.92, -0.36], round: 0.03 }); b.smoke = [0.66, 2.0, -0.36];
        k.group({ at: [-1.06, 0, 0.5] }, () => { k.rod(0.14, 0.16, 0.24, '#c98a52', { detail: 1.2 }); for (const [x, r] of [[-0.05, -10], [0.05, 12], [0, 2]]) k.rod(0.035, 0.03, 0.42, '#e0a35a', { at: [x, 0.1, x], rot: [0, 0, -r] }); });
    },
    pond(k, gold) {
        k.lathe([[1.18, 0], [1.12, 0.05], [1.02, 0.07], [0.9, 0.02], [0.001, 0.02]], '#f0dcae', { detail: 2 });
        k.lathe([[0.94, 0.03], [0.86, 0.055], [0.001, 0.055]], '#58b9ee', { detail: 2, gloss: true });
        k.ring(0.6, 0.012, '#bfe8ff', { at: [0.1, 0.06, 0.05], rot: [90, 0, 0], arc: 130 }); k.ring(0.34, 0.012, '#bfe8ff', { at: [-0.25, 0.06, 0.2], rot: [90, 0, 60], arc: 150 });
        for (let i = 0; i < 17; i++) { const a = (i / 17) * Math.PI * 2 + 0.1, r = 0.98 + ((i * 7) % 5) * 0.02; if (i === 4 || i === 5) continue; k.ball(0.09 + ((i * 5) % 4) * 0.02, ['#b6bfd0', '#cbd2de', '#a5b0c5'][i % 3], { at: [Math.cos(a) * r, 0.05, Math.sin(a) * r], scale: [1.15, 0.75, 1] }); }
        for (const [x, z, r, t] of [[-0.36, 0.34, 0.2, 20], [0.4, 0.42, 0.17, 140], [0.22, -0.3, 0.22, 250], [-0.5, -0.18, 0.15, 60]]) k.group({ at: [x, 0.075, z], rot: [0, t, 0] }, () => { const s = new Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, 0.3, Math.PI * 2 - 0.3, false); s.lineTo(0, 0); k.plate(s, 0.03, '#46b86c', { rot: [-90, 0, 0], bevel: 0.008, detail: 1.6 }); });
        const lotus = (x: number, z: number, c: string, s: number) => k.group({ at: [x, 0.1, z], scale: s }, () => { for (const [n, r, tilt] of [[7, 0.1, 52], [5, 0.055, 26]]) for (let i = 0; i < n; i++) k.group({ rot: [0, (i / n) * 360, 0] }, () => k.group({ at: [0, 0, r], rot: [tilt, 0, 0] }, () => k.ball(0.09, c, { at: [0, 0.06, 0], scale: [0.62, 1.15, 0.32] }))); k.ball(0.045, '#ffd84d', { at: [0, 0.06, 0] }); });
        lotus(0.24, -0.3, gold ? GOLD : '#ff8fb0', 1.25); lotus(-0.36, 0.34, gold ? GOLD : WHITE, 1);
        for (const [x, z, h] of [[-0.86, -0.42, 0.95], [-0.74, -0.56, 1.15], [-0.95, -0.24, 0.8], [0.84, -0.5, 0.9]]) { k.rod(0.018, 0.012, h, '#3fa35c', { at: [x, 0, z] }); k.rod(0.05, 0.05, 0.24, '#8a4b1c', { at: [x, h - 0.16, z] }); k.tube([[x, 0, z], [x + 0.1, h * 0.5, z + 0.05], [x + 0.24, h * 0.62, z + 0.08]], t => 0.03 * (1 - t * 0.85), '#58bd6a'); }
        k.group({ at: [0.6, 0, 0.74], rot: [0, 38, 0] }, () => { for (let i = 0; i < 5; i++) k.box(0.42, 0.05, 0.12, i % 2 ? '#c98a52' : '#d79c64', { at: [0, 0.17, 0.32 - i * 0.135], round: 0.015 }); for (const x of [-0.17, 0.17]) for (const z of [0.3, -0.2]) k.rod(0.032, 0.032, 0.32, WOOD_D, { at: [x, -0.04, z] }); });
    },
    playground(k, gold, b) {
        const bar = gold ? GOLD : '#9d7bea';
        k.rod(1.16, 1.12, 0.07, '#f3dfae', { detail: 1.6 });
        for (const x of [-1.0, 0.02]) for (const z of [-0.36, 0.36]) k.tube([[x, 0.03, z], [x, 1.4, -0.02]], 0.05, bar, { gloss: gold });
        k.rod(0.055, 0.055, 1.18, bar, { at: [0.1, 1.4, -0.02], rot: [0, 0, 90], gloss: gold });
        const swing = new Kit(k.fine);
        for (const x of [-0.2, 0.2]) swing.rod(0.013, 0.013, 0.98, '#6b7590', { at: [x, -1, 0] });
        swing.box(0.52, 0.06, 0.24, '#f0565b', { at: [0, -1, 0], round: 0.025 });
        b.moving.push({ name: 'swing', at: [-0.5, 1.4, -0.02], kit: swing });
        k.group({ at: [0.62, 0, -0.2] }, () => {
            for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.24]) k.rod(0.045, 0.045, 1.5, WOOD, { at: [x, 0.02, z] });
            k.box(0.62, 0.08, 0.62, '#d79c64', { at: [0, 0.84, 0], round: 0.03 });
            for (const x of [-0.27, 0.27]) k.box(0.05, 0.2, 0.5, '#ffd04a', { at: [x, 1.02, 0], round: 0.02 }); k.box(0.5, 0.2, 0.05, '#ffd04a', { at: [0, 1.02, -0.27], round: 0.02 });
            cone(k, 0, 1.46, 0, 0.5, 0.52, gold ? GOLD : '#f0565b', gold);
            for (let i = 0; i < 4; i++) k.rod(0.024, 0.024, 0.44, '#e9e3da', { at: [0.22, 0.14 + i * 0.19, -0.33], rot: [0, 0, 90] });
            const slide = (o: number, r: number, c: string, up: number) => k.tube([[o, 0.9 + up, 0.24], [o, 0.78 + up, 0.46], [o, 0.42 + up, 0.78], [o, 0.16 + up, 1.04], [o, 0.12 + up, 1.24]], r, c, { detail: 1.2 });
            for (const o of [-0.09, 0, 0.09]) slide(o, 0.07, '#4d9bf5', 0); slide(-0.2, 0.045, '#2f7be0', 0.07); slide(0.2, 0.045, '#2f7be0', 0.07);
        });
        k.group({ at: [-0.4, 0.06, 0.78] }, () => { k.rod(0.09, 0.115, 0.16, '#ffd04a', {}); k.ring(0.1, 0.012, '#e0a21c', { at: [0, 0.17, 0], arc: 180 }); k.ball(0.17, '#ecd29a', { at: [0.3, 0, 0.03], scale: [1, 0.55, 1] }); });
        k.ball(0.14, '#ff6f91', { at: [-0.86, 0.19, 0.62], paint: (p, c) => { if (Math.abs(p.y) < 0.045) c.set('#ffffff'); } });
    },
    library(k, gold) {
        // The library stands on two giant books
        for (const [y, c, w, r] of [[0.13, '#4d9bf5', 2.06, 0], [0.37, '#f0565b', 1.94, 3]] as const) k.group({ at: [0, y, 0], rot: [0, r, 0] }, () => { k.box(w, 0.24, 1.5, c, { round: 0.05 }); k.box(w - 0.1, 0.15, 1.5, '#fff8e8', { at: [0.06, 0, 0.03], round: 0.02 }); });
        k.box(1.56, 0.96, 1.12, '#f1e9ff', { at: [0, 0.98, -0.04], round: 0.05 });
        for (const x of [-0.68, -0.32, 0.32, 0.68]) { k.rod(0.085, 0.075, 0.84, WHITE, { at: [x, 0.54, 0.58], detail: 1.2 }); k.box(0.22, 0.08, 0.22, WHITE, { at: [x, 0.53, 0.58], round: 0.025 }); k.box(0.22, 0.08, 0.22, WHITE, { at: [x, 1.4, 0.58], round: 0.025 }); }
        k.box(1.8, 0.12, 1.42, WHITE, { at: [0, 1.5, 0.04], round: 0.04 });
        const roof = gold ? GOLD : '#9d7bea';
        k.plate([[-0.86, 0], [0.86, 0], [0, 0.52]], 1.3, '#f1e9ff', { at: [0, 1.55, 0.03], bevel: 0.03 }); gable(k, 1.94, 1.5, 1.52, 0.6, roof, gold, gold ? '#ffe08a' : '#7e5bd0');
        k.group({ at: [0, 1.74, 0.72], rot: [0, 0, 0] }, () => { for (const s of [-1, 1]) k.box(0.2, 0.2, 0.05, WHITE, { at: [s * 0.1, 0, 0.01], rot: [0, s * -18, s * 4], round: 0.015 }); });
        door(k, 0, 0.54, 0.36, 0.68, '#6f4cc0', 0.5); for (const x of [-0.5, 0.5]) win(k, x, 0.98, 0.53, 0.17, 0.46);
        for (const s of [-1, 1]) for (const z of [-0.26, 0.2]) win(k, s * 0.79, 1, z, 0.2, 0.4, s * 90);
        lamp(k, -0.94, 0.94); lamp(k, 0.94, 0.94);
    },
    icecream(k, gold) {
        k.rod(1.04, 1.02, 0.1, '#ffe6ee', { detail: 1.6 });
        k.rod(0.8, 0.78, 0.86, '#c9f3ec', { at: [0, 0.08, 0], detail: 1.8 });
        for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.35; k.box(0.12, 0.8, 0.05, WHITE, { at: [Math.sin(a) * 0.785, 0.5, Math.cos(a) * 0.785], rot: [0, (a * 180) / Math.PI, 0], round: 0.02 }); }
        k.box(0.98, 0.34, 0.2, GLASS, { at: [0, 0.68, 0.66], round: 0.05, gloss: true, glow: 1 }); k.box(1.16, 0.08, 0.32, WHITE, { at: [0, 0.46, 0.78], round: 0.035 });
        for (let i = 0; i < 3; i++) { k.rod(0.055, 0.08, 0.13, '#e0a55a', { at: [-0.3 + i * 0.3, 0.5, 0.82] }); k.ball(0.09, ['#ff9fbd', '#fff0b8', '#a9ecc0'][i], { at: [-0.3 + i * 0.3, 0.69, 0.82] }); }
        const n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.group({ rot: [0, (a * 180) / Math.PI, 0] }, () => k.group({ at: [0, 1.06, 0.46], rot: [22, 0, 0] }, () => { const c = i % 2 ? WHITE : gold ? GOLD : '#ff8fb0'; k.box(0.46, 0.05, 0.56, c, { at: [0, 0, 0.27], round: 0.02, gloss: gold && !(i % 2), warp: p => { p.x *= 0.42 + 0.58 * smooth(-0.28, 0.28, p.z); } }); k.rod(0.225, 0.225, 0.05, c, { at: [0, -0.025, 0.55], detail: 0.8, gloss: gold && !(i % 2) }); })); }
        k.group({ at: [0, 1.12, 0], scale: 1.08 }, () => {
            k.rod(0.09, 0.27, 0.5, '#e2a860', { detail: 1.4 }); for (let i = 0; i < 3; i++) k.ring(0.13 + i * 0.055, 0.014, '#c98a40', { at: [0, 0.11 + i * 0.15, 0], rot: [90, 0, 0] });
            k.ball(0.25, '#ff9fbd', { at: [-0.15, 0.62, 0.05], detail: 1.3 }); k.ball(0.25, '#a9ecc0', { at: [0.16, 0.62, 0.03], detail: 1.3 }); k.ball(0.25, '#fff0b8', { at: [0, 0.88, 0], detail: 1.3 });
            k.ball(0.085, '#e8454f', { at: [0.02, 1.15, 0], gloss: true }); k.tube([[0.02, 1.2, 0], [0.05, 1.31, 0], [0.12, 1.36, 0]], 0.014, '#4a8f3f');
            for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.76 + (i % 5) * 0.06; k.box(0.05, 0.02, 0.02, FLAGS[i % 4], { at: [Math.cos(a) * 0.235, y, Math.sin(a) * 0.235], rot: [0, a * 57, 40] }); }
        });
        k.group({ at: [0.92, 0.08, 0.66], rot: [0, 24, 0] }, () => { k.box(0.34, 0.48, 0.05, '#8a5430', { at: [0, 0.26, 0], rot: [-10, 0, 0], round: 0.02 }); k.box(0.26, 0.38, 0.03, '#2f4a45', { at: [0, 0.27, 0.025], rot: [-10, 0, 0], round: 0.01 }); k.ball(0.05, '#ff9fbd', { at: [0, 0.35, 0.05], scale: [1, 1, 0.4] }); k.rod(0.012, 0.045, 0.12, '#e2a860', { at: [0, 0.2, 0.05], scale: [1, 1, 0.5] }); });
    },
    treehouse(k, gold) {
        const bark = '#96633a', leaf = ['#4fb866', '#66c974', '#3fa659'];
        k.tube([[0, -0.05, -0.1], [0.05, 0.5, -0.12], [-0.03, 1, -0.12], [0.02, 1.6, -0.14]], t => 0.36 - 0.12 * smooth(0, 0.4, t), bark, { detail: 1.4 });
        for (const [x, z] of [[-0.36, 0.1], [0.38, 0.05], [0.05, 0.28], [-0.1, -0.42]]) k.ball(0.17, bark, { at: [x, 0.02, z], scale: [1.3, 0.6, 1] });
        for (const s of [-1, 1]) k.tube([[0, 0.7, -0.05], [s * 0.4, 1, 0.12], [s * 0.6, 1.16, 0.3]], t => 0.12 - 0.04 * t, bark);
        for (const [x, y, z, r, c] of [[-0.74, 1.72, -0.24, 0.5, 0], [0.76, 1.76, -0.26, 0.5, 2], [0, 2.32, -0.36, 0.56, 1], [-0.46, 2.12, -0.5, 0.46, 2], [0.5, 2.16, -0.5, 0.46, 0], [0, 1.7, -0.7, 0.56, 0]] as const) k.ball(r, leaf[c], { at: [x, y, z], fur: 0.6, detail: 1.1 });
        k.box(1.5, 0.1, 1.02, '#c98a52', { at: [0, 1.2, 0.14], round: 0.03 });
        k.box(1.02, 0.72, 0.72, '#ffdca6', { at: [0, 1.6, 0.06], round: 0.05 }); for (const y of [1.42, 1.6, 1.78]) k.box(1.03, 0.02, 0.73, '#e8bd80', { at: [0, y, 0.06], round: 0.008 });
        k.plate([[-0.5, 0], [0.5, 0], [0, 0.42]], 0.7, '#ffdca6', { at: [0, 1.94, 0.06], bevel: 0.03 }); gable(k, 1.32, 0.98, 1.88, 0.52, gold ? GOLD : '#ef8a35', gold, gold ? '#ffe08a' : '#d06a18');
        win(k, -0.22, 1.62, 0.43, 0.22, 0.24); door(k, 0.24, 0.42, 0.27, 0.48, '#8a4b1c', 1.25);
        for (let i = 0; i < 7; i++) if (i !== 4 && i !== 5) k.rod(0.022, 0.022, 0.26, WHITE, { at: [-0.68 + i * 0.22, 1.24, 0.6] }); k.box(0.72, 0.04, 0.04, WHITE, { at: [-0.35, 1.51, 0.6], round: 0.015 });
        k.group({ at: [0.32, 0, 0.78], rot: [-9, 0, 0] }, () => { for (const x of [-0.13, 0.13]) k.rod(0.026, 0.026, 1.28, WOOD, { at: [x, 0, 0] }); for (let i = 0; i < 6; i++) k.rod(0.022, 0.022, 0.26, WOOD, { at: [0.13, 0.14 + i * 0.2, 0], rot: [0, 0, 90] }); });
        k.rod(0.008, 0.008, 0.3, '#6b7590', { at: [-0.62, 0.9, 0.5] }); k.box(0.13, 0.17, 0.13, '#ffe08a', { at: [-0.62, 0.84, 0.5], glow: 1.4, round: 0.04 });
    },
    windmill(k, gold, b) {
        k.rod(0.98, 0.94, 0.1, '#d8cfc2', { detail: 1.6 });
        k.lathe([[0.001, 0.08], [0.76, 0.08], [0.74, 0.18], [0.5, 1.62], [0.001, 1.62]], '#fff6e4', { detail: 1.8 });
        for (const y of [0.52, 1.24]) k.ring(0.79 - y * 0.185, 0.03, '#ead9b8', { at: [0, y, 0], rot: [90, 0, 0], detail: 1.4 });
        k.ball(0.58, gold ? GOLD : '#4d9bf5', { at: [0, 1.6, 0], scale: [1, 0.86, 1], detail: 1.3, gloss: gold, warp: p => { if (p.y < 0) p.y *= 0.1; } }); k.ring(0.55, 0.05, WHITE, { at: [0, 1.6, 0], rot: [90, 0, 0], detail: 1.4 }); k.ball(0.07, WHITE, { at: [0, 2.12, 0] });
        door(k, 0, 0.7, 0.36, 0.6, '#8a4b1c', 0.08); roundWin(k, 0, 1.02, 0.615, 0.12); for (const s of [-1, 1]) win(k, s * 0.61, 0.8, 0.12, 0.2, 0.26, s * 82);
        k.rod(0.07, 0.07, 0.32, WOOD_D, { at: [0, 1.68, 0.44], rot: [90, 0, 0] });
        const sails = new Kit(k.fine);
        sails.ball(0.12, gold ? GOLD : '#f0565b', { at: [0, 0, 0.05], gloss: gold });
        for (let i = 0; i < 4; i++) sails.group({ rot: [0, 0, i * 90 + 20] }, () => { sails.box(0.06, 1.12, 0.05, WOOD_D, { at: [0, 0.58, 0], round: 0.015 }); sails.box(0.3, 0.8, 0.025, '#fffdf6', { at: [0.17, 0.7, 0], round: 0.01 }); for (let j = 0; j < 5; j++) sails.box(0.32, 0.026, 0.045, WOOD, { at: [0.16, 0.34 + j * 0.18, 0], round: 0.008 }); sails.box(0.026, 0.8, 0.045, WOOD, { at: [0.31, 0.7, 0], round: 0.008 }); });
        b.moving.push({ name: 'sails', at: [0, 1.68, 0.78], kit: sails });
        for (const [x, z, s] of [[-0.86, 0.62, 1], [-0.66, 0.84, 0.86]]) { k.ball(0.17 * s, '#f0dcb4', { at: [x, 0.17 * s, z], scale: [1, 1.12, 0.9] }); k.rod(0.05, 0.085, 0.09, '#f0dcb4', { at: [x, 0.33 * s, z] }); k.ring(0.05, 0.014, '#f0565b', { at: [x, 0.345 * s, z], rot: [90, 0, 0] }); }
        bush(k, 0.86, 0.5, 0.9);
    },
    lighthouse(k, gold, b) {
        for (const [x, z, r] of [[-0.66, 0.3, 0.42], [0.66, 0.24, 0.46], [0, 0.56, 0.42], [-0.4, -0.5, 0.44], [0.45, -0.5, 0.42], [0, 0, 0.72]]) k.ball(r, ['#a9b5c9', '#bcc6d6', '#98a5bc'][Math.round((x + z) * 7 + 21) % 3], { at: [x, 0.04, z], scale: [1.1, 0.62, 1], detail: 0.8 });
        const red = '#f0565b', y0 = 0.36, h = 1.72, r0 = 0.52, r1 = 0.34;
        for (let i = 0; i < 5; i++) { const a = i / 5, c = (i + 1) / 5; k.rod(r0 + (r1 - r0) * a, r0 + (r1 - r0) * c, h / 5 + 0.002, i % 2 ? red : WHITE, { at: [0, y0 + h * a, 0], detail: 1.8 }); }
        k.rod(0.5, 0.5, 0.09, '#3c4a72', { at: [0, y0 + h, 0], detail: 1.6 });
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.rod(0.014, 0.014, 0.2, '#3c4a72', { at: [Math.cos(a) * 0.46, y0 + h + 0.08, Math.sin(a) * 0.46] }); } k.ring(0.46, 0.02, '#3c4a72', { at: [0, y0 + h + 0.28, 0], rot: [90, 0, 0], detail: 1.4 });
        k.rod(0.26, 0.26, 0.38, '#fff0b0', { at: [0, y0 + h + 0.08, 0], detail: 1.4, gloss: true, glow: 1.6 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.rod(0.02, 0.02, 0.4, WHITE, { at: [Math.cos(a) * 0.265, y0 + h + 0.07, Math.sin(a) * 0.265] }); }
        cone(k, 0, y0 + h + 0.45, 0, 0.42, 0.42, gold ? GOLD : red, gold);
        door(k, 0, 0.5, 0.32, 0.54, '#3d78c9', y0); roundWin(k, 0, 1.34, 0.44, 0.1); roundWin(k, 0.02, 1.8, 0.375, 0.08);
        for (let i = 0; i < 3; i++) k.box(0.52 - i * 0.04, 0.12, 0.2, '#cfd6e3', { at: [0, 0.32 - i * 0.12, 0.72 + i * 0.16], round: 0.03 });
        const beam = new Kit(k.fine); beam.rod(0.1, 0.52, 2.6, '#fff3a6', { at: [0, 0, 0.1], rot: [90, 0, 0], open: true });
        b.moving.push({ name: 'beam', at: [0, y0 + h + 0.27, 0], kit: beam });
        k.group({ at: [0.82, 0.24, 0.44], rot: [18, 0, 12] }, () => { k.ring(0.15, 0.05, WHITE, { detail: 1.2 }); for (let i = 0; i < 4; i++) k.group({ rot: [0, 0, i * 90 + 45] }, () => k.ball(0.056, red, { at: [0.15, 0, 0], scale: [1.02, 1.1, 1.02] })); });
    },
    observatory(k, gold) {
        k.rod(1.04, 1.02, 0.12, '#d8cfc2', { detail: 1.6 });
        k.rod(0.82, 0.8, 0.82, '#e3e9f7', { at: [0, 0.1, 0], detail: 1.8 }); k.ring(0.82, 0.055, WHITE, { at: [0, 0.94, 0], rot: [90, 0, 0], detail: 1.6 });
        k.ball(0.82, gold ? GOLD : '#6f86c9', { at: [0, 0.94, 0], detail: 1.7, gloss: gold, warp: p => { if (p.y < 0) p.y *= 0.05; }, paint: (p, c) => { if (!gold && Math.abs((Math.atan2(p.x, p.z) * 5) % 1) < 0.09 && p.y > 0.02) blend(c, '#6f86c9', '#8ea2dc', 0.9); } });
        for (let i = 0; i < 7; i++) { const a = 0.08 + i * 0.21; k.group({ at: [0, 0.94 + Math.sin(a) * 0.815, Math.cos(a) * 0.815], rot: [-a * 57.3, 0, 0] }, () => k.box(0.36, 0.19, 0.05, '#1f2947', { round: 0.02 })); }
        k.group({ at: [0, 1.44, 0.5], rot: [-42, 0, 0] }, () => { const t = gold ? '#f0565b' : '#ffd04a'; k.rod(0.13, 0.13, 0.62, t, { at: [0, 0, -0.1], rot: [90, 0, 0], detail: 1.3 }); k.rod(0.16, 0.18, 0.3, t, { at: [0, 0, 0.45], rot: [90, 0, 0], detail: 1.3 }); k.ring(0.18, 0.03, WHITE, { at: [0, 0, 0.74], detail: 1.3 }); k.rod(0.16, 0.16, 0.02, '#8fc7f5', { at: [0, 0, 0.73], rot: [90, 0, 0], gloss: true, glow: 0.8 }); });
        door(k, 0, 0.79, 0.38, 0.62, '#41527f', 0.1); for (const a of [-46, 46]) roundWin(k, Math.sin(a / 57.3) * 0.815, 0.56, Math.cos(a / 57.3) * 0.815, 0.13, a);
        k.plate(starShape(0.13, 0.06), 0.05, GOLD, { at: [0, 0.98, 0.84], gloss: gold, bevel: 0.015 });
        k.group({ at: [-0.98, 0.1, 0.62] }, () => { k.rod(0.03, 0.03, 0.36, WOOD); k.ball(0.15, '#5aa8ec', { at: [0, 0.48, 0], paint: (p, c) => { if (Math.sin(p.x * 26) + Math.cos(p.y * 30 + p.z * 12) > 0.55) c.set('#6ccb74'); } }); k.ring(0.185, 0.014, GOLD, { at: [0, 0.48, 0], rot: [0, 0, 20] }); });
        lamp(k, 0.96, 0.66);
    },
    castle(k, gold, b) {
        const wall = '#f7ecff', side = '#eadbfc', pink = gold ? GOLD : '#ff8fb0', violet = gold ? '#ffb52e' : '#9d7bea';
        const teeth = (y: number, w: number, d: number, z: number, n: number, c: string) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.box(0.13, 0.15, 0.13, c, { at: [-w / 2 + (w * i) / (n - 1), y, z + s * d], round: 0.03 }); };
        k.box(1.5, 1.12, 1.08, wall, { at: [0, 0.56, 0], round: 0.05 }); teeth(1.18, 1.36, 0.47, 0, 6, wall);
        for (const s of [-1, 1]) {
            k.rod(0.35, 0.32, 1.42, side, { at: [s * 0.84, 0, 0.42], detail: 1.6 }); k.ring(0.33, 0.05, WHITE, { at: [s * 0.84, 1.42, 0.42], rot: [90, 0, 0], detail: 1.4 }); cone(k, s * 0.84, 1.44, 0.42, 0.44, 0.74, pink, gold);
            k.rod(0.3, 0.28, 1.72, side, { at: [s * 0.72, 0, -0.44], detail: 1.6 }); cone(k, s * 0.72, 1.7, -0.44, 0.38, 0.66, violet, gold);
            roundWin(k, s * 0.84, 0.94, 0.765, 0.1); flag(k, s * 0.84, 2.16, 0.42, FLAGS[s > 0 ? 2 : 1], 0.34);
        }
        k.rod(0.42, 0.38, 1.98, wall, { at: [0, 0, -0.06], detail: 1.8 }); k.ring(0.39, 0.055, WHITE, { at: [0, 1.98, -0.06], rot: [90, 0, 0], detail: 1.4 }); cone(k, 0, 2, -0.06, 0.52, 0.8, violet, gold);
        roundWin(k, 0, 1.62, 0.34, 0.14); for (const x of [-0.42, 0.42]) win(k, x, 0.72, 0.55, 0.18, 0.28);
        door(k, 0, 0.55, 0.5, 0.74, '#6f4cc0'); for (const x of [-0.1, 0, 0.1]) k.box(0.02, 0.62, 0.02, '#55379c', { at: [x, 0.34, 0.625] });
        for (let i = 0; i < 3; i++) k.box(0.72 + i * 0.14, 0.09, 0.2, '#dfd3ee', { at: [0, 0.045 - i * 0.02, 0.72 + i * 0.17], round: 0.025 });
        const star = new Kit(k.fine); star.plate(starShape(0.36, 0.17), 0.15, GOLD, { bevel: 0.05, gloss: true, glow: 1.6 });
        b.moving.push({ name: 'star', at: [0, 3.2, -0.06], kit: star });
        bush(k, -1.14, 0.86, 0.7); bush(k, 1.14, 0.86, 0.7, '#6ccb74');
    },
};
/** Height of the top, for the bubble above the building and for the camera */
export const TOP: Record<string, number> = { house: 2.15, garden: 1.45, bakery: 2.4, pond: 1.2, playground: 2.05, library: 2.2, icecream: 2.55, treehouse: 2.85, windmill: 2.6, lighthouse: 3, observatory: 2.1, castle: 3.6 };
const FRONT: Record<string, number> = { treehouse: 1.0, pond: 1.12, garden: 0.98, playground: 1.02 };

export function building(id: string, stage: number, fine = 1): Building {
    const k = new Kit(fine), out: Building = { base: k, moving: [] };
    DRAW[id](k, stage >= 3, out);
    if (stage >= 2) {
        // Bunting between two poles, flower pots
        const z = FRONT[id] ?? 1.02, up = id === 'treehouse' ? 0.86 : 1.02;
        for (const x of [-1.18, 1.18]) { k.rod(0.045, 0.045, up + 0.06, WHITE, { at: [x, 0, z] }); k.ball(0.065, stage >= 3 ? GOLD : '#f0565b', { at: [x, up + 0.09, z], gloss: stage >= 3 }); k.rod(0.13, 0.16, 0.18, '#d9814a', { at: [x, 0, z + 0.02] }); for (let i = 0; i < 4; i++) k.ball(0.075, ['#ff6f91', '#ffd04a', '#ffffff', '#a98be0'][(i + (x > 0 ? 1 : 0)) % 4], { at: [x + Math.cos(i * 1.6) * 0.09, 0.23, z + 0.02 + Math.sin(i * 1.6) * 0.09] }); }
        const sag = (t: number) => up - 0.3 * (1 - (2 * t - 1) ** 2);
        k.tube([0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(t => [-1.18 + 2.36 * t, sag(t), z] as Vec), 0.012, WHITE);
        for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; k.plate([[-0.09, 0], [0.09, 0], [0, -0.17]], 0.025, stage >= 3 && i % 2 ? GOLD : FLAGS[i % 4], { at: [-1.18 + 2.36 * t, sag(t), z + 0.005], rot: [0, 0, (t - 0.5) * 34], bevel: 0.006, gloss: stage >= 3 && i % 2 === 1 }); }
    }
    return out;
}
