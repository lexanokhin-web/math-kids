import { useState, type PointerEvent } from 'react';
import { BuildingShape } from './Buildings';
import type { Mood } from './Critter';
import { CritterShape } from './CritterShape';
import { PLACES, openChapter, type Place } from './places';
import { wishReady, type World } from './state';

export interface IslandProps {
    world: World;
    stars?: number;
    /** Left out for the small preview on the start page */
    onPlace?: (place: Place) => void;
    onFox?: () => void;
    foxMood?: Mood;
    /** Decorating: items can be picked and moved */
    decorating?: boolean;
    selected?: number | null;
    onSelect?: (id: number | null) => void;
    onMove?: (id: number, x: number, y: number) => void;
    celebrate?: string | null;
    /** Only the 3D island: the place the camera flies to, and how much of the picture the sheet covers */
    focus?: string | null;
    covered?: number;
}

const phase = () => { const h = new Date().getHours(); return h >= 20 || h < 6 ? 'night' : h >= 18 ? 'evening' : 'day'; };
const FOG = [[318, 352], [200, 318], [68, 372], [90, 285], [318, 250], [200, 215], [342, 155], [66, 180], [205, 118]];

const IslandScene = ({ world, stars = 0, onPlace, onFox, foxMood = 'idle', decorating = false, selected = null, onSelect, onMove, celebrate }: IslandProps) => {
    const open = openChapter(world);
    const [time] = useState(phase);
    const [drag, setDrag] = useState<number | null>(null);
    const live = Boolean(onPlace);

    const point = (e: PointerEvent<SVGElement>) => {
        const svg = (e.currentTarget as SVGElement).closest('svg') as SVGSVGElement;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
        return [Math.round(Math.min(385, Math.max(15, p.x))), Math.round(Math.min(560, Math.max(60, p.y)))] as const;
    };
    const move = (e: PointerEvent<SVGElement>) => { if (drag !== null) onMove?.(drag, ...point(e)); };
    const button = (label: string, act: () => void) => live && !decorating
        ? { role: 'button', tabIndex: 0, 'aria-label': label, onClick: act, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } } }
        : {};

    const things = [
        ...PLACES.map(p => ({ y: p.y, el: placeEl(p) })),
        ...world.decor.map(d => ({
            y: d.y, el: (
                <text
                    key={`d${d.id}`} x={d.x} y={d.y} fontSize={d.item === '🌈' ? 64 : 30} textAnchor="middle"
                    className={`decor ${decorating ? 'can-move' : ''} ${selected === d.id ? 'is-picked' : ''}`}
                    onPointerDown={decorating ? e => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); setDrag(d.id); onSelect?.(d.id); } : undefined}
                    onPointerMove={decorating ? move : undefined}
                    onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}
                >{d.item}</text>
            ),
        })),
        {
            y: 520, el: (
                <g key="fox" className={`fox-spot ${live ? 'tappable' : ''}`} transform="translate(215 484) scale(.44)" {...button('Foxi streicheln', () => onFox?.())}>
                    <ellipse cy="94" rx="38" ry="8" fill="#26304f" opacity=".16" /><g className="hop" key={foxMood}><CritterShape kind="fox" mood={foxMood} outfit={world.outfit} /></g>
                </g>
            ),
        },
    ].sort((a, b) => a.y - b.y);

    function placeEl(p: Place) {
        const stage = world.built[p.id] ?? 0;
        if (p.chapter > open) return null;
        const affordable = stars >= p.cost;
        if (!stage) return (
            <g key={p.id} className={`plot ${live ? 'tappable' : ''} ${affordable ? 'is-ready' : ''}`} transform={`translate(${p.x} ${p.y})`} {...button(`Bauplatz: ${p.name}, ${p.cost} Sterne`, () => onPlace?.(p))}>
                <rect x="-46" y="-52" width="92" height="66" fill="transparent" />
                <ellipse cy="-4" rx="40" ry="15" fill="#d9b27c" opacity=".75" stroke="#fff" strokeWidth="3" strokeDasharray="7 6" />
                <g className="sign"><path d="M0 0V-20" stroke="#8f5a2e" strokeWidth="5" strokeLinecap="round" /><rect x="-29" y="-45" width="58" height="27" rx="8" fill={affordable ? '#ffd04a' : '#fff'} stroke={affordable ? '#d99a1b' : '#c98a52'} strokeWidth="2.500" /><text y="-31" fontSize="15" fontWeight="900" textAnchor="middle" dominantBaseline="central" fill="#26304f">★ {p.cost}</text></g>
            </g>
        );
        const wants = world.wish?.friend === p.id;
        const done = wants && wishReady(world);
        return (
            <g key={p.id} className={live ? 'tappable' : ''} transform={`translate(${p.x} ${p.y})`} {...button(`${p.name}, ${p.friend.name}${done ? ' möchte Danke sagen' : wants ? ' hat einen Wunsch' : ''}`, () => onPlace?.(p))}>
                <g className={celebrate === p.id ? 'pop-in' : ''} key={stage}><g transform="scale(.92)"><BuildingShape id={p.id} stage={stage} /></g></g>
                <g transform={`translate(${p.x > 300 ? -40 : 40} -21) scale(.27)`}><g className="friend" style={{ animationDelay: `${(p.x % 7) * -0.4}s` }}><CritterShape kind={p.friend.kind} mood={done ? 'happy' : 'idle'} /></g></g>
                {wants && <g className="bubble" transform={`translate(${p.x > 300 ? -44 : 44} -54)`}><path d="M-15-15H15a7 7 0 0 1 7 7V4a7 7 0 0 1-7 7H4L0 18-4 11H-15a7 7 0 0 1-7-7V-8a7 7 0 0 1 7-7z" fill="#fff" stroke="#f0565b" strokeWidth="2.500" /><text fontSize="18" textAnchor="middle" y="4">{done ? '🎁' : '❗'}</text></g>}
            </g>
        );
    }

    return (
        <svg
            className={`island is-${time}`} viewBox={live ? '0 0 400 580' : '20 330 360 220'} preserveAspectRatio="xMidYMid slice" aria-hidden={live ? undefined : true} role={live ? 'group' : undefined} aria-label={live ? 'Foxis Sterneninsel' : undefined}
            onPointerDown={decorating && selected !== null ? e => { onMove?.(selected, ...point(e)); } : undefined}
        >
            <rect width="400" height="580" className="sky" /><rect y="90" width="400" height="490" className="sea" />
            {time === 'day' ? <circle cx="345" cy="42" r="22" fill="#ffd84d" /> : time === 'evening' ? <circle cx="345" cy="78" r="26" fill="#ff8f5a" /> : <><path d="M350 22a20 20 0 1 0 14 34 17 17 0 0 1-14-34z" fill="#fff3c4" />{[[40, 30], [95, 58], [150, 22], [250, 40], [290, 18], [20, 72], [385, 74]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="1.800" fill="#fff" className="twinkle" style={{ animationDelay: `${i * 0.3}s` }} />)}</>}
            <g className="cloud-drift" fill="#fff" opacity=".85"><path d="M50 52a10 10 0 0 1 2-20 15 15 0 0 1 28-4 11 11 0 0 1 14 12 6 6 0 0 1-1 12z" /><path d="M262 66a8 8 0 0 1 1-16 12 12 0 0 1 22-3 9 9 0 0 1 11 10 5 5 0 0 1-1 9z" /></g>
            <g stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".55" className="waves"><path d="M6 128q8-6 16 0t16 0" /><path d="M350 108q8-6 16 0t16 0" /><path d="M4 548q8-6 16 0t16 0" /><path d="M356 540q8-6 16 0t16 0" /><path d="M160 572q8-6 16 0t16 0" /></g>
            <path d="M200 72C300 60 392 110 390 210c-2 60 8 120 4 190-4 90-90 156-194 156S10 490 8 400C4 330 14 270 10 210 8 110 100 60 200 72z" fill="#fff" opacity=".5" />
            <path d="M200 80C296 68 382 116 380 210c-2 60 8 120 4 188-4 84-86 148-184 148S20 482 18 398c-4-68 6-128 2-188C18 116 104 68 200 80z" fill="#f4dfa8" />
            <path d="M200 90C290 78 368 122 367 212c-2 60 8 118 4 182-4 76-80 134-171 134S34 470 31 394c-4-64 6-122 2-182C32 122 110 78 200 90z" className="grass" />
            <path d="M200 96C262 88 316 110 324 150 280 188 130 190 86 156 96 112 146 88 200 96z" className="grass-light" />
            <path d="M205 126C214 170 186 190 200 224S214 290 200 318 226 370 212 410 214 470 215 520M200 232Q140 236 92 288M200 238Q260 244 316 254M202 324Q130 336 70 372M206 330Q262 340 322 354M212 414Q160 440 108 480M214 424Q268 436 316 456M204 150Q130 160 70 182M206 150Q270 160 338 158" fill="none" stroke="#f1d9a2" strokeWidth="11" strokeLinecap="round" opacity=".9" />
            {things.map(t => t.el)}
            {[1, 2, 3].filter(c => c > open).flatMap(c => FOG.slice((c - 1) * 3, c * 3)).map(([x, y], i) => <path key={i} className="fog" style={{ animationDelay: `${i * -0.8}s` }} transform={`translate(${x} ${y - 24}) scale(2.900 2.500)`} fill="#fff" opacity=".93" d="M-18 8a8 8 0 0 1 1-16 12 12 0 0 1 22-3 9 9 0 0 1 12 9 5 5 0 0 1-1 10z" />)}
            {time !== 'day' && <rect width="400" height="580" fill={time === 'night' ? '#141c50' : '#ff7a3d'} opacity={time === 'night' ? 0.24 : 0.1} pointerEvents="none" />}
        </svg>
    );
};
export default IslandScene;
