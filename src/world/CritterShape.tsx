import type { ReactNode } from 'react';

import { cloudBacks, cloudEars, cloudFaces, cloudGlasses, cloudHats, cloudLooks, cloudMouth, cloudNecks } from './cloudDrawings';
import type { CloudKind, CritterKind, Mood, Outfit } from './Critter';

const isCloud = (kind: CritterKind): kind is CloudKind => kind in cloudLooks;

const INK = '#26304f';
/** fur, darker fur, belly and muzzle, inner ear */
const LOOKS: Record<CritterKind, [string, string, string, string]> = {
    ...cloudLooks,
    fox: ['#ff9a3d', '#d9741a', '#fff3e2', '#7a3d18'], mouse: ['#b9c2d3', '#8d99b0', '#eef2f8', '#ffb3c8'], rabbit: ['#fbeee0', '#dcc3a8', '#ffffff', '#ffb3c8'],
    bear: ['#b57a4a', '#8a5730', '#f2d9bb', '#f2d9bb'], frog: ['#7ed07a', '#4aa553', '#e2f7c9', '#7ed07a'], panda: ['#ffffff', '#cfd6e4', '#ffffff', '#3a4260'],
    owl: ['#a98be0', '#7a59bd', '#efe6ff', '#7a59bd'], pig: ['#ffb6c9', '#e68aa4', '#ffdbe5', '#e68aa4'], koala: ['#a9b5c9', '#7f8ca5', '#e9eef6', '#f3c9d6'],
    cat: ['#ffd06b', '#dda032', '#fff4d8', '#ffb3c8'], penguin: ['#41527f', '#2c3a60', '#ffffff', '#41527f'], hedgehog: ['#e9c9a4', '#7c5a44', '#fff0dc', '#c79a72'], dragon: ['#5fcfc0', '#2f9c90', '#fdf3bd', '#2f9c90'],
};

const mirror = (el: ReactNode) => <><g>{el}</g><g transform="scale(-1 1)">{el}</g></>;

const Ears = ({ kind }: { kind: CritterKind }) => {
    if (isCloud(kind)) return cloudEars[kind];
    const [c, d, , inner] = LOOKS[kind];
    switch (kind) {
        case 'fox': case 'cat': return mirror(<><path d="M-37-12Q-42-46-33-52-19-46-10-31z" fill={c} /><path d="M-32-22Q-34-40-30-44-22-39-18-31z" fill={inner} /></>);
        case 'mouse': return mirror(<><circle cx="-32" cy="-28" r="21" fill={c} /><circle cx="-32" cy="-28" r="13" fill={inner} /></>);
        case 'koala': return mirror(<><circle cx="-37" cy="-16" r="19" fill={c} /><circle cx="-37" cy="-14" r="11" fill={inner} /></>);
        case 'bear': return mirror(<><circle cx="-28" cy="-27" r="13" fill={c} /><circle cx="-28" cy="-26" r="7" fill={inner} /></>);
        case 'panda': return mirror(<circle cx="-28" cy="-27" r="13" fill={inner} />);
        case 'rabbit': return mirror(<g transform="rotate(-8 -16 -30)"><rect x="-26" y="-60" width="19" height="42" rx="9.500" fill={c} /><rect x="-21" y="-54" width="9" height="30" rx="4.500" fill={inner} /></g>);
        case 'pig': return mirror(<path d="M-34-14Q-40-42-30-44-16-40-12-30z" fill={d} />);
        case 'owl': return mirror(<path d="M-34-12Q-40-46-34-48-20-38-8-33z" fill={d} />);
        case 'frog': return mirror(<circle cx="-18" cy="-29" r="14" fill={c} />);
        case 'hedgehog': return <path d="M0-54 9-44 22-51 25-38 39-39 37-25 50-20 43-8 53 2 42 11 48 24 34 27 0 34-34 27-48 24-42 11-53 2-43-8-50-20-37-25-39-39-25-38-22-51-9-44z" fill={d} />;
        case 'dragon': return <>{mirror(<path d="M-22-28Q-32-50-22-58-20-44-10-33z" fill="#fff0b0" stroke={d} strokeWidth="2" />)}<path d="M-8-32-4-46 2-34 8-46 10-31z" fill={d} /></>;
        default: return null;
    }
};

