import { useState, type PointerEvent } from 'react';
import { BuildingShape } from './Buildings';
import type { Mood } from './Critter';
import { CritterShape } from './CritterShape';
import CloudLand, { RainbowArc, RainCloud } from './CloudLand';
import { DrawnBalloon } from './drawnParts';
import { DECOR, ISLES, cloudHint, cloudOpen, openChapter, placesOf, type Plot } from './plots';
import { decorOf, nudged, wishReady, type World } from './state';

export interface IslandProps {
    world: World;
    stars?: number;
    /** Left out for the small preview on the start page */
    onPlace?: (place: Plot) => void;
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
    /** With the balloon to the other island */
    onTravel?: () => void;
    /** Foxi has just come with the balloon */
    landing?: boolean;
}

const phase = () => { const h = new Date().getHours(); return h >= 20 || h < 6 ? 'night' : h >= 18 ? 'evening' : 'day'; };
const FOG = [[318, 352], [200, 318], [68, 372], [90, 285], [318, 250], [200, 215], [342, 155], [66, 180], [205, 118]];

/** The second island, seen from the first one */
const FarIslet = () => (
    <g transform="translate(44 82) scale(.5)">
        <path d="M-52 0Q-46 34 0 40 46 34 52 0z" fill="#c3aef5" /><ellipse rx="54" ry="13" fill="#a4e6ba" /><path d="M-26-2V-20h12v18zM-7-4V-32H7v28zM15-2V-20h12v18z" fill="#fff0f5" /><path d="M-29-19-20-34-11-19zM-10-31 0-52 10-31zM12-19 21-34 30-19z" fill="#ffd98a" />
        <g fill="#fff"><circle cx="-44" cy="22" r="14" /><circle cx="-20" cy="32" r="17" /><circle cx="8" cy="34" r="18" /><circle cx="36" cy="26" r="15" /></g>
        {[[-50, -34], [46, -36], [62, 2]].map(([x, y], i) => <path key={x} className="twinkle" style={{ animationDelay: `${i * 0.5}s` }} transform={`translate(${x} ${y})`} d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3z" fill="#ffd84d" stroke="#fff" strokeWidth="1.500" />)}
    </g>
);

const IslandScene = ({ world, stars = 0, onPlace, onFox, foxMood = 'idle', decorating = false, selected = null, onSelect, onMove, celebrate, onTravel }: IslandProps) => {
    const { isle } = world, open = openChapter(world), places = placesOf(isle), cloud = isle === 'cloud';
    const [time] = useState(phase);
    const [drag, setDrag] = useState<number | null>(null);
    const live = Boolean(onPlace);

    const point = (e: PointerEvent<SVGElement>) => {
        const svg = (e.currentTarget as SVGElement).closest('svg') as SVGSVGElement;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
        return [Math.round(Math.min(385, Math.max(15, p.x))), Math.round(Math.min(560, Math.max(60, p.y)))] as const;
    };
    const move = (e: PointerEvent<SVGElement>) => { if (drag !== null) onMove?.(drag, ...point(e)); };
    // Moving a thing with the arrow keys can change the drawing order, the focus has to stay on it
    const nudge = (id: number, x: number, y: number) => (e: React.KeyboardEvent<SVGElement>) => {
        const to = nudged(e.key, x, y), el = e.currentTarget;
        if (to) { e.preventDefault(); onSelect?.(id); onMove?.(id, ...to); requestAnimationFrame(() => el.focus({ preventScroll: true })); }
    };
    const button = (label: string, act: () => void) => live && !decorating
        ? { role: 'button', tabIndex: 0, 'aria-label': label, onClick: act, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } } }
        : {};

    const things = [
        ...places.map(p => ({ y: p.y, el: placeEl(p) })),
        ...decorOf(world).map(d => ({
            y: d.y, el: (
                <text
                    key={`d${d.id}`} x={d.x} y={d.y} fontSize={d.item === '🌈' ? 64 : 30} textAnchor="middle"
                    className={`decor ${decorating ? 'can-move' : ''} ${selected === d.id ? 'is-picked' : ''}`}
                    onPointerDown={decorating ? e => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); setDrag(d.id); onSelect?.(d.id); } : undefined}
                    onPointerMove={decorating ? move : undefined}
                    onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}
                    {...(decorating ? { role: 'button', tabIndex: 0, 'aria-label': DECOR.find(i => i.item === d.item)?.name, 'aria-pressed': selected === d.id, onFocus: () => onSelect?.(d.id), onKeyDown: nudge(d.id, d.x, d.y) } : {})}
                >{d.item}</text>
            ),
        })),
        {
            y: cloud ? 505 : 520, el: (
                <g key="fox" className={`fox-spot ${live ? 'tappable' : ''}`} transform={cloud ? 'translate(214 486) scale(.44)' : 'translate(215 484) scale(.44)'} {...button('Foxi streicheln', () => onFox?.())}>
                    <ellipse cy="94" rx="38" ry="8" fill="#26304f" opacity=".16" /><g className="hop" key={foxMood}><CritterShape kind="fox" mood={foxMood} outfit={world.outfit} /></g>
                </g>
            ),
        },
        ...(cloudOpen(world) ? [{
            y: 562, el: (
                <g key="balloon" className={live ? 'tappable balloon-spot' : ''} transform={`translate(${cloud ? 40 : 38} 566) scale(.78)`} {...button(`Mit dem Ballon ${ISLES[cloud ? 'home' : 'cloud'].to} fliegen`, () => onTravel?.())}>
                    <ellipse cy="4" rx="22" ry="5" fill="#26304f" opacity=".16" /><g className="hover"><DrawnBalloon /></g>
                </g>
            ),
        }] : []),
    ].sort((a, b) => a.y - b.y);

    function placeEl(p: Plot) {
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
            className={`island on-${isle} is-${time}`} viewBox={cloud ? '0 -40 400 620' : live ? '0 0 400 580' : '20 330 360 220'} preserveAspectRatio={live ? 'xMidYMid meet' : 'xMidYMid slice'} aria-hidden={live ? undefined : true} role={live ? 'group' : undefined} aria-label={live ? `Foxis ${ISLES[isle].name}` : undefined}
            onPointerDown={decorating && selected !== null ? e => { onMove?.(selected, ...point(e)); } : undefined}
        >
            <rect x="-600" y="-300" width="1600" height="1200" className="sky" />{!cloud && <rect x="-600" y="90" width="1600" height="800" className="sea" />}
            {time === 'day' ? <circle cx="345" cy="42" r="22" fill="#ffd84d" /> : time === 'evening' ? <circle cx="345" cy="78" r="26" fill="#ff8f5a" /> : <><path d="M350 22a20 20 0 1 0 14 34 17 17 0 0 1-14-34z" fill="#fff3c4" />{[[40, 30], [95, 58], [150, 22], [250, 40], [290, 18], [20, 72], [385, 74]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="1.800" fill="#fff" className="twinkle" style={{ animationDelay: `${i * 0.3}s` }} />)}</>}
            <g className="cloud-drift" fill="#fff" opacity=".85"><path d="M50 52a10 10 0 0 1 2-20 15 15 0 0 1 28-4 11 11 0 0 1 14 12 6 6 0 0 1-1 12z" /><path d="M262 66a8 8 0 0 1 1-16 12 12 0 0 1 22-3 9 9 0 0 1 11 10 5 5 0 0 1-1 9z" /></g>
            {world.cloud.story >= 5 && <RainbowArc />}
            {cloud ? <CloudLand open={open} /> : <>
                <g stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".55" className="waves"><path d="M6 128q8-6 16 0t16 0" /><path d="M350 108q8-6 16 0t16 0" /><path d="M4 548q8-6 16 0t16 0" /><path d="M356 540q8-6 16 0t16 0" /><path d="M160 572q8-6 16 0t16 0" /></g>
                <path d="M200 72C300 60 392 110 390 210c-2 60 8 120 4 190-4 90-90 156-194 156S10 490 8 400C4 330 14 270 10 210 8 110 100 60 200 72z" fill="#fff" opacity=".5" />
                <path d="M200 80C296 68 382 116 380 210c-2 60 8 120 4 188-4 84-86 148-184 148S20 482 18 398c-4-68 6-128 2-188C18 116 104 68 200 80z" fill="#f4dfa8" />
                <path d="M200 90C290 78 368 122 367 212c-2 60 8 118 4 182-4 76-80 134-171 134S34 470 31 394c-4-64 6-122 2-182C32 122 110 78 200 90z" className="grass" />
                <path d="M200 96C262 88 316 110 324 150 280 188 130 190 86 156 96 112 146 88 200 96z" className="grass-light" />
                <path d="M205 126C214 170 186 190 200 224S214 290 200 318 226 370 212 410 214 470 215 520M200 232Q140 236 92 288M200 238Q260 244 316 254M202 324Q130 336 70 372M206 330Q262 340 322 354M212 414Q160 440 108 480M214 424Q268 436 316 456M204 150Q130 160 70 182M206 150Q270 160 338 158" fill="none" stroke="#f1d9a2" strokeWidth="11" strokeLinecap="round" opacity=".9" />
                {(cloudHint(world) || cloudOpen(world)) && <g className="hover"><FarIslet /></g>}
            </>}
            {things.map(t => t.el)}
            {cloud && world.cloud.story >= 4 && <RainCloud happy={world.cloud.story >= 5} />}
            {[1, 2, 3].filter(c => c > open).flatMap(c => (cloud ? places.filter(p => p.chapter === c).map(p => [p.x, p.y - 8]) : FOG.slice((c - 1) * 3, c * 3))).map(([x, y], i) => <path key={i} className="fog" style={{ animationDelay: `${i * -0.8}s` }} transform={`translate(${x} ${y - 24}) scale(2.900 2.500)`} fill="#fff" opacity=".93" d="M-18 8a8 8 0 0 1 1-16 12 12 0 0 1 22-3 9 9 0 0 1 12 9 5 5 0 0 1-1 10z" />)}
            {time !== 'day' && <rect x="-600" y="-300" width="1600" height="1200" fill={time === 'night' ? '#141c50' : '#ff7a3d'} opacity={time === 'night' ? 0.24 : 0.1} pointerEvents="none" />}
        </svg>
    );
};
export default IslandScene;
