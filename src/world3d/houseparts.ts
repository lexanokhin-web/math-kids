import { type Object3D, Shape } from 'three';
import type { Kit, Vec } from './kit';

/** Every building stands on y = 0, looks towards +z and is about 2.2 units wide */
export interface Building {
    base: Kit;
    /** Parts that move on the live island: name, place of the joint, shapes. `r` and `turn`: goes round the joint on a circle */
    moving: { name: Motion; at: Vec; kit: Kit; r?: number; turn?: number }[];
    /** Where smoke or steam comes out */
    smoke?: Vec;
}
export type Motion = 'sails' | 'swing' | 'star' | 'beam' | 'propeller' | 'wheel' | 'cabin' | 'minute' | 'hour' | 'pendulum' | 'bob';
/** Where a moving part is at the time `t` (seconds) */
export function settle(o: Object3D, { name, at, r = 0, turn = 0 }: Building['moving'][number], t: number) {
    o.position.set(at[0], at[1], at[2]);
    switch (name) {
        case 'sails': o.rotation.z = -t * 0.7; break;
        case 'swing': o.rotation.x = Math.sin(t * 1.9) * 0.42; break;
        case 'beam': o.rotation.y = t * 0.6; break;
        case 'propeller': o.rotation.set(0, (turn * Math.PI) / 180, -t * 7, 'YXZ'); break;
        case 'wheel': o.rotation.z = t * 0.16; break;
        case 'cabin': { const a = t * 0.16 + turn * Math.PI * 2; o.position.x += Math.cos(a) * r; o.position.y += Math.sin(a) * r; o.rotation.z = Math.sin(t * 1.3 + turn * 20) * 0.07; break; }
        case 'minute': o.rotation.z = -1.05 - t * 0.24; break;
        case 'hour': o.rotation.z = 1.05 - t * 0.02; break;
        case 'pendulum': o.rotation.z = Math.sin(t * 2.1) * 0.32; break;
        case 'bob': o.position.y += Math.sin(t * 1.8) * 0.05; o.rotation.set(0, (turn * Math.PI) / 180 + Math.sin(t * 0.9) * 0.3, Math.sin(t * 1.3) * 0.08); break;
        case 'star': o.rotation.y = Math.sin(t * 0.8) * 0.5; o.scale.setScalar(1 + Math.sin(t * 2.2) * 0.05); break;
    }
}
export type Draw = Record<string, (k: Kit, gold: boolean, b: Building) => void>;

export const GOLD = '#ffc62e', WHITE = '#ffffff', GLASS = '#a8dcf7', WOOD = '#b9784a', WOOD_D = '#8a5430';
export const FLAGS = ['#f0565b', '#ffd04a', '#4d9bf5', '#4cc27a'];