const Muzzle = ({ kind, mood }: { kind: CritterKind; mood: Mood }) => {
    const [, d, light] = LOOKS[kind];
    const mouth = mood === 'happy'
        ? <path d="M-8 16Q0 18 8 16 7 27 0 27-7 27-8 16z" fill="#b8323f" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        : mood === 'think' ? <path d="M-4 20q5-3 9 1" fill="none" stroke={INK} strokeWidth="2.500" strokeLinecap="round" />
            : <path d="M-7 17q3.500 5 7 0 3.500 5 7 0" fill="none" stroke={INK} strokeWidth="2.500" strokeLinecap="round" />;
    const own = isCloud(kind) && cloudMouth(kind, mood === 'happy', mouth);
    if (own) return own;
    if (kind === 'owl' || kind === 'penguin') return <path d={mood === 'happy' ? 'M-9 6H9L0 21z' : 'M-8 7H8L0 17z'} fill="#ffb23e" stroke="#d9861a" strokeWidth="2" strokeLinejoin="round" />;
    if (kind === 'frog') return <path d={mood === 'happy' ? 'M-18 6Q0 12 18 6 14 25 0 25-14 25-18 6z' : 'M-18 9q18 13 36 0'} fill={mood === 'happy' ? '#b8323f' : 'none'} stroke={INK} strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />;
    if (kind === 'pig') return <><ellipse cy="9" rx="12" ry="8.500" fill={d} /><ellipse cx="-4" cy="9" rx="2" ry="3" fill="#b45a76" /><ellipse cx="4" cy="9" rx="2" ry="3" fill="#b45a76" /><g transform="translate(0 4)">{mouth}</g></>;
    return <>
        {kind === 'fox' ? <path d="M-37 4Q-20-4-8 5 0 0 8 5 20-4 37 4 30 33 0 33-30 33-37 4z" fill={light} /> : <ellipse cy="15" rx="17" ry="13" fill={light} />}
        {kind === 'koala' ? <ellipse cy="5" rx="7" ry="10" fill={INK} /> : kind === 'dragon' ? <><circle cx="-5" cy="8" r="1.800" fill={INK} /><circle cx="5" cy="8" r="1.800" fill={INK} /></> : <ellipse cy="8" rx="5.500" ry="4" fill={kind === 'cat' || kind === 'rabbit' || kind === 'mouse' ? '#f0708f' : INK} />}
        {mouth}
        {(kind === 'cat' || kind === 'mouse') && mirror(<path d="M-20 10-36 7M-20 15-35 17" stroke={d} strokeWidth="1.800" strokeLinecap="round" />)}
    </>;
};

const Eyes = ({ kind, mood }: { kind: CritterKind; mood: Mood }) => {
    const y = kind === 'frog' ? -30 : -7, x = kind === 'frog' ? 18 : 16;
    const look = mood === 'think' ? -2 : 0;
    return <>
        {kind === 'panda' && mirror(<ellipse cx="-16" cy="-6" rx="10.500" ry="12" fill="#3a4260" transform="rotate(20 -16 -6)" />)}
        {(kind === 'owl' || kind === 'penguin') && mirror(<circle cx="-16" cy="-6" r="14" fill="#fff" />)}
        {mood === 'happy'
            ? mirror(<path d={`M${-x - 7} ${y + 3}q7-10 14 0`} fill="none" stroke={kind === 'panda' ? '#fff' : INK} strokeWidth="4" strokeLinecap="round" />)
            : <g className="critter-eyes">
                {[-x, x].map(cx => <g key={cx}><ellipse cx={cx} cy={y} rx="6.500" ry="8" fill={kind === 'panda' ? '#11162a' : INK} /><circle cx={cx + 2.200 + look} cy={y - 3 + look} r="2.600" fill="#fff" /><circle cx={cx - 2} cy={y + 3} r="1.300" fill="#fff" opacity=".8" /></g>)}
            </g>}
        {mirror(<ellipse cx="-27" cy="8" rx="6" ry="4" fill="#ff7f9d" opacity=".45" />)}
    </>;
};

