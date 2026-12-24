import { SphereGeometry } from 'three';
import type { Outfit } from '../world/Critter';
import { Kit, smooth, starShape, type Vec } from './kit';

/** Hats and glasses are placed on the head joint, everything around the neck on the body */
const HEAD: Record<string, (k: Kit) => void> = {
    party: k => k.group({ at: [0.02, 0.9, 0.04], rot: [-4, 0, -9] }, () => {
        k.rod(0.215, 0.012, 0.5, '#ff5f8a', { detail: 1.6 });
        for (const [y, r] of [[0.09, 0.182], [0.22, 0.126], [0.35, 0.07]]) k.ring(r, 0.022, '#ffd84d', { at: [0, y, 0], rot: [90, 0, 0] });
        k.ball(0.07, '#ffd84d', { at: [0, 0.52, 0], fur: 0.8 });
        k.ring(0.215, 0.026, '#ffffff', { rot: [90, 0, 0] });
    }),
    crown: k => k.group({ at: [0, 0.89, 0.03], rot: [-5, 0, 5] }, () => {
        k.lathe([[0.225, 0], [0.24, 0.02], [0.245, 0.13], [0.225, 0.14]], '#ffc933', { detail: 1.6 });
        for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2, x = Math.sin(a) * 0.235, z = Math.cos(a) * 0.235;
            k.group({ at: [x, 0.12, z], rot: [0, (a * 180) / Math.PI, 0] }, () => { k.rod(0.07, 0.008, 0.17, '#ffc933', { scale: [1.15, 1, 0.42] }); k.ball(0.03, ['#e8454f', '#4d9bf5', '#4cc27a'][i % 3], { gloss: true, at: [0, 0.18, 0] }); k.ball(0.032, ['#4d9bf5', '#4cc27a', '#e8454f'][i % 3], { gloss: true, at: [0, -0.045, 0.016], scale: [1, 1, 0.6] }); });
        }
    }),
    cap: k => k.group({ at: [0, 0.8, 0.03], rot: [-9, 0, 0] }, () => {
        k.ball(1, '#3b82f6', { scale: [0.37, 0.27, 0.36], detail: 1.5, warp: p => { if (p.y < 0) p.y = 0; } });
        k.ball(1, '#1d5bc4', { at: [0, 0.02, 0.33], scale: [0.27, 0.05, 0.27], detail: 1.3, warp: p => { p.y -= 0.5 * p.x * p.x; if (p.z < -0.2) p.z = -0.2; } });
        k.ball(0.04, '#1d5bc4', { at: [0, 0.27, 0] });
        k.ring(0.365, 0.02, '#2f6fdc', { at: [0, 0.01, 0], rot: [90, 0, 0] });
    }),
    wizard: k => k.group({ at: [0, 0.86, 0.02], rot: [-7, 0, -5] }, () => {
        k.lathe([[0.001, 0.02], [0.44, 0], [0.47, 0.02], [0.44, 0.045], [0.24, 0.05]], '#5a3aa6', { detail: 1.8 });
        k.rod(0.27, 0.012, 0.68, '#6f4cc0', { detail: 1.6, warp: p => { p.x += 0.32 * smooth(0.3, 1.2, p.y + 0.34) ** 2; p.z -= 0.08 * smooth(0.3, 1, p.y + 0.34); } });
        k.ring(0.262, 0.032, '#ffd84d', { at: [0, 0.06, 0], rot: [90, 0, 0] });
        k.plate(starShape(0.1, 0.045), 0.04, '#ffd84d', { at: [0, 0.23, 0.2], rot: [-20, 0, 0] });
        for (const [x, y, z] of [[-0.12, 0.38, 0.09], [0.14, 0.13, 0.215]] as Vec[]) k.plate(starShape(0.045, 0.02), 0.03, '#ffe680', { at: [x, y, z], rot: [-20, x * 200, 14] });
    }),
    flowers: k => {
        const colors = ['#ff7fa6', '#ffd04a', '#ffffff', '#a98be0', '#ff9a5a'];
        for (let i = 0; i < 11; i++) {
            const a = (i / 11) * Math.PI * 2, at: Vec = [Math.sin(a) * 0.45, 0.8 + Math.cos(a) * -0.07, 0.03 + Math.cos(a) * 0.4];
            k.ball(0.05, '#5cb55f', { at: [at[0] * 0.98, at[1] - 0.02, at[2] * 0.98], scale: [1.4, 0.7, 1] });
            k.group({ at, rot: [-22 * Math.cos(a), (a * 180) / Math.PI, 0] }, () => {
                for (let j = 0; j < 5; j++) { const b = (j / 5) * Math.PI * 2; k.ball(0.042, colors[i % 5], { at: [Math.sin(b) * 0.05, Math.cos(b) * 0.05, 0.045], scale: [1, 1, 0.55] }); }
                k.ball(0.03, i % 5 === 1 ? '#ff9a3d' : '#ffc933', { at: [0, 0, 0.065] });
            });
        }
    },
    pirate: k => k.group({ at: [0, 0.84, 0.05], rot: [-9, 0, 0] }, () => {
        k.ball(1, '#26304f', { scale: [0.36, 0.3, 0.32], detail: 1.4, warp: p => { if (p.y < 0) p.y = 0; } });
        for (const z of [0.2, -0.2]) k.plate([[-0.56, 0.02], [-0.4, 0.2], [-0.2, 0.37], [0, 0.42], [0.2, 0.37], [0.4, 0.2], [0.56, 0.02], [0.3, -0.03], [0, -0.05], [-0.3, -0.03]], 0.06, '#2d3860', { at: [0, 0, z], rot: [z > 0 ? -12 : 12, 0, 0], bevel: 0.02 });
        k.tube([[-0.56, 0.03, 0.2], [-0.38, 0.22, 0.17], [-0.2, 0.375, 0.13], [0, 0.42, 0.115], [0.2, 0.375, 0.13], [0.38, 0.22, 0.17], [0.56, 0.03, 0.2]], 0.017, '#ffd04a');
        k.plate(starShape(0.105, 0.05), 0.04, '#ffffff', { at: [0, 0.18, 0.225], rot: [-12, 0, 0] });
    }),
    astronaut: k => k.group({ at: [0, 0.47, 0] }, () => {
        k.add(new SphereGeometry(0.86, Math.round(26 * k.fine), Math.round(18 * k.fine), 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7), '#f4f8ff', { rot: [90, 0, 0], scale: [1, 1, 0.94] });
        k.ring(0.7, 0.062, '#ffffff', { at: [0, 0, 0.475], detail: 1.6 });
        k.ring(0.7, 0.03, '#ff9a3d', { at: [0, 0, 0.53], detail: 1.6 });
        k.both(() => { k.ball(0.13, '#d7e3f6', { at: [0.85, 0, 0], scale: [0.6, 1, 1] }); k.ball(0.075, '#ff9a3d', { at: [0.92, 0, 0], scale: [0.5, 1, 1] }); });
        k.rod(0.014, 0.014, 0.2, '#c3d3ec', { at: [0.4, 0.74, 0], rot: [0, 0, -24] }); k.ball(0.05, '#ff5f5f', { at: [0.485, 0.93, 0] });
    }),
    glasses: k => k.group({ at: [0, 0.462, 0] }, () => {
        for (const s of [-1, 1]) { k.ring(0.172, 0.02, '#d2303d', { at: [s * 0.215, 0, 0.56], rot: [0, s * 12, 0], detail: 1.8 }); k.tube([[s * 0.38, 0.03, 0.53], [s * 0.56, 0.05, 0.3], [s * 0.6, 0.06, 0.02]], 0.015, '#d2303d'); }
        k.tube([[-0.05, 0.02, 0.6], [0, 0.045, 0.615], [0.05, 0.02, 0.6]], 0.018, '#d2303d');
    }),
    sunglasses: k => k.group({ at: [0, 0.46, 0] }, () => {
        for (const s of [-1, 1]) {
            k.group({ at: [s * 0.215, 0, 0.56], rot: [0, s * 12, 0] }, () => { k.plate([[-0.18, 0.13], [0.18, 0.13], [0.165, -0.06], [0.07, -0.14], [-0.07, -0.14], [-0.165, -0.06]], 0.05, '#1c2338', { bevel: 0.022, gloss: true }); k.box(0.02, 0.13, 0.01, '#7f8bb0', { at: [-0.075, 0.02, 0.028], rot: [0, 0, -32], round: 0.004 }); });
            k.tube([[s * 0.38, 0.08, 0.53], [s * 0.56, 0.07, 0.3], [s * 0.6, 0.06, 0.02]], 0.017, '#1c2338');
        }
        k.tube([[-0.05, 0.09, 0.6], [0, 0.1, 0.61], [0.05, 0.09, 0.6]], 0.02, '#1c2338');
    }),
    stars: k => k.group({ at: [0, 0.465, 0] }, () => {
        for (const s of [-1, 1]) {
            k.group({ at: [s * 0.215, 0, 0.555], rot: [0, s * 12, 0] }, () => {
                const points = Array.from({ length: 10 }, (_, i): Vec => { const r = i % 2 ? 0.15 : 0.245, a = Math.PI / 2 + (i * Math.PI) / 5; return [Math.cos(a) * r, Math.sin(a) * r, 0]; });
                k.tube(points, 0.021, '#ffc933', { closed: true, detail: 1.6 });
            });
            k.tube([[s * 0.42, 0.06, 0.52], [s * 0.57, 0.06, 0.3], [s * 0.6, 0.06, 0.02]], 0.015, '#ffc933');
        }
        k.tube([[-0.04, 0.03, 0.605], [0, 0.045, 0.615], [0.04, 0.03, 0.605]], 0.02, '#ffc933');
    }),
};
const BODY: Record<string, (k: Kit) => void> = {
    scarf: k => {
        k.ring(0.255, 0.082, '#e8454f', { at: [0, 0.915, 0.02], rot: [97, 0, 0], scale: [1.1, 1, 0.85], detail: 1.6, fur: 0.18 });
        k.group({ at: [0.13, 0.85, 0.29], rot: [-14, 14, 10] }, () => {
            k.box(0.145, 0.34, 0.06, '#d6363f', { at: [0, -0.17, 0], round: 0.028, fur: 0.16 });
            for (const y of [-0.24, -0.29]) k.box(0.15, 0.022, 0.066, '#ffffff', { at: [0, y, 0], round: 0.01 });
        });
    },
    bow: k => k.group({ at: [0, 0.875, 0.3], rot: [-14, 0, 0] }, () => {
        k.both(() => k.ball(1, '#4d9bf5', { at: [0.125, 0, 0], scale: [0.135, 0.105, 0.05], detail: 1.4, warp: p => { p.y *= 0.42 + 0.58 * smooth(-1, 0.7, p.x); } }));
        k.ball(0.052, '#2467c4', { at: [0, 0, 0.02], scale: [0.9, 1.05, 0.9], detail: 1.3 });
    }),
    medal: k => {
        for (const s of [-1, 1]) k.tube([[s * 0.24, 0.94, 0.1], [s * 0.17, 0.83, 0.3], [s * 0.015, 0.62, 0.41]], 0.026, '#e8454f');
        k.group({ at: [0, 0.545, 0.425], rot: [-6, 0, 0] }, () => { k.rod(0.105, 0.105, 0.035, '#ffc933', { rot: [90, 0, 0], detail: 1.8 }); k.ring(0.1, 0.014, '#e09f1f', { at: [0, 0, 0.035], detail: 1.6 }); k.plate(starShape(0.066, 0.031), 0.024, '#fff0b0', { at: [0, 0, 0.042] }); });
    },
    cape: k => {
        const arc = (u: number, v: number): Vec => { const a = (u - 0.5) * (1.9 + v * 0.5), r = 0.36 + v * 0.27 + 0.022 * Math.sin(u * 22) * v; return [Math.sin(a) * r, 0.93 - v * 0.78, -Math.cos(a) * r * 0.86 - 0.02]; };
        for (const [off, color] of [[0, '#c5303c'], [0.022, '#e8454f']] as const) {
            const cols = Math.round(18 * k.fine);
            for (let i = 0; i < cols; i++) {
                const line = (u: number) => [0, 0.33, 0.66, 1].map(v => { const p = arc(u, v); return [p[0], p[1], p[2] - off] as Vec; });
                k.tube(line((i + 0.5) / cols), 0.62 * (1.35 / cols), color, { detail: 0.7 });
            }
        }
        k.ring(0.25, 0.045, '#e8454f', { at: [0, 0.925, 0.02], rot: [97, 0, 0], scale: [1.1, 1, 0.85] });
        k.ball(0.05, '#ffd34d', { gloss: true, at: [0, 0.885, 0.29], scale: [1, 1, 0.6] });
    },
};

export function dress({ hat, face, neck }: Outfit, fine: number) {
    const head = new Kit(fine), body = new Kit(fine);
    if (hat) HEAD[hat]?.(head);
    if (face) HEAD[face]?.(head);
    if (neck) BODY[neck]?.(body);
    return { head, body };
}