export const win = (k: Kit, x: number, y: number, z: number, w = 0.3, h = 0.34, turn = 0) => k.group({ at: [x, y, z], rot: [0, turn, 0] }, () => {
    k.box(w + 0.1, h + 0.1, 0.07, WHITE, { round: 0.03 });
    k.box(w, h, 0.05, GLASS, { at: [0, 0, 0.025], round: 0.012, gloss: true, glow: 1 });
    k.box(0.03, h, 0.03, WHITE, { at: [0, 0, 0.045], round: 0.008 }); k.box(w, 0.03, 0.03, WHITE, { at: [0, 0, 0.045], round: 0.008 });
    k.box(w + 0.16, 0.05, 0.12, WHITE, { at: [0, -h / 2 - 0.06, 0.03], round: 0.02 });
});
export const roundWin = (k: Kit, x: number, y: number, z: number, r = 0.15, turn = 0) => k.group({ at: [x, y, z], rot: [0, turn, 0] }, () => {
    k.ring(r + 0.02, 0.04, WHITE); k.rod(r, r, 0.05, GLASS, { at: [0, 0, -0.02], rot: [90, 0, 0], gloss: true, glow: 1 });
    k.box(0.025, r * 2, 0.025, WHITE, { at: [0, 0, 0.03] }); k.box(r * 2, 0.025, 0.025, WHITE, { at: [0, 0, 0.03] });
});
export const arch = (w: number, h: number) => { const s = new Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0); return s; };
export const door = (k: Kit, x: number, z: number, w = 0.38, h = 0.62, color = '#8a4b1c', y = 0) => k.group({ at: [x, y, z] }, () => {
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
export const gable = (k: Kit, w: number, d: number, y: number, h: number, color: string, gold: boolean, cap = color) => {
    const half = w / 2, len = Math.hypot(half, h) + 0.08, deg = (Math.atan2(h, half) * 180) / Math.PI;
    k.both(() => k.group({ at: [half / 2 + 0.01, y + h / 2, 0], rot: [0, 0, -deg] }, () => {
        k.box(len, 0.13, d, color, { round: 0.05, gloss: gold });
        for (let i = 0; i < 4; i++) k.box(0.05, 0.035, d + 0.02, cap, { at: [-len / 2 + (len * (i + 0.75)) / 4, 0.066, 0], round: 0.015, gloss: gold });
    }));
    k.rod(0.075, 0.075, d + 0.06, cap, { at: [0, y + h + 0.05, -d / 2 - 0.03], rot: [90, 0, 0], gloss: gold });
};
export const awning = (k: Kit, w: number, y: number, z: number, a: string, b: string, out = 0.42, count = 6) => {
    const step = w / count;
    for (let i = 0; i < count; i++) k.group({ at: [-w / 2 + step * (i + 0.5), y, z], rot: [30, 0, 0] }, () => {
        k.box(step * 1.01, 0.055, out, i % 2 ? b : a, { at: [0, 0, out / 2], round: 0.015 });
        k.rod(step / 2, step / 2, 0.055, i % 2 ? b : a, { at: [0, -0.0275, out], detail: 0.8 });
    });
};
export const cone = (k: Kit, x: number, y: number, z: number, r: number, h: number, color: string, gold: boolean) => {
    k.lathe([[0.001, 0], [r * 0.92, 0], [r, 0.03], [r * 0.96, 0.07], [r * 0.42, h * 0.55], [0.03, h], [0.001, h + 0.02]], color, { at: [x, y, z], gloss: gold, detail: 1.2 });
    k.ball(0.055, GOLD, { at: [x, y + h + 0.03, z], gloss: true });
};
export const flag = (k: Kit, x: number, y: number, z: number, color: string, h = 0.42) => { k.rod(0.018, 0.014, h, '#e9e3da', { at: [x, y, z] }); k.plate([[0, 0], [0.28, -0.075], [0, -0.16]], 0.03, color, { at: [x + 0.012, y + h - 0.01, z], bevel: 0.008 }); };
export const lamp = (k: Kit, x: number, z: number) => { k.rod(0.055, 0.04, 0.06, '#5b6b8f', { at: [x, 0, z] }); k.rod(0.022, 0.018, 0.62, '#5b6b8f', { at: [x, 0.04, z] }); k.ball(0.085, '#fff0b8', { at: [x, 0.74, z], glow: 1.4, gloss: true }); k.lathe([[0.001, 0.05], [0.1, 0], [0.11, 0.02], [0.03, 0.09], [0.001, 0.1]], '#5b6b8f', { at: [x, 0.78, z] }); };
/** Stripes that run together at the top: tents and round awnings. `tilt` in degrees, `r` = distance of the upper edge from the middle */
export const tent = (k: Kit, n: number, r: number, y: number, len: number, tilt: number, colors: [string, string], shiny: [boolean, boolean] = [false, false], scallop = true) => {
    const out = r + len * Math.cos((tilt * Math.PI) / 180), wide = 2 * out * Math.tan(Math.PI / n) * 1.01;
    for (let i = 0; i < n; i++) k.group({ rot: [0, (i / n) * 360, 0] }, () => k.group({ at: [0, y, r], rot: [tilt, 0, 0] }, () => {
        k.box(wide, 0.05, len, colors[i % 2], { at: [0, 0, len / 2], round: 0.015, gloss: shiny[i % 2], warp: p => { p.x *= Math.max(0.02, (r + (out - r) * smooth01((p.z + len / 2) / len)) / out); } });
        if (scallop) k.rod(wide / 2, wide / 2, 0.05, colors[i % 2], { at: [0, -0.025, len - 0.01], detail: 0.7, gloss: shiny[i % 2] });
    }));
};
const smooth01 = (x: number) => Math.max(0, Math.min(1, x));