const HATS: Record<string, ReactNode> = {
    ...cloudHats,
    party: <><path d="M-17-30 2-68 19-29Q0-22-17-30z" fill="#ff6f91" /><path d="M-11-42 12-46M-15-34 17-36" stroke="#ffd84d" strokeWidth="4" /><circle cx="2" cy="-68" r="6" fill="#ffd84d" /></>,
    crown: <><path d="M-22-29-25-53-11-42 0-59 11-42 25-53 22-29Q0-22-22-29z" fill="#ffd04a" stroke="#d99a1b" strokeWidth="2.500" strokeLinejoin="round" /><circle cy="-38" r="4" fill="#e8454f" /><circle cx="-13" cy="-36" r="3" fill="#4d9bf5" /><circle cx="13" cy="-36" r="3" fill="#4cc27a" /></>,
    cap: <><path d="M-26-27Q-24-54 0-54T26-27Q0-34-26-27z" fill="#3b82f6" /><path d="M8-31Q38-34 44-24 30-20 10-25z" fill="#1d5bc4" /><circle cy="-54" r="4" fill="#1d5bc4" /></>,
    wizard: <><path d="M-20-32Q-6-52 6-74 14-50 20-32z" fill="#6f4cc0" /><ellipse cy="-31" rx="34" ry="8" fill="#5a3aa6" /><path d="M0-48 2-43 7-43 3-39 5-34 0-37-5-34-3-39-7-43-2-43z" fill="#ffd84d" /></>,
    flowers: <>{[[-26, -26, '#ff8fb0'], [-14, -34, '#ffd04a'], [0, -37, '#ffffff'], [14, -34, '#a98be0'], [26, -26, '#ff8fb0']].map(([x, y, c]) => <g key={x as number} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map(a => <circle key={a} cy="-4.500" r="4" fill={c as string} transform={`rotate(${a})`} />)}<circle r="3" fill="#ff9a3d" /></g>)}</>,
    pirate: <><path d="M-34-27Q-30-56 0-54 30-56 34-27 0-42-34-27z" fill="#26304f" /><circle cy="-45" r="5" fill="#fff" /><path d="M-6-38 6-35M6-38-6-35" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></>,
    astronaut: <><circle cy="-3" r="47" fill="#bfe3ff" opacity=".35" stroke="#fff" strokeWidth="6" /><path d="M-30-24Q-20-38-6-41" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>,
};
const FACES: Record<string, ReactNode> = {
    ...cloudGlasses,
    glasses: <g fill="#ffffff55" stroke="#c62f3a" strokeWidth="3.500"><circle cx="-16" cy="-6" r="12" /><circle cx="16" cy="-6" r="12" /><path d="M-4-7q4-3 8 0" fill="none" /></g>,
    sunglasses: <><path d="M-30-14H-3Q-4 6-16 6T-30-14zM3-14H30Q28 6 16 6T3-14z" fill="#26304f" /><path d="M-4-13H4" stroke="#26304f" strokeWidth="4" /><path d="M-25-10-19-2M8-10 14-2" stroke="#fff" strokeWidth="2.500" opacity=".5" strokeLinecap="round" /></>,
    stars: <g fill="#ffd04a" stroke="#d99a1b" strokeWidth="2" strokeLinejoin="round">{[-16, 16].map(x => <path key={x} transform={`translate(${x} -6)`} d="M0-14 4-5 14-4 6 2 9 12 0 6-9 12-6 2-14-4-4-5z" fillOpacity=".75" />)}</g>,
};
const NECKS: Record<string, ReactNode> = {
    ...cloudNecks,
    scarf: <><path d="M-24 33Q0 44 24 33L22 43Q0 53-22 43z" fill="#e8454f" /><path d="M10 42 24 66 13 70 3 46z" fill="#c5363f" /></>,
    bow: <><path d="M0 40-17 31V50zM0 40 17 31V50z" fill="#4d9bf5" stroke="#2467c4" strokeWidth="2" strokeLinejoin="round" /><circle cy="40" r="5" fill="#2467c4" /></>,
    medal: <><path d="M-16 34 0 54 16 34" fill="none" stroke="#e8454f" strokeWidth="5" /><circle cy="59" r="9" fill="#ffd04a" stroke="#d99a1b" strokeWidth="2.500" /></>,
    cape: <path d="M-22 34Q0 44 22 34" fill="none" stroke="#e8454f" strokeWidth="7" strokeLinecap="round" />,
};

