import { arch, awning, bush, door, type Draw, flag, flower, GLASS, GOLD, lamp, roundWin, tent, WHITE, win } from './houseparts';
import { blend, clamp, heartShape, Kit, smooth, starShape, type Vec } from './kit';

/** Houses of the second island: each one looks like a giant toy of the friend who lives there */
const RAINBOW = ['#ff7f9f', '#ffa95c', '#ffd84d', '#63cf8d', '#5aaef5', '#a98be8'];
const RAD = Math.PI / 180;
/** Round piece of floor made of soft cloud */
const puff = (k: Kit, r = 1.12, color = '#ffffff') => {
    k.rod(r * 0.98, r * 0.94, 0.1, color, { detail: 1.5 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2; k.ball(0.17 + (i % 3) * 0.03, color, { at: [Math.cos(a) * r * 0.95, 0.03, Math.sin(a) * r * 0.95], scale: [1.2, 0.62, 1.1], detail: 0.8, paint: (p, c) => blend(c, '#d9dcf7', color, smooth(-0.12, 0.05, p.y)) }); }
};
const drum = (k: Kit, at: Vec, s: number, a: string, b: string) => k.group({ at, scale: s }, () => {
    k.rod(0.2, 0.2, 0.26, a, { detail: 1.1 }); for (const y of [0.02, 0.24]) k.ring(0.2, 0.026, b, { at: [0, y, 0], rot: [90, 0, 0] }); k.rod(0.19, 0.19, 0.02, '#fff8ea', { at: [0, 0.255, 0] });
    for (let i = 0; i < 8; i++) { const t = (i / 8) * 360; k.group({ rot: [0, t, 0] }, () => k.rod(0.01, 0.01, 0.25, WHITE, { at: [0.045, 0.02, 0.2], rot: [0, 0, i % 2 ? 22 : 22] })); }
});
const note = (k: Kit, color: string, gold: boolean) => { for (const x of [-0.14, 0.16]) { k.ball(1, color, { at: [x - 0.05, -0.02 + x * 0.12, 0], rot: [0, 0, 22], scale: [0.105, 0.078, 0.07], gloss: gold }); k.rod(0.024, 0.024, 0.4, color, { at: [x + 0.035, x * 0.12, 0], gloss: gold }); } k.box(0.35, 0.09, 0.06, color, { at: [0.045, 0.39, 0], rot: [0, 0, 7], round: 0.025, gloss: gold }); };

export const CLOUD_DRAW: Draw = {
    /** A ball of wool with two needles */
    woolhouse(k, gold, b) {
        const wool = '#ff9dbb', dark = '#f07d9f', R = 0.9, y = 0.98, needle = gold ? GOLD : '#8fcdf5';
        k.rod(1.1, 1.08, 0.07, '#fff3e2', { detail: 1.5 }); for (const [r, c] of [[1.02, '#a98be8'], [0.9, '#ffd84d']] as const) k.ring(r, 0.03, c, { at: [0, 0.07, 0], rot: [90, 0, 0], detail: 1.3 });
        for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; k.box(0.05, 0.03, 0.12, '#fff3e2', { at: [Math.sin(a) * 1.13, 0.03, Math.cos(a) * 1.13], rot: [0, a / RAD, 0], round: 0.012 }); }
        k.ball(R - 0.03, dark, { at: [0, y, 0], detail: 1.2 });
        // Strands: bundles of rings that lie in all directions
        for (const [rx, rz, from, n] of [[90, 0, -0.62, 6], [68, 52, -0.2, 5], [100, -48, -0.3, 5], [12, 24, 0.24, 4], [20, -70, 0.3, 4], [152, 40, 0.18, 4], [-78, 14, 0.42, 5]] as const) k.group({ at: [0, y, 0], rot: [rx, 0, rz] }, () => {
            for (let i = 0; i < n; i++) { const d = from + i * 0.115; k.ring(Math.sqrt(R * R - d * d), 0.052, i % 2 ? wool : '#ffb0c9', { at: [0, 0, d], detail: 0.9 }); }
        });
        // Porch with a knitted hood
        k.group({ at: [0, 0.07, 0.74] }, () => { k.plate(arch(0.66, 0.92), 0.5, '#fff6ea', { bevel: 0.05 }); k.group({ at: [0, 0, 0.02] }, () => k.tube([[-0.36, 0.05, 0.22], [-0.37, 0.55, 0.22], [-0.26, 0.86, 0.22], [0, 0.98, 0.22], [0.26, 0.86, 0.22], [0.37, 0.55, 0.22], [0.36, 0.05, 0.22]], 0.065, '#a98be8', { fur: 0.2 })); door(k, 0, 0.25, 0.36, 0.62, '#7b5bd0'); });
        // Buttons are the windows
        for (const s of [-1, 1]) k.group({ at: [s * 0.66, 1.14, 0.655], rot: [-8, s * 45, 0] }, () => { k.rod(0.2, 0.2, 0.07, '#fff3c4', { at: [0, 0, 0], rot: [90, 0, 0], detail: 1.2 }); k.ring(0.19, 0.035, '#ffd84d', { at: [0, 0, 0.07] }); for (const [a, c] of [[-0.055, -0.055], [0.055, -0.055], [-0.055, 0.055], [0.055, 0.055]]) k.ball(0.032, GLASS, { at: [a, c, 0.07], scale: [1, 1, 0.5], glow: 1.3 }); });
        for (const s of [-1, 1]) k.group({ at: [s * -0.12, 1.2, -0.12 - s * 0.06], rot: [-10, 0, s * -36] }, () => { k.rod(0.045, 0.045, 1.35, needle, { gloss: gold }); k.ball(0.115, s > 0 ? '#ff6f91' : '#ffd84d', { at: [0, 1.4, 0], gloss: true }); });
        k.group({ at: [-0.42, 1.68, -0.36], rot: [0, 0, 0] }, () => { k.rod(0.12, 0.12, 0.42, '#c9b4f7', { at: [0, -0.1, 0] }); k.ring(0.12, 0.045, WHITE, { at: [0, 0.32, 0], rot: [90, 0, 0] }); }); b.smoke = [-0.42, 2.08, -0.36];
        // A strand leads to a small ball
        k.tube([[0.5, 0.3, 0.72], [0.74, 0.12, 0.86], [0.92, 0.09, 0.7], [1.06, 0.1, 0.5]], 0.03, '#5aaef5'); k.ball(0.2, '#5aaef5', { at: [1.08, 0.2, 0.36] }); for (const r of [0, 60, 120]) k.ring(0.195, 0.02, '#8ec9fa', { at: [1.08, 0.2, 0.36], rot: [r, 40, 0], detail: 0.8 });
    },
    /** A pot of tea on its saucer */
    teahouse(k, gold, b) {
        const china = '#e6fbf3', edge = '#7fd6bb', trim = gold ? GOLD : '#ff8aa8';
        k.lathe([[0.001, 0.02], [0.62, 0.02], [1.08, 0.13], [1.14, 0.19], [1.06, 0.17], [0.62, 0.08], [0.001, 0.08]], WHITE, { detail: 1.9 }); k.ring(1.1, 0.026, trim, { at: [0, 0.18, 0], rot: [90, 0, 0], detail: 1.5, gloss: gold });
        k.ball(0.86, china, { at: [0, 0.86, 0], scale: [1, 0.9, 0.95], detail: 1.6, warp: p => { if (p.y < -0.7) p.y = -0.7; }, paint: (p, c) => { if (p.y < -0.5) c.set(edge); } });
        k.ring(0.6, 0.05, edge, { at: [0, 0.22, 0], rot: [90, 0, 0], detail: 1.3 });
        // Lid is the roof
        k.lathe([[0.001, 0], [0.62, 0], [0.65, 0.05], [0.56, 0.16], [0.3, 0.3], [0.001, 0.34]], gold ? GOLD : '#ff9fb8', { at: [0, 1.44, 0], detail: 1.7, gloss: gold }); k.ring(0.62, 0.045, WHITE, { at: [0, 1.46, 0], rot: [90, 0, 0], detail: 1.4 }); k.rod(0.07, 0.05, 0.12, WHITE, { at: [0, 1.76, 0] }); k.ball(0.15, '#f0565b', { at: [0, 1.96, 0], scale: [1, 1.1, 1], warp: p => { if (p.y < 0) { p.x *= 1 + p.y * 2.2; p.z *= 1 + p.y * 2.2; } }, paint: (p, c) => { if (Math.sin(p.x * 60) * Math.sin(p.y * 50 + p.z * 40) > 0.6) c.set('#ffe07a'); } }); for (let i = 0; i < 5; i++) k.group({ at: [0, 2.09, 0], rot: [0, i * 72, 0] }, () => k.ball(1, '#4cc27a', { at: [0.07, 0, 0], rot: [0, 0, -18], scale: [0.085, 0.02, 0.04] }));
        // Spout and handle
        k.tube([[-0.68, 0.62, 0.05], [-1.0, 0.74, 0.08], [-1.14, 1.06, 0.1], [-1.36, 1.34, 0.12]], t => 0.2 - 0.1 * t, china, { detail: 1.2 }); k.ring(0.105, 0.03, trim, { at: [-1.36, 1.34, 0.12], rot: [68, -38, 0], gloss: gold }); b.smoke = [-1.42, 1.44, 0.12];
        k.tube([[0.72, 1.24, -0.05], [1.1, 1.34, -0.1], [1.26, 1.0, -0.12], [1.12, 0.62, -0.1], [0.76, 0.5, -0.05]], 0.085, trim, { detail: 1.3, gloss: gold });
        door(k, 0, 0.76, 0.4, 0.68, '#3f9f86', 0.16); for (const a of [-42, 42]) roundWin(k, Math.sin(a * RAD) * 0.85, 0.92, Math.cos(a * RAD) * 0.81, 0.15, a);
        awning(k, 0.72, 1.12, 0.76, '#ff9fb8', WHITE, 0.26, 4);
        for (const [a, h] of [[-72, 0.62], [70, 0.64], [-24, 1.36], [26, 1.34]]) { const r = h > 1 ? 0.64 : 0.8; k.group({ at: [Math.sin(a * RAD) * r, h, Math.cos(a * RAD) * r], rot: [h > 1 ? -34 : 14, a, 0] }, () => { k.ball(1, '#f0565b', { scale: [0.07, 0.08, 0.03] }); k.ball(1, '#4cc27a', { at: [0, 0.07, 0.005], scale: [0.06, 0.022, 0.026] }); }); }
        // Cup and sugar in front
        k.group({ at: [-0.78, 0.14, 0.74] }, () => { k.rod(0.17, 0.16, 0.02, WHITE); k.lathe([[0.001, 0.02], [0.07, 0.02], [0.13, 0.1], [0.14, 0.19], [0.12, 0.19], [0.001, 0.15]], '#ffd0dc'); k.rod(0.115, 0.115, 0.01, '#d9814a', { at: [0, 0.165, 0], gloss: true }); k.ring(0.05, 0.017, '#ffd0dc', { at: [-0.17, 0.11, 0] }); });
        for (const [x, y, z] of [[0.8, 0.2, 0.7], [0.92, 0.2, 0.6], [0.86, 0.32, 0.66]]) k.box(0.12, 0.12, 0.12, WHITE, { at: [x, y, z], rot: [0, 20, 0], round: 0.02 });
    },
    /** A yellow letter box with a round roof */
    post(k, gold) {
        const wall = gold ? '#fff0c4' : '#ffd24a', roof = gold ? GOLD : '#4d8fe3', cap = gold ? '#ffe08a' : '#2f6fc4';
        k.box(1.72, 0.14, 1.4, '#dfe4f7', { at: [0, 0.07, 0], round: 0.05 });
        k.plate(arch(1.42, 1.72), 1.12, wall, { at: [0, 0.12, 0], bevel: 0.05, detail: 1.6 });
        // Barrel roof as an arch of slats
        for (let i = 0; i < 11; i++) { const a = -6 + i * 19.2; k.group({ at: [0, 1.13, 0], rot: [0, 0, a - 90] }, () => k.box(0.29, 0.1, 1.34, i % 2 ? cap : roof, { at: [0, 0.76, 0], round: 0.035, gloss: gold })); }
        // Slot, letters looking out
        k.box(0.86, 0.2, 0.06, '#2f4a8a', { at: [0, 1.32, 0.56], round: 0.04 }); k.group({ at: [0.12, 1.37, 0.6], rot: [-16, 0, 7] }, () => k.box(0.5, 0.26, 0.025, WHITE, { round: 0.01 })); k.group({ at: [-0.16, 1.35, 0.585], rot: [-10, 0, -8] }, () => k.box(0.42, 0.24, 0.025, '#ffd9e4', { round: 0.01 })); k.box(0.98, 0.1, 0.16, WHITE, { at: [0, 1.22, 0.6], round: 0.03 });
        door(k, 0, 0.56, 0.42, 0.7, '#3d78c9', 0.12); for (const x of [-0.5, 0.5]) win(k, x, 0.7, 0.56, 0.2, 0.3);
        // Big letter on the roof
        k.group({ at: [0, 2.24, 0.2], rot: [-8, 0, -5] }, () => { k.box(0.92, 0.6, 0.09, WHITE, { round: 0.035 }); k.tube([[-0.42, 0.25, 0.05], [0, -0.06, 0.06], [0.42, 0.25, 0.05]], 0.022, '#c3cdf0'); k.plate(heartShape(0.115), 0.06, '#f0565b', { at: [0, 0.0, 0.065], bevel: 0.02, gloss: gold }); });
        // Little flag and parcels
        k.group({ at: [0.78, 0.98, 0.2] }, () => { k.rod(0.026, 0.026, 0.56, WHITE); k.box(0.05, 0.2, 0.3, '#f0565b', { at: [0.02, 0.48, 0.12], round: 0.02 }); });
        for (const [x, y, z, w, c, r] of [[-1.02, 0.17, 0.42, 0.34, '#d79c64', 12], [-0.98, 0.45, 0.42, 0.24, '#ff9fbd', -14], [-0.72, 0.13, 0.74, 0.26, '#8ed6c0', 30]] as const) k.group({ at: [x, y, z], rot: [0, r, 0] }, () => { k.box(w, w * 0.94, w, c, { round: 0.03 }); k.box(w * 0.18, w * 0.98, w * 1.03, WHITE, { round: 0.01 }); k.box(w * 1.03, w * 0.98, w * 0.18, WHITE, { round: 0.01 }); });
        lamp(k, 0.98, 0.72);
    },
    /** A bathtub full of foam */
    bath(k, gold, b) {
        const metal = gold ? GOLD : '#9fb3d6', tub = '#bfeaf7';
        puff(k, 1.08, '#eaf6ff');
        for (const s of [-1, 1]) for (const z of [-0.36, 0.42]) { k.ball(0.15, metal, { at: [s * 0.62, 0.16, z], scale: [1.1, 0.9, 1.2], gloss: gold }); k.ball(0.09, metal, { at: [s * 0.7, 0.1, z + 0.1], gloss: gold }); }
        k.lathe([[0.001, 0.2], [0.55, 0.2], [0.74, 0.34], [0.84, 0.68], [0.9, 1.12], [0.96, 1.18], [0.92, 1.24], [0.82, 1.2], [0.78, 1.08], [0.001, 1.06]], tub, { detail: 1.9, scale: [1.14, 1, 0.78], paint: (p, c) => { if (p.y > 1.1) c.set('#ffffff'); else blend(c, '#8fd3ee', tub, smooth(0.2, 0.6, p.y)); } });
        k.ring(0.93, 0.05, gold ? GOLD : WHITE, { at: [0, 1.2, 0], rot: [90, 0, 0], scale: [1.14, 0.78, 1], detail: 1.5, gloss: gold });
        door(k, 0, 0.63, 0.38, 0.62, '#4d8fe3', 0.24); for (const a of [-1, 1]) roundWin(k, a * 0.6, 0.76, 0.545, 0.14, a * 27);
        // Foam and soap bubbles
        for (const [x, z, r] of [[0, 0.1, 0.36], [-0.5, 0.12, 0.3], [0.48, 0.16, 0.3], [-0.24, -0.26, 0.32], [0.3, -0.24, 0.34], [-0.78, -0.06, 0.22], [0.78, -0.04, 0.22], [-0.24, 0.42, 0.2], [0.3, 0.44, 0.19], [0.04, -0.08, 0.42]]) k.ball(r, WHITE, { at: [x, 1.2 + r * 0.3, z], detail: 0.9, paint: (p, c) => blend(c, '#d5e6fb', '#ffffff', smooth(-0.1, 0.12, p.y)) });
        for (const [x, y, z, r, c] of [[-0.66, 1.62, 0.2, 0.1, '#ffd0ea'], [0.64, 1.7, 0.1, 0.12, '#c8f0ff'], [-0.98, 1.44, 0.24, 0.07, '#e2d2ff'], [0.98, 1.42, 0.34, 0.08, '#ffe9b8'], [-0.42, 1.86, 0, 0.065, '#c8f0ff']] as const) k.ball(r, c, { at: [x, y, z], gloss: true });
        // Shower
        k.tube([[0.1, 0.5, -0.66], [0.1, 1.5, -0.74], [0.1, 2.2, -0.68], [0.1, 2.44, -0.4], [0.1, 2.34, -0.1]], 0.05, metal, { gloss: gold, detail: 1.2 }); k.rod(0.24, 0.07, 0.15, metal, { at: [0.1, 2.16, -0.07], gloss: gold, detail: 1.1 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 3) * 0.06; k.ball(1, '#7cc8f7', { at: [0.1 + Math.cos(a) * r, 2.02 - ((i * 5) % 7) * 0.055, -0.07 + Math.sin(a) * r], scale: [0.018, 0.045, 0.018], gloss: true }); }
        for (const [s, c] of [[-1, '#f0565b'], [1, '#4d9bf5']] as const) k.ball(0.07, c, { at: [0.1 + s * 0.14, 1.72, -0.72], gloss: true });
        const duck = new Kit(k.fine);
        duck.ball(1, '#ffd23f', { at: [0, 0.1, 0], scale: [0.26, 0.17, 0.2], warp: p => { if (p.x < -0.4) p.y += (-0.4 - p.x) * 1.1; } }); duck.ball(0.15, '#ffd23f', { at: [0.13, 0.32, 0] }); duck.ball(1, '#ff8a2e', { at: [0.28, 0.3, 0], scale: [0.08, 0.03, 0.06] }); for (const s of [-1, 1]) { duck.ball(0.024, '#2a1a16', { at: [0.22, 0.37, s * 0.08] }); duck.ball(1, '#f3b92b', { at: [-0.04, 0.13, s * 0.17], scale: [0.13, 0.08, 0.05] }); }
        b.moving.push({ name: 'bob', at: [0.02, 1.52, 0.24], kit: duck, turn: -34 });
        // Towels
        k.group({ at: [-1.08, 0.06, 0.52], rot: [0, 24, 0] }, () => { for (const [y, c] of [[0.08, '#ff9fbd'], [0.2, '#ffe07a'], [0.32, '#a9e5d2']] as const) k.box(0.36, 0.11, 0.28, c, { at: [0, y, 0], round: 0.05 }); });
    },
    /** A round stage with keys, drum and a flying note */
    music(k, gold, b) {
        const roof = gold ? GOLD : '#a98be8', side = gold ? '#ffe08a' : '#8462d6';
        k.rod(1.12, 1.1, 0.16, '#fff6ea', { detail: 1.7 }); k.rod(0.98, 0.98, 0.16, '#ffe3ec', { at: [0, 0.14, 0], detail: 1.7 });
        // The rim is a keyboard
        for (let i = 0; i < 34; i++) { const a = -125 + i * (250 / 33); k.group({ rot: [0, a, 0] }, () => { k.box(0.142, 0.13, 0.05, WHITE, { at: [0, 0.085, 1.105], round: 0.015 }); if (i % 7 !== 2 && i % 7 !== 6) k.group({ rot: [0, 250 / 66, 0] }, () => k.box(0.075, 0.08, 0.05, '#3a3357', { at: [0, 0.115, 1.125], round: 0.012 })); }); }
        for (let i = 0; i < 6; i++) { const a = 30 + i * 60; k.group({ rot: [0, a, 0] }, () => { k.rod(0.07, 0.06, 1.12, WHITE, { at: [0, 0.3, 0.82] }); k.ball(0.1, RAINBOW[i], { at: [0, 0.34, 0.82], scale: [1, 0.6, 1] }); k.ball(0.1, RAINBOW[i], { at: [0, 1.38, 0.82], scale: [1, 0.6, 1] }); }); }
        k.ring(0.84, 0.075, WHITE, { at: [0, 1.46, 0], rot: [90, 0, 0], detail: 1.5 });
        // Onion roof in slices
        k.lathe([[0.001, 0], [0.92, 0], [0.98, 0.05], [0.94, 0.2], [0.76, 0.42], [0.46, 0.62], [0.2, 0.78], [0.08, 0.98], [0.001, 1.06]], roof, { at: [0, 1.48, 0], detail: 2.2, gloss: gold, paint: (p, c) => { if (Math.cos(Math.atan2(p.x, p.z) * 8) > 0.1) c.set(side); } });
        for (let i = 0; i < 8; i++) k.group({ rot: [0, i * 45, 0] }, () => k.tube([[0, 1.55, 0.97], [0, 1.92, 0.76], [0, 2.14, 0.42], [0, 2.4, 0.1]], 0.02, gold ? '#fff0b8' : '#d9c8ff'));
        k.ball(0.075, GOLD, { at: [0, 2.56, 0], gloss: true });
        const n = new Kit(k.fine); note(n, gold ? GOLD : '#ff6f91', gold); b.moving.push({ name: 'bob', at: [0, 2.86, 0], kit: n });
        // Band: drum, trumpet, cymbal
        drum(k, [0.02, 0.3, -0.05], 1.55, '#f0565b', '#ffd84d'); drum(k, [0.42, 0.3, 0.22], 0.9, '#5aaef5', WHITE);
        k.group({ at: [-0.42, 0.3, 0.26], rot: [0, 20, 0] }, () => { k.rod(0.02, 0.02, 0.4, '#8a8fb0'); k.rod(0.13, 0.13, 0.02, WHITE); k.group({ at: [-0.02, 0.44, 0.02], rot: [0, -40, 12] }, () => { k.rod(0.022, 0.03, 0.3, GOLD, { at: [-0.2, 0, 0], rot: [0, 0, -90], gloss: true }); k.lathe([[0.03, 0], [0.045, 0.1], [0.12, 0.17], [0.1, 0.17], [0.001, 0.12]], GOLD, { at: [0.1, 0, 0], rot: [0, 0, -90], gloss: true }); k.ring(0.06, 0.018, GOLD, { at: [-0.03, -0.05, 0], gloss: true }); }); });
        for (let i = 0; i < 2; i++) k.box(0.6 + i * 0.16, 0.09, 0.18, i ? '#ffe3ec' : WHITE, { at: [0, 0.18 - i * 0.12, 1.1 + i * 0.13], round: 0.03 });
    },
    /** A hangar with the red plane on top */
    flight(k, gold, b) {
        const a = gold ? GOLD : '#5aaef5', red = '#f0565b', y = 1.98;
        k.box(1.94, 0.1, 1.5, '#dfe4f7', { at: [0, 0.05, 0], round: 0.04 });
        for (let i = 0; i < 5; i++) k.plate(arch(1.66 - (i % 2) * 0.03, 1.42 - (i % 2) * 0.015), 0.255, i % 2 ? WHITE : a, { at: [0, 0.08, -0.5 + i * 0.25], bevel: 0.03, detail: 1.6, gloss: gold && !(i % 2) });
        k.plate(arch(1.3, 1.18), 0.06, '#fff6ea', { at: [0, 0.08, 0.63], bevel: 0.02, detail: 1.4 }); k.plate(arch(1.06, 0.98), 0.05, '#3b5aa0', { at: [0, 0.08, 0.66], bevel: 0.01, detail: 1.4 });
        // Half open gates with stars
        for (const s of [-1, 1]) k.group({ at: [s * 0.62, 0.08, 0.7], rot: [0, s * 34, 0] }, () => { k.box(0.46, 0.84, 0.06, '#ffd84d', { at: [s * -0.0, 0.42, 0], round: 0.03 }); k.plate(starShape(0.12, 0.055), 0.03, WHITE, { at: [0, 0.48, 0.04], bevel: 0.008 }); });
        k.box(0.36, 0.3, 0.3, '#d79c64', { at: [0, 0.24, 0.64], round: 0.03 }); k.box(0.24, 0.22, 0.2, '#ff9fbd', { at: [0.04, 0.5, 0.62], rot: [0, 14, 0], round: 0.03 });
        for (const s of [-1, 1]) roundWin(k, s * 0.845, 0.58, 0, 0.14, s * 90);
        // Plane that takes off from the roof
        k.tube([[0, 1.46, 0], [0, 1.74, 0]], 0.07, WHITE);
        k.group({ at: [0, y, 0.02], rot: [-10, 24, 5] }, () => {
            k.ball(1, red, { scale: [0.24, 0.25, 0.62], detail: 1.4, warp: p => { if (p.z < 0) { const s = 1 + 0.5 * p.z; p.x *= s; p.y = p.y * s - 0.16 * p.z; } } });
            k.rod(0.2, 0.17, 0.14, WHITE, { at: [0, 0, 0.5], rot: [90, 0, 0], detail: 1.1 });
            k.box(1.62, 0.07, 0.36, red, { at: [0, -0.05, 0.12], round: 0.033 }); k.box(1.62, 0.06, 0.34, red, { at: [0, 0.38, 0.14], round: 0.028 }); for (const s of [-1, 1]) { k.box(0.24, 0.075, 0.37, WHITE, { at: [s * 0.55, -0.05, 0.12], round: 0.033 }); k.box(0.24, 0.065, 0.35, WHITE, { at: [s * 0.55, 0.38, 0.14], round: 0.028 }); for (const z of [0.02, 0.24]) k.rod(0.018, 0.018, 0.42, WHITE, { at: [s * 0.66, -0.03, z] }); k.rod(0.018, 0.018, 0.24, WHITE, { at: [s * 0.14, 0.16, 0.14] }); }
            k.ball(0.1, '#bfe6fb', { at: [0, 0.23, -0.06], gloss: true, scale: [1, 0.9, 1.2] });
            k.box(0.6, 0.05, 0.2, red, { at: [0, 0.12, -0.56], round: 0.022 }); k.box(0.05, 0.28, 0.22, WHITE, { at: [0, 0.26, -0.57], round: 0.022 });
            for (const s of [-1, 1]) k.ball(0.085, '#4a5170', { at: [s * 0.17, -0.27, 0.22], scale: [0.5, 1, 1] });
        });
        const prop = new Kit(k.fine); prop.ball(0.075, '#ffd84d', { at: [0, 0, 0.03], gloss: true }); for (const r of [0, 180]) prop.group({ rot: [0, 0, r] }, () => prop.ball(1, '#fff3c4', { at: [0, 0.19, 0], scale: [0.05, 0.19, 0.018] }));
        b.moving.push({ name: 'propeller', at: [0.24, y + 0.1, 0.59], kit: prop, turn: 24 });
        // Wind sock
        k.rod(0.028, 0.022, 1.5, WHITE, { at: [-1.02, 0, 0.5] }); k.ball(0.045, GOLD, { at: [-1.02, 1.54, 0.5] }); k.group({ at: [-1.02, 1.42, 0.5], rot: [0, 50, 98], scale: 0.8 }, () => { for (let i = 0; i < 4; i++) k.rod(0.105 - i * 0.017, 0.088 - i * 0.017, 0.13, i % 2 ? WHITE : '#ff8a4d', { at: [0, 0.03 + i * 0.13, 0] }); });
    },
    /** A pot of paint that runs over */
    atelier(k, gold) {
        const tin = '#eef1fb', metal = gold ? GOLD : '#c3cbe2', paint = gold ? GOLD : '#5aaef5';
        k.rod(1.06, 1.04, 0.08, '#fff6ea', { detail: 1.6 }); for (const [x, z, r, c] of [[-0.84, 0.6, 0.26, 0], [0.9, 0.42, 0.22, 3], [0.62, 0.84, 0.14, 2], [-0.98, 0.16, 0.13, 4]] as const) k.ball(r, RAINBOW[c], { at: [x, 0.08, z], scale: [1.1, 0.12, 0.85], gloss: true });
        k.rod(0.8, 0.86, 1.36, tin, { at: [0, 0.06, 0], detail: 1.9 }); for (const y of [0.1, 0.72]) k.ring(0.81 + y * 0.045, 0.028, metal, { at: [0, y, 0], rot: [90, 0, 0], detail: 1.5, gloss: gold });
        k.ring(0.87, 0.065, metal, { at: [0, 1.42, 0], rot: [90, 0, 0], detail: 1.6, gloss: gold }); k.rod(0.82, 0.82, 0.05, paint, { at: [0, 1.38, 0], detail: 1.6, gloss: true });
        for (let i = 0; i < 4; i++) k.ring(0.16 + i * 0.17, 0.02, i % 2 ? WHITE : gold ? '#fff0b8' : '#8ec9fa', { at: [0.1, 1.435, 0.05], rot: [90, 0, i * 60], arc: 210 });
        // Drips in all colours
        for (let i = 0; i < 18; i++) { const a = i * 20 - 6, front = Math.abs(((a + 180) % 360) - 180) < 24, l = front ? 0.18 + (i % 2) * 0.06 : [0.62, 0.36, 0.8, 0.5, 0.3, 0.7][i % 6], c = RAINBOW[i % 6]; k.group({ rot: [0, a, 0] }, () => { k.box(0.285, 0.1, 0.09, c, { at: [0, 1.43, 0.9], round: 0.045 }); k.tube([[0, 1.42, 0.915], [0, 1.42 - l * 0.5, 0.905], [0, 1.42 - l, 0.885]], 0.085, c, { detail: 0.8 }); k.ball(0.105, c, { at: [0, 1.42 - l, 0.885], gloss: true }); }); }
        // Handle, brush
        k.tube([[-0.9, 1.2, 0], [-1.0, 1.62, -0.2], [-0.62, 2.04, -0.42], [0, 2.2, -0.5], [0.62, 2.04, -0.42], [1.0, 1.62, -0.2], [0.9, 1.2, 0]], 0.032, metal, { gloss: gold, detail: 1.2 });
        k.group({ at: [0.22, 1.36, -0.06], rot: [-6, 0, -22] }, () => { k.rod(0.2, 0.17, 0.3, '#ff7f9f', { scale: [1, 1, 0.6] }); k.rod(0.17, 0.12, 0.22, metal, { at: [0, 0.28, 0], scale: [1, 1, 0.6], gloss: gold }); k.rod(0.1, 0.055, 0.9, '#d98f4e', { at: [0, 0.48, 0], scale: [1, 1, 0.7] }); k.ball(0.075, '#f0565b', { at: [0, 1.4, 0] }); });
        door(k, 0, 0.8, 0.4, 0.68, '#e2583f', 0.08); for (const a of [-46, 46]) win(k, Math.sin(a * RAD) * 0.83, 0.6, Math.cos(a * RAD) * 0.83, 0.22, 0.28, a);
        // Palette and pencils
        k.group({ at: [-0.86, 0.36, 0.74], rot: [-14, 24, 8] }, () => { k.ball(1, '#e0aa6c', { scale: [0.31, 0.25, 0.035], detail: 1.3 }); for (const [x, y, c] of [[-0.17, 0.05, 0], [-0.06, 0.14, 1], [0.08, 0.14, 2], [0.18, 0.05, 3], [0.14, -0.08, 4]] as const) k.ball(0.05, RAINBOW[c], { at: [x, y, 0.035], scale: [1, 1, 0.5], gloss: true }); k.ball(0.045, '#6b4630', { at: [-0.1, -0.1, 0.03], scale: [1, 1, 0.3] }); });
        k.group({ at: [1.02, 0.06, 0.62] }, () => { k.rod(0.13, 0.15, 0.26, '#8ed6c0'); for (const [x, r, c] of [[-0.06, 12, '#f0565b'], [0.02, -4, '#ffd84d'], [0.08, -16, '#5aaef5']] as const) k.group({ at: [x, 0.12, 0], rot: [0, 0, r] }, () => { k.rod(0.032, 0.032, 0.36, c); k.rod(0.032, 0.003, 0.09, '#ffe3bf', { at: [0, 0.36, 0] }); }); });
    },
    /** A glass dome full of green */
    greenhouse(k, gold) {
        const rib = gold ? GOLD : WHITE, R = 0.96;
        k.rod(1.08, 1.06, 0.12, '#f2d7c2', { detail: 1.7 }); k.rod(0.99, 0.99, 0.26, '#e59a7c', { at: [0, 0.1, 0], detail: 1.7 }); for (let i = 0; i < 22; i++) { const a = (i / 22) * 360; k.group({ rot: [0, a, 0] }, () => k.box(0.24, 0.07, 0.04, i % 2 ? '#f0b093' : '#d98a6b', { at: [0, 0.17 + (i % 2) * 0.09, 0.985], round: 0.015 })); }
        // Glass: the plants inside are painted on
        k.ball(R, '#c8f2ea', { at: [0, 0.36, 0], scale: [1, 1.16, 1], detail: 2.3, gloss: true, glow: 0.55, warp: p => { if (p.y < 0) p.y *= 0.02; }, paint: (p, c) => { const a = Math.atan2(p.x, p.z), h = p.y / R, leaf = 0.34 + 0.2 * Math.sin(a * 5) + 0.12 * Math.sin(a * 11 + 1), leaf2 = 0.24 + 0.13 * Math.sin(a * 8 + 2); blend(c, '#7fd39a', '#cdf3f0', smooth(leaf - 0.05, leaf + 0.07, h)); if (h < leaf2) blend(c, '#4fb874', '#7fd39a', smooth(leaf2 - 0.08, leaf2, h)); } });
        for (let i = 0; i < 5; i++) k.group({ at: [0, 0.36, 0], rot: [0, i * 36 + 18, 0], scale: [1, 1.16, 1] }, () => k.ring(R + 0.012, 0.03, rib, { arc: 180, detail: 1.4, gloss: gold }));
        for (const h of [0.02, 0.5, 0.82]) k.ring(Math.sqrt(1 - h * h) * R + 0.012, 0.03, rib, { at: [0, 0.36 + h * R * 1.16, 0], rot: [90, 0, 0], detail: 1.5, gloss: gold });
        k.rod(0.12, 0.09, 0.12, rib, { at: [0, 1.45, 0], gloss: gold }); k.ball(0.09, '#ff8fb0', { at: [0, 1.64, 0] }); for (const s of [-1, 1]) k.group({ at: [0, 1.56, 0], rot: [0, 0, s * -52] }, () => k.ball(1, '#4cc27a', { at: [0, 0.14, 0], scale: [0.06, 0.15, 0.03] }));
        // Porch
        k.group({ at: [0, 0.1, 0.84] }, () => { k.plate(arch(0.64, 0.92), 0.36, rib, { bevel: 0.03, gloss: gold }); k.plate(arch(0.5, 0.8), 0.38, '#8ed9b4', { bevel: 0.01 }); door(k, 0, 0.18, 0.36, 0.64, '#3f9f6a'); k.plate(heartShape(0.07), 0.04, WHITE, { at: [0, 0.44, 0.24], bevel: 0.01 }); });
        // Cactus, flowers, can
        k.group({ at: [0.86, 0.08, 0.68] }, () => { k.rod(0.13, 0.17, 0.2, '#e59a7c'); k.ball(1, '#4cb56f', { at: [0, 0.4, 0], scale: [0.12, 0.26, 0.12] }); for (const s of [-1, 1]) k.tube([[0, 0.34, 0], [s * 0.18, 0.36, 0], [s * 0.2, 0.52, 0]], 0.052, '#4cb56f'); k.ball(0.06, '#ff6f91', { at: [0, 0.67, 0] }); });
        for (const [x, z, c, h] of [[-0.72, 0.78, '#ff8fb0', 0.34], [-0.9, 0.62, '#ffd84d', 0.42], [-0.84, 0.86, '#a98be8', 0.26]] as const) flower(k, x, z, c, h, 0.08, 1.3);
        bush(k, -1.0, 0.24, 0.8, '#63c98a'); bush(k, 1.04, 0.22, 0.7, '#79d79c');
    },
    /** A striped tent */
    circus(k, gold) {
        const a = '#f0565b', c = gold ? GOLD : '#fff8ea', n = 14;
        k.rod(1.1, 1.08, 0.08, '#ffe8b8', { detail: 1.6 });
        for (let i = 0; i < n; i++) { const t = (i / n) * 360; if (i === 0) continue; k.group({ rot: [0, t, 0] }, () => k.box(0.405, 0.86, 0.06, i % 2 ? c : a, { at: [0, 0.5, 0.86], round: 0.02, gloss: gold && i % 2 === 1 })); }
        // Entrance with curtains
        k.box(0.5, 0.86, 0.04, '#6b3a5c', { at: [0, 0.5, 0.8], round: 0.01 }); for (const s of [-1, 1]) k.tube([[s * 0.05, 0.9, 0.9], [s * 0.13, 0.62, 0.92], [s * 0.24, 0.36, 0.92], [s * 0.25, 0.08, 0.92]], t => 0.09 - 0.03 * Math.sin(Math.PI * clamp(t)), '#ffd84d', { detail: 1.1 });
        tent(k, n, 0.12, 1.72, 1.15, 38, [a, c], [false, gold]);
        k.ring(0.86, 0.035, '#ffd84d', { at: [0, 0.96, 0], rot: [90, 0, 0], detail: 1.4 });
        tent(k, 10, 0.02, 2.14, 0.4, 50, [c, a], [gold, false]); k.rod(0.2, 0.2, 0.2, '#fff8ea', { at: [0, 1.7, 0] });
        flag(k, 0, 2.1, 0, '#5aaef5', 0.6);
        for (const s of [-1, 1]) { k.rod(0.035, 0.03, 1.4, WHITE, { at: [s * 0.98, 0, 0.5] }); k.ball(0.065, GOLD, { at: [s * 0.98, 1.44, 0.5], gloss: true }); flag(k, s * 0.98, 1.42, 0.5, s > 0 ? '#63cf8d' : '#a98be8', 0.3); }
        // Sign with a star
        k.group({ at: [0, 1.12, 1.08], rot: [-6, 0, 0] }, () => { k.box(0.62, 0.28, 0.06, '#5b3fae', { round: 0.08 }); k.plate(starShape(0.115, 0.052), 0.05, GOLD, { at: [0, 0, 0.04], bevel: 0.012, gloss: true }); for (const s of [-1, 1]) k.ball(0.03, '#fff3b0', { at: [s * 0.22, 0, 0.04], glow: 1.5 }); });
        // Ball and podium
        k.group({ at: [0.78, 0.06, 0.82] }, () => { k.rod(0.24, 0.19, 0.18, '#5aaef5', { detail: 1.1 }); k.rod(0.2, 0.2, 0.03, WHITE, { at: [0, 0.18, 0] }); k.ball(0.17, '#ffd84d', { at: [0, 0.38, 0], detail: 1.3, paint: (p, x) => { if (Math.sin(Math.atan2(p.x, p.z) * 4) > 0) x.set('#ff6f91'); } }); });
        for (const [x, y, z] of [[-0.78, 0.13, 0.84], [-0.62, 0.11, 0.94]]) k.ball(0.09, x < -0.7 ? '#63cf8d' : '#ff9a3d', { at: [x, y, z] });
    },
    /** A tall clock; hands and pendulum move */
    clocktower(k, gold, b) {
        const wall = '#fff1da', stone = '#d9d3ef', roof = gold ? GOLD : '#4f7fd6', cap = gold ? '#ffe08a' : '#3a63b8';
        puff(k, 1.0, '#f4f0ff');
        k.box(1.24, 0.34, 1.12, stone, { at: [0, 0.24, 0], round: 0.06 }); k.box(0.98, 1.66, 0.9, wall, { at: [0, 1.14, 0], round: 0.05 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(0.17, 0.14, 0.1, stone, { at: [s * 0.45, 0.52 + i * 0.27, 0.43], round: 0.03 });
        k.box(1.18, 0.1, 1.08, WHITE, { at: [0, 1.96, 0], round: 0.04 }); k.box(1.06, 0.82, 0.96, wall, { at: [0, 2.4, 0], round: 0.05 }); k.box(1.24, 0.1, 1.14, WHITE, { at: [0, 2.84, 0], round: 0.04 });
        // Pointed roof
        k.box(1.42, 1.14, 1.3, roof, { at: [0, 3.44, 0], round: 0.06, gloss: gold, warp: p => { const s = 1 - 0.96 * clamp((p.y + 0.57) / 1.14) ** 0.86; p.x *= s; p.z *= s; } }); k.ball(0.075, GOLD, { at: [0, 4.04, 0], gloss: true }); for (const [w, h] of [[1.26, 3.0], [0.92, 3.28], [0.6, 3.56]]) k.box(w, 0.035, w * 0.915, cap, { at: [0, h, 0], round: 0.015, gloss: gold });
        // Clock faces
        const face = (x: number, z: number, t: number) => k.group({ at: [x, 2.4, z], rot: [0, t, 0] }, () => { k.rod(0.36, 0.36, 0.06, WHITE, { at: [0, 0, 0], rot: [90, 0, 0], detail: 1.4, glow: 0.5 }); k.ring(0.365, 0.05, gold ? GOLD : '#ff8a4d', { at: [0, 0, 0.05], detail: 1.3, gloss: gold }); for (let i = 0; i < 12; i++) k.group({ rot: [0, 0, i * 30] }, () => k.box(i % 3 ? 0.02 : 0.034, i % 3 ? 0.045 : 0.075, 0.02, '#4a4470', { at: [0, 0.27, 0.065], round: 0.006 })); });
        face(0, 0.48, 0); face(0.53, 0, 90); face(-0.53, 0, -90);
        const minute = new Kit(k.fine), hour = new Kit(k.fine);
        minute.box(0.035, 0.27, 0.02, '#4a4470', { at: [0, 0.11, 0], round: 0.012 }); minute.ball(0.04, '#ff6f91', { at: [0, 0, 0.01], scale: [1, 1, 0.6] }); hour.box(0.05, 0.17, 0.02, '#4a4470', { at: [0, 0.07, 0], round: 0.014 });
        b.moving.push({ name: 'hour', at: [0, 2.4, 0.555], kit: hour }, { name: 'minute', at: [0, 2.4, 0.575], kit: minute });
        // Pendulum behind an open arch
        k.plate(arch(0.5, 0.78), 0.05, WHITE, { at: [0, 1.06, 0.45], bevel: 0.015 }); k.plate(arch(0.38, 0.68), 0.05, '#5b6fb5', { at: [0, 1.1, 0.465], bevel: 0.008 });
        const swing = new Kit(k.fine); swing.rod(0.014, 0.014, 0.42, GOLD, { at: [0, -0.42, 0] }); swing.rod(0.095, 0.095, 0.03, GOLD, { at: [0, -0.46, -0.015], rot: [90, 0, 0], gloss: true });
        b.moving.push({ name: 'pendulum', at: [0, 1.72, 0.525], kit: swing });
        door(k, 0, 0.56, 0.36, 0.56, '#7b5bd0', 0.1); for (const s of [-1, 1]) win(k, s * 0.5, 1.24, 0, 0.24, 0.34, s * 90);
        // Alarm bells on the roof edge
        k.both(() => { k.ball(0.15, gold ? GOLD : '#ffc93d', { at: [0.42, 3.0, 0.42], gloss: true, warp: p => { if (p.y < 0) p.y *= 0.15; } }); k.ball(0.035, '#4a4470', { at: [0.42, 3.17, 0.42] }); });
        bush(k, -0.86, 0.6, 0.7, '#8fd8b4'); bush(k, 0.88, 0.56, 0.62, '#a4e2c4'); lamp(k, 0.98, 0.9);
    },
    /** A big wheel with eight cabins */
    wheel(k, gold, b) {
        const bar = gold ? GOLD : '#a98be8', y = 1.66, R = 1.12;
        puff(k, 1.1, '#fff2f8');
        for (const z of [-0.3, 0.3]) { for (const s of [-1, 1]) k.tube([[s * 0.78, 0.05, z * 1.5], [0, y, z]], 0.06, WHITE); k.box(0.86, 0.06, 0.06, WHITE, { at: [0, 0.74, z * 1.27], round: 0.02 }); }
        k.rod(0.075, 0.075, 0.82, bar, { at: [0, y, -0.41], rot: [90, 0, 0], gloss: gold });
        const wheel = new Kit(k.fine);
        for (const z of [-0.17, 0.17]) { wheel.ring(R, 0.045, bar, { at: [0, 0, z], detail: 1.7, gloss: gold }); wheel.ring(R * 0.55, 0.026, WHITE, { at: [0, 0, z], detail: 1.3 }); for (let i = 0; i < 8; i++) wheel.group({ rot: [0, 0, i * 45] }, () => wheel.rod(0.02, 0.02, R, WHITE, { at: [0, 0, z] })); }
        for (let i = 0; i < 16; i++) wheel.group({ rot: [0, 0, i * 22.5] }, () => { wheel.ball(0.04, i % 2 ? '#fff3b0' : '#ffd0e0', { at: [0, R, 0.225], glow: 1.5 }); if (!(i % 2)) wheel.rod(0.022, 0.022, 0.36, WHITE, { at: [0, R, -0.18], rot: [90, 0, 0] }); });
        wheel.plate(starShape(0.26, 0.12), 0.08, gold ? GOLD : '#ffd84d', { at: [0, 0, 0.42], bevel: 0.025, gloss: true });
        b.moving.push({ name: 'wheel', at: [0, y, 0], kit: wheel });
        for (let i = 0; i < 8; i++) { const c = new Kit(k.fine), color = [...RAINBOW, '#ff9fd0', '#7fdcd2'][i]; c.rod(0.014, 0.014, 0.12, WHITE, { at: [0, -0.12, 0] }); c.lathe([[0.001, -0.42], [0.1, -0.42], [0.17, -0.36], [0.19, -0.26], [0.17, -0.26], [0.001, -0.3]], color, { detail: 1 }); c.lathe([[0.001, -0.16], [0.19, -0.16], [0.17, -0.12], [0.001, -0.06]], color); for (const s of [-1, 1]) c.rod(0.012, 0.012, 0.14, WHITE, { at: [s * 0.15, -0.28, 0] }); if (i % 2) c.ball(0.07, ['#ffd9ae', '#fff', '#c9a07a', '#d8dff0'][(i - 1) / 2], { at: [0, -0.23, 0] }); b.moving.push({ name: 'cabin', at: [0, y, 0], kit: c, r: R, turn: i / 8 }); }
        // Ticket booth and steps
        k.group({ at: [-0.74, 0.06, 0.62], rot: [0, 14, 0] }, () => { k.box(0.5, 0.62, 0.42, '#fff1da', { at: [0, 0.31, 0], round: 0.04 }); k.box(0.36, 0.26, 0.05, '#5b6fb5', { at: [0, 0.4, 0.2], round: 0.02, glow: 0.8 }); k.box(0.42, 0.05, 0.12, WHITE, { at: [0, 0.26, 0.24], round: 0.02 }); });
        k.group({ at: [-0.74, 0.7, 0.62], rot: [0, 14, 0] }, () => tent(k, 8, 0.02, 0.24, 0.42, 34, [gold ? GOLD : '#ff7f9f', WHITE], [gold, false]));
        k.box(0.8, 0.08, 0.5, '#ffe3ec', { at: [0.1, 0.12, 0.5], round: 0.03 }); k.box(0.64, 0.08, 0.36, WHITE, { at: [0.1, 0.19, 0.42], round: 0.03 });
        k.group({ at: [0.9, 0.05, 0.64] }, () => { k.rod(0.018, 0.018, 0.72, WHITE); for (const [x, h, c] of [[0, 0.86, '#ff7f9f'], [-0.15, 0.74, '#5aaef5'], [0.15, 0.76, '#ffd84d']] as const) { k.ball(0.125, c, { at: [x, h, 0], scale: [1, 1.15, 1], gloss: true }); k.tube([[x, h - 0.14, 0], [x * 0.4, 0.45, 0], [0, 0.3, 0]], 0.007, WHITE); } });
    },
    /** Every floor in another colour, the roof is a golden horn */
    palace(k, gold, b) {
        const horn = (x: number, y: number, z: number, r: number, h: number, c: string, line: string) => { k.lathe([[0.001, 0], [r * 1.12, 0], [r * 1.16, 0.05], [r, 0.09], [0.035, h], [0.001, h + 0.02]], c, { at: [x, y, z], detail: 1.4, gloss: gold }); for (let i = 0; i < 5; i++) { const t = (i + 0.6) / 5.6; k.ring(r * (1 - t) * 0.98 + 0.035, 0.022, line, { at: [x, y + 0.09 + t * (h - 0.09), z], rot: [82, 8, 0], detail: 0.9, gloss: gold }); } };
        puff(k, 1.22, WHITE);
        const tiers: [number, number, string][] = [[0.62, 0.1, '#ffc3d5'], [0.62, 0.62, '#ffdcb0'], [0.56, 1.14, '#fff2b8'], [0.5, 1.62, '#c9f0d2']];
        for (const [r, y, c] of tiers) { k.rod(r, r, 0.54, c, { at: [0, y, -0.1], detail: 1.7 }); k.ring(r + 0.01, 0.045, WHITE, { at: [0, y + 0.53, -0.1], rot: [90, 0, 0], detail: 1.4 }); }
        horn(0, 2.14, -0.1, 0.52, 1.2, gold ? GOLD : '#ffd98a', gold ? '#fff0b8' : '#f7b84a');
        for (const s of [-1, 1]) {
            for (const [y, c, r] of [[0.08, s > 0 ? '#bfe3ff' : '#dccdff', 0.36], [0.6, s > 0 ? '#dccdff' : '#bfe3ff', 0.33]] as const) { k.rod(r, r, 0.54, c, { at: [s * 0.86, y, 0.2], detail: 1.4 }); k.ring(r + 0.005, 0.038, WHITE, { at: [s * 0.86, y + 0.53, 0.2], rot: [90, 0, 0], detail: 1.2 }); }
            horn(s * 0.86, 1.13, 0.2, 0.36, 0.86, gold ? GOLD : s > 0 ? '#ff9fc0' : '#a98be8', gold ? '#fff0b8' : WHITE); flag(k, s * 0.86, 1.96, 0.2, s > 0 ? '#5aaef5' : '#ff7f9f', 0.3);
            roundWin(k, s * 0.86, 0.88, 0.535, 0.1); win(k, s * 0.86, 0.38, 0.56, 0.15, 0.22);
            for (const x of [0.28]) win(k, s * x, 1.36, 0.38, 0.13, 0.22, s * 28);
        }
        // Rainbow over the gate
        RAINBOW.forEach((c, i) => k.ring(0.66 - i * 0.062, 0.036, c, { at: [0, 0.16, 0.58], arc: 180, detail: 1.4 })); for (const s of [-1, 1]) for (const [dx, y, r] of [[0, 0.17, 0.16], [s * 0.15, 0.12, 0.12], [s * -0.13, 0.12, 0.1]]) k.ball(r, WHITE, { at: [s * 0.52 + dx, y, 0.64] });
        door(k, 0, 0.52, 0.34, 0.6, '#7b5bd0', 0.1); k.plate(heartShape(0.05), 0.03, WHITE, { at: [0, 0.46, 0.615], bevel: 0.008 });
        roundWin(k, 0, 1.9, 0.415, 0.13); k.plate(starShape(0.13, 0.06), 0.05, GOLD, { at: [0, 0.98, 0.54], bevel: 0.015, gloss: true });
        for (let i = 0; i < 3; i++) k.box(0.6 + i * 0.16, 0.08, 0.18, ['#fff', '#ffe9f2', '#f1e7ff'][i], { at: [0, 0.13 - i * 0.045, 0.74 + i * 0.16], round: 0.03 });
        const star = new Kit(k.fine); star.plate(starShape(0.3, 0.14), 0.13, gold ? GOLD : '#fff0a6', { bevel: 0.045, gloss: true, glow: 1.6 });
        b.moving.push({ name: 'star', at: [0, 3.62, -0.1], kit: star });
        for (const [x, z, c] of [[-1.12, 0.78, '#ff8fb0'], [1.12, 0.78, '#a98be8']] as const) { k.rod(0.1, 0.13, 0.16, WHITE, { at: [x, 0.04, z] }); k.ball(0.16, '#8fdcb2', { at: [x, 0.3, z], fur: 0.2 }); for (let i = 0; i < 6; i++) k.ball(0.04, c, { at: [x + Math.cos(i * 2.4) * 0.12, 0.3 + (i % 3) * 0.055, z + Math.sin(i * 2.4) * 0.12] }); }
    },
};
export const CLOUD_TOP: Record<string, number> = { woolhouse: 2.4, teahouse: 2.1, post: 2.55, bath: 2.4, music: 3.3, flight: 2.4, atelier: 2.5, greenhouse: 1.85, circus: 2.6, clocktower: 4, wheel: 2.95, palace: 3.8 };
export const CLOUD_FRONT: Record<string, number> = { woolhouse: 1.16, music: 1.2, bath: 1.06, palace: 1.16 };