/** The drawing itself, about 120 x 162 units with the head around 0/0. Usable inside other scenes. */
export const CritterShape = ({ kind, mood = 'idle', outfit = {} }: { kind: CritterKind; mood?: Mood; outfit?: Outfit }) => {
    const [c, d, light] = LOOKS[kind];
    const limb = kind === 'panda' ? '#3a4260' : c;
    return (
        <g className={`critter-body is-${mood}`}>
            {outfit.neck === 'wings' && mirror(<path d="M-16 44Q-46 14-66 26-58 32-62 40-54 42-56 51-46 50-46 58-34 58-18 60z" fill="#fff" stroke="#cfe0fb" strokeWidth="2.500" strokeLinejoin="round" />)}
            {isCloud(kind) && cloudBacks[kind]}
            {outfit.neck === 'cape' && <path d="M-20 34Q-52 70-44 92H44Q52 70 20 34z" fill="#c5363f" />}
            {kind === 'fox' && <g className="critter-tail"><path d="M20 80Q60 84 54 44 46 34 42 50 38 66 18 68z" fill={c} /><path d="M54 44Q46 34 42 50 50 54 55 52z" fill={light} /></g>}
            {(kind === 'cat' || kind === 'mouse') && <path className="critter-tail" d="M22 82Q56 84 48 54" fill="none" stroke={kind === 'cat' ? c : d} strokeWidth={kind === 'cat' ? 10 : 5} strokeLinecap="round" />}
            {kind === 'dragon' && mirror(<path d="M-20 52Q-52 30-54 54-46 52-44 62-36 58-32 68-26 62-20 66z" fill={d} />)}
            {mirror(<ellipse cx="-14" cy="92" rx="13" ry="7" fill={kind === 'penguin' || kind === 'owl' || kind === 'duck' ? '#ffb23e' : kind === 'panda' ? limb : d} />)}
            <ellipse cy="63" rx="29" ry="31" fill={c} />
            <ellipse cy="67" rx="19" ry="23" fill={light} />
            {kind === 'hedgehog' && mirror(<path d="M-20 38-34 42-28 50-38 56-29 62-37 71-27 76-22 60z" fill={d} />)}
            {mood === 'happy'
                ? mirror(<path d="M-24 50Q-42 44-46 30" fill="none" stroke={limb} strokeWidth="12" strokeLinecap="round" />)
                : mood === 'think' ? <><path d="M-24 50Q-32 60-24 72" fill="none" stroke={limb} strokeWidth="12" strokeLinecap="round" /></>
                    : mirror(<path d="M-24 50Q-34 60-28 73" fill="none" stroke={limb} strokeWidth="12" strokeLinecap="round" />)}
            <g className="critter-head">
                <Ears kind={kind} />
                <ellipse rx="39" ry="35" fill={c} />
                {isCloud(kind) && cloudFaces[kind]}
                {kind === 'penguin' && <path d="M0-20C-14-34-34-20-31 2-28 28-10 33 0 33S28 28 31 2C34-20 14-34 0-20z" fill="#fff" />}
                <Eyes kind={kind} mood={mood} />
                <Muzzle kind={kind} mood={mood} />
                {outfit.face && FACES[outfit.face]}
                {outfit.hat && HATS[outfit.hat]}
            </g>
            {outfit.neck && NECKS[outfit.neck]}
            {mood === 'think' && <path d="M24 52Q36 46 14 30" fill="none" stroke={limb} strokeWidth="12" strokeLinecap="round" />}
        </g>
    );
};
