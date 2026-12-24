import { useId, type ReactNode } from 'react';
import { CritterShape, type CritterKind } from '../../world/Critter';

/* Small hand-drawn scenes for the game cards. All share one 200 x 125 stage, one palette and the same faces. */

const C = {
    ink: '#26304f', white: '#ffffff',
    red: '#f0565b', redD: '#c5363f',
    orange: '#ff9a3d', orangeD: '#d9741a',
    yellow: '#ffd04a', yellowD: '#e0a21c',
    green: '#4cc27a', greenD: '#2c9157',
    blue: '#4d9bf5', blueD: '#2467c4',
    violet: '#9d7bea', violetD: '#6f4cc0',
    pink: '#ff9fbd', wood: '#c98a52', woodD: '#8f5a2e',
};

const Face = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle cx="-7" cy="0" r="3" fill={C.ink} /><circle cx="7" cy="0" r="3" fill={C.ink} />
        <circle cx="-6" cy="-1" r="1" fill="#fff" /><circle cx="8" cy="-1" r="1" fill="#fff" />
        <path d="M-4 4q4 5 8 0" fill="none" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
        <circle cx="-12" cy="5" r="2.6" fill={C.pink} opacity=".75" /><circle cx="12" cy="5" r="2.6" fill={C.pink} opacity=".75" />
    </g>
);

const Txt = ({ x, y, size = 20, fill = C.ink, children }: { x: number; y: number; size?: number; fill?: string; children: ReactNode }) => (
    <text x={x} y={y} fontSize={size} fill={fill} fontWeight="900" textAnchor="middle" dominantBaseline="central">{children}</text>
);

const Cloud = ({ x, y, s = 1, o = 0.9 }: { x: number; y: number; s?: number; o?: number }) => (
    <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#fff" d="M-18 8a8 8 0 0 1 1-16 12 12 0 0 1 22-3 9 9 0 0 1 12 9 5 5 0 0 1-1 10z" />
);

const Hills = ({ a = '#9bdc9f', b = '#74c985' }: { a?: string; b?: string }) => (
    <><path d="M0 98q50-28 105-6t95-10v43H0z" fill={a} /><path d="M0 112q60-18 120-4t80-6v23H0z" fill={b} /></>
);

const Star = ({ x, y, s = 1, fill = C.yellow }: { x: number; y: number; s?: number; fill?: string }) => (
    <path transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke={fill} strokeWidth="2" strokeLinejoin="round" d="M0-10 3-3 10-3 4.500 2 6.500 9 0 5-6.500 9-4.500 2-10-3-3-3z" />
);

const Apple = ({ x, y, s = 1, c = C.red, d = C.redD, face = false }: { x: number; y: number; s?: number; c?: string; d?: string; face?: boolean }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0-14q1-8 6-11" fill="none" stroke={C.woodD} strokeWidth="3.500" strokeLinecap="round" />
        <path d="M4-19q10-9 16-1-8 8-16 1z" fill={C.green} />
        <path d="M0-13c-9-7-22-1-22 13C-22 14-10 23 0 18c10 5 22-4 22-18C22-14 9-20 0-13z" fill={c} />
        <path d="M22 0c0 14-12 23-22 18 12 0 18-10 17-24 3 1 5 3 5 6z" fill={d} opacity=".6" />
        <ellipse cx="-12" cy="-4" rx="3" ry="5" fill="#fff" opacity=".5" transform="rotate(20 -12 -4)" />
        {face && <Face x={0} y={1} />}
    </g>
);

/** Chunky plus, minus or times sign with a face */
const Sign = ({ x, y, kind, c, d, s = 1 }: { x: number; y: number; kind: '+' | '-' | 'x'; c: string; d: string; s?: number }) => {
    const p = kind === '-' ? 'M-20 0H20' : 'M-20 0H20M0-20V20';
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <g transform={kind === 'x' ? 'rotate(45)' : undefined} fill="none" strokeWidth="19" strokeLinecap="round">
                <path d={p} stroke={d} transform={kind === 'x' ? 'translate(3 3)' : 'translate(0 4)'} /><path d={p} stroke={c} />
            </g>
            <Face x={0} y={0} s={0.95} />
        </g>
    );
};

const Clock = ({ x, y, r, h, m, face = false, rim = C.red, rimD = C.redD }: { x: number; y: number; r: number; h: number; m: number; face?: boolean; rim?: string; rimD?: string }) => (
    <g transform={`translate(${x} ${y})`}>
        <circle cy="3" r={r + 6} fill={rimD} /><circle r={r + 6} fill={rim} /><circle r={r} fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M0 ${-r + 3}v${i % 3 ? 2 : 5}`} stroke={C.ink} strokeWidth={i % 3 ? 1.5 : 2.5} strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
        {face && <Face x={0} y={r * 0.42} s={r / 40} />}
        <path d={`M0 0V${-r * 0.5}`} stroke={C.red} strokeWidth="4.500" strokeLinecap="round" transform={`rotate(${h})`} />
        <path d={`M0 0V${-r * 0.72}`} stroke={C.blueD} strokeWidth="3.500" strokeLinecap="round" transform={`rotate(${m})`} />
        <circle r="3.500" fill={C.ink} />
    </g>
);

const Block = ({ x, y, w = 44, h = 44, c, d, r = 0, children, size = 22 }: { x: number; y: number; w?: number; h?: number; c: string; d: string; r?: number; children?: ReactNode; size?: number }) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x={-w / 2} y={-h / 2 + 5} width={w} height={h} rx="9" fill={d} /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="9" fill={c} />
        <Txt x={0} y={1} size={size} fill="#fff">{children}</Txt>
    </g>
);

const Pencil = ({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <path d="M0 0-7-14H7z" fill="#ffe2bd" /><path d="M0 0-2.500-5h5z" fill={C.ink} />
        <path d="M-7-14h14v-38H-7z" fill={C.yellow} /><path d="M2-14h5v-38H2z" fill={C.yellowD} />
        <path d="M-7-52h14v-5H-7z" fill="#c6d0df" /><path d="M-7-57h14v-4a5 5 0 0 0-5-5h-4a5 5 0 0 0-5 5z" fill={C.pink} />
    </g>
);

const Bubble = ({ x, y, w, h, fill = '#fff', left = true, children }: { x: number; y: number; w: number; h: number; fill?: string; left?: boolean; children?: ReactNode }) => (
    <g transform={`translate(${x} ${y})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="13" fill={fill} />
        <path d={left ? `M${-w / 2 + 10} ${h / 2 - 5}l-6 16 20-12z` : `M${w / 2 - 10} ${h / 2 - 5}l6 16-20-12z`} fill={fill} />
        {children}
    </g>
);

const Book = ({ x, y, s = 1, c = C.blue }: { x: number; y: number; s?: number; c?: string }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-40-10Q-20-18 0-8 20-18 40-10V20Q20 12 0 22-20 12-40 20z" fill={c} />
        <path d="M-35-14Q-17-21 0-10V16Q-17 7-35 14z" fill="#fff" /><path d="M35-14Q17-21 0-10V16Q17 7 35 14z" fill="#eef3fa" />
        <path d="M-28-7q12-4 21 1M-28 0q12-4 21 1M28-7q-12-4-21 1M28 0q-12-4-21 1" fill="none" stroke="#b9c6da" strokeWidth="2.500" strokeLinecap="round" />
    </g>
);

const Mouse = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M18 14q18 4 16-12" fill="none" stroke={C.pink} strokeWidth="3" strokeLinecap="round" />
        <circle cx="-13" cy="-15" r="10" fill="#a9b3c6" /><circle cx="13" cy="-15" r="10" fill="#a9b3c6" />
        <circle cx="-13" cy="-15" r="6" fill={C.pink} /><circle cx="13" cy="-15" r="6" fill={C.pink} />
        <path d="M-20 18c-4-34 44-34 40 0z" fill="#bcc5d5" /><Face x={0} y={1} /><circle cy="4" r="2.200" fill={C.redD} />
    </g>
);

const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-5 0-3-28H3L5 0z" fill={C.woodD} />
        <circle cx="-15" cy="-34" r="16" fill={C.greenD} /><circle cx="15" cy="-34" r="16" fill={C.greenD} /><circle cy="-46" r="21" fill={C.green} />
        <circle cx="-9" cy="-30" r="13" fill={C.green} /><circle cx="10" cy="-31" r="12" fill={C.green} />
    </g>
);

const House = ({ x, y, c, roof, label }: { x: number; y: number; c: string; roof: string; label?: string }) => (
    <g transform={`translate(${x} ${y})`}>
        <path d="M-22 0h44v36h-44z" fill={c} /><path d="M-29 2 0-25 29 2z" fill={roof} stroke={roof} strokeWidth="5" strokeLinejoin="round" />
        {label
            ? <><rect x="-18" y="8" width="36" height="19" rx="6" fill="#fff" /><Txt x={0} y={18} size={14} fill={roof}>{label}</Txt></>
            : <><path d="M-6 36V18a6 6 0 0 1 12 0v18z" fill={C.woodD} /><rect x="-18" y="9" width="9" height="9" rx="2" fill="#cdeaff" /><rect x="9" y="9" width="9" height="9" rx="2" fill="#cdeaff" /></>}
    </g>
);

const Bird = ({ x, y, flip = false, c, d }: { x: number; y: number; flip?: boolean; c: string; d: string }) => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
        <path d="M-6 24v8M6 24v8" stroke={C.orangeD} strokeWidth="3.500" strokeLinecap="round" />
        <path d="M-4-24q-6-8-1-12 2 4 5 4 3-4 7-2-1 6-6 10z" fill={d} />
        <ellipse rx="25" ry="26" fill={c} /><ellipse cx="4" cy="10" rx="14" ry="13" fill="#fff" opacity=".65" />
        <path d="M-22-2q-10 12 0 20 12-4 9-16z" fill={d} />
        <circle cx="0" cy="-7" r="3.200" fill={C.ink} /><circle cx="15" cy="-7" r="3.200" fill={C.ink} /><path d="M4-2h10l-5 8z" fill={C.orange} stroke={C.orange} strokeWidth="2" strokeLinejoin="round" />
    </g>
);

const Cat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-22 30c-4-22 6-24 22-24s26 2 22 24z" fill={C.orangeD} />
        <path d="M-22-6-20-28-6-19H6L20-28 22-6z" fill={C.orange} stroke={C.orange} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cy="-2" rx="25" ry="20" fill={C.orange} /><path d="M-4-20h8l-4 9zM-10-19l3 7M10-19l-3 7" fill={C.orangeD} stroke={C.orangeD} strokeWidth="2" strokeLinecap="round" />
        <Face x={0} y={-2} s={1.1} />
    </g>
);

const NIGHT = ['#2c3a7d', '#6f63c4'];

/** [sky top, sky bottom, drawing] */
type Scene = [string, string, ReactNode];
const SCENES: Record<string, Scene> = {
    '/game/addition': ['#bfe6ff', '#eaf8ff', <>
        <Cloud x={34} y={26} s={0.8} /><Cloud x={166} y={20} s={0.6} /><Hills />
        <Apple x={42} y={78} face /><Sign x={100} y={68} kind="+" c={C.blue} d={C.blueD} /><Apple x={158} y={78} c="#9ed64f" d="#6aa82a" face />
    </>],
    '/game/subtraction': ['#ffd9c2', '#fff3e6', <>
        <Cloud x={40} y={98} /><Cloud x={150} y={106} s={1.2} />
        {([[44, 48, C.red, C.redD], [76, 38, C.yellow, C.yellowD], [170, 26, C.violet, C.violetD]] as const).map(([x, y, c, d]) => (
            <g key={x}><path d={`M${x} ${y + 22}Q${x - 6} ${y + 40} ${x > 100 ? x - 4 : 60} ${y > 30 ? 104 : 62}`} fill="none" stroke={C.ink} strokeWidth="1.500" opacity=".5" /><path d={`M${x - 4} ${y + 26}h8l-4-7z`} fill={d} /><ellipse cx={x} cy={y} rx="17" ry="21" fill={c} /><ellipse cx={x - 7} cy={y - 8} rx="3" ry="6" fill="#fff" opacity=".6" /></g>
        ))}
        <Sign x={124} y={72} kind="-" c={C.orange} d={C.orangeD} s={1.1} />
    </>],
    '/game/manual': ['#d6f3d9', '#f3fcf0', <>
        <Cloud x={100} y={24} s={0.8} /><Hills />
        <path d="M100 82 84 108h32z" fill={C.woodD} stroke={C.woodD} strokeWidth="4" strokeLinejoin="round" /><path d="M30 92 170 72" stroke={C.wood} strokeWidth="9" strokeLinecap="round" />
        <Sign x={50} y={57} kind="+" c={C.green} d={C.greenD} /><Sign x={148} y={58} kind="-" c={C.red} d={C.redD} />
    </>],
    '/game/multiplication': ['#ffe3a6', '#fff6dd', <>
        <rect x="14" y="20" width="106" height="88" rx="14" fill={C.woodD} /><rect x="14" y="16" width="106" height="88" rx="14" fill={C.wood} />
        {[36, 60, 84].map(y => [32, 55, 78, 101].map(x => (
            <g key={`${x}${y}`}><circle cx={x} cy={y + 1.5} r="10" fill="#b8763a" /><circle cx={x} cy={y} r="10" fill="#f0bf7a" /><circle cx={x - 4} cy={y - 3} r="1.900" fill={C.woodD} /><circle cx={x + 4} cy={y - 1} r="1.900" fill={C.woodD} /><circle cx={x - 1} cy={y + 5} r="1.900" fill={C.woodD} /></g>
        )))}
        <Sign x={160} y={62} kind="x" c={C.violet} d={C.violetD} s={1.05} />
    </>],
    '/game/verticalAddition': ['#cfe3ff', '#eef5ff', <>
        <g transform="rotate(-4 88 64)"><rect x="42" y="12" width="92" height="106" rx="8" fill="#a9c4ea" /><rect x="42" y="8" width="92" height="106" rx="8" fill="#fff" />
            <path d="M42 26h92M42 44h92M42 62h92M42 80h92M42 98h92M60 8v106M78 8v106M96 8v106M114 8v106" stroke="#d8e5f6" strokeWidth="1.200" />
            <Txt x={96} y={32} size={26}>2 4</Txt><Txt x={96} y={58} size={26}>1 3</Txt><Txt x={62} y={57} size={26} fill={C.blueD}>+</Txt>
            <path d="M54 75h68" stroke={C.ink} strokeWidth="3.500" strokeLinecap="round" /><Txt x={96} y={93} size={26} fill={C.greenD}>3 7</Txt></g>
        <Pencil x={142} y={100} r={32} s={1.1} />
    </>],
    '/game/verticalSubtraction': ['#ffd9d0', '#fff1ea', <>
        <path d="M62 100 50 124M138 100l12 24" stroke={C.woodD} strokeWidth="7" strokeLinecap="round" />
        <rect x="32" y="8" width="136" height="100" rx="9" fill={C.wood} /><rect x="40" y="16" width="120" height="84" rx="5" fill="#2f6b57" />
        <Txt x={112} y={33} size={25} fill="#fff">4 8</Txt><Txt x={112} y={57} size={25} fill="#fff">1 5</Txt><Txt x={76} y={56} size={25} fill={C.yellow}>−</Txt>
        <path d="M66 71h70" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><Txt x={112} y={86} size={25} fill={C.yellow}>3 3</Txt>
        <rect x="56" y="101" width="22" height="6" rx="3" fill="#fff" />
    </>],
    '/clock': ['#c9efe9', '#effbf8', <>
        <ellipse cx="100" cy="114" rx="62" ry="7" fill="#9fd8cd" />
        <path d="M78 98 68 113M122 98l10 15" stroke={C.redD} strokeWidth="8" strokeLinecap="round" />
        <path d="M54 34a18 18 0 0 1 26-18zM146 34a18 18 0 0 0-26-18z" fill={C.yellow} stroke={C.yellowD} strokeWidth="3" strokeLinejoin="round" />
        <Clock x={100} y={63} r={39} h={305} m={60} face />
        <path d="M34 48q-7 9-2 20M166 48q7 9 2 20" fill="none" stroke={C.orange} strokeWidth="4" strokeLinecap="round" />
    </>],
    '/clock-words': ['#e4dbff', '#f7f3ff', <>
        <Clock x={62} y={66} r={36} h={315} m={180} rim={C.violet} rimD={C.violetD} />
        <Bubble x={148} y={48} w={82} h={44}><Txt x={0} y={0} size={18} fill={C.violetD}>halb elf</Txt></Bubble>
        <Star x={124} y={98} s={0.8} /><Star x={170} y={96} s={1.1} />
    </>],
    '/clock-dual': ['#ffe08a', '#fff4cf', <>
        <path d="M100 0h100v125H100z" fill="#34428c" />
        <circle cx="30" cy="30" r="14" fill={C.orange} />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M30 10V5" stroke={C.orange} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45} 30 30)`} />)}
        <path d="M176 18a16 16 0 1 0 8 26 18 18 0 0 1-8-26z" fill="#ffe79a" /><Star x={148} y={18} s={0.45} /><Star x={184} y={76} s={0.5} /><Star x={160} y={104} s={0.4} />
        <Cloud x={34} y={102} /><Clock x={100} y={66} r={36} h={30} m={0} rim={C.blue} rimD={C.blueD} />
    </>],
    '/comparison': ['#bdeedd', '#eafaf3', <>
        <path d="M0 96q25-8 50 0t50 0 50 0 50 0v29H0z" fill="#6cc3e8" />
        <path d="M8 86q0-38 40-42l54-28q9-3 10 6L70 64l46 34q2 10-9 9L38 106Q8 106 8 86z" fill={C.green} />
        <path d="M70 64l46 34q2 10-9 9L38 106q-14 0-22-6 34 2 54-36z" fill={C.greenD} />
        {[[103, 31], [92, 42], [81, 53]].map(([x, y]) => <path key={x} d={`M${x + 4} ${y - 4}l-8 8 11 2z`} fill="#fff" />)}{[[84, 74], [96, 83], [108, 92]].map(([x, y]) => <path key={x} d={`M${x - 4} ${y - 3}l8 6 1-11z`} fill="#fff" />)}
        <circle cx="52" cy="42" r="11" fill={C.green} /><circle cx="54" cy="41" r="7" fill="#fff" /><circle cx="56" cy="41" r="3.500" fill={C.ink} /><circle cx="24" cy="80" r="4" fill={C.pink} opacity=".7" />
        {([[136, 44], [166, 34], [150, 66], [180, 60]] as const).map(([x, y]) => <g key={x}><path d={`M${x + 8} ${y}l9-7v14z`} fill={C.orangeD} /><ellipse cx={x} cy={y} rx="11" ry="8" fill={C.orange} /><circle cx={x - 5} cy={y - 1} r="1.800" fill={C.ink} /></g>)}
    </>],
    '/sequence': ['#fff0a8', '#fffbe2', <>
        <Hills a="#c5e59a" b="#a4d576" />
        <path d="M22 88q18-44 40-8t40 0 40-10 22-28" fill="none" stroke={C.greenD} strokeWidth="27" strokeLinecap="round" transform="translate(0 4)" /><path d="M22 88q18-44 40-8t40 0 40-10 22-28" fill="none" stroke={C.green} strokeWidth="27" strokeLinecap="round" />
        <Txt x={36} y={67} size={19} fill="#fff">2</Txt><Txt x={74} y={92} size={19} fill="#fff">4</Txt><Txt x={109} y={72} size={19} fill="#fff">6</Txt>
        <path d="M185 42q10 0 12-5M191 41l6 5" fill="none" stroke={C.red} strokeWidth="2.500" strokeLinecap="round" /><circle cx="166" cy="37" r="21" fill={C.green} /><Face x={166} y={35} s={1.1} />
    </>],
    '/bridge': ['#c5e4ff', '#eef8ff', <>
        <Cloud x={50} y={22} s={0.8} /><Cloud x={138} y={30} />
        <path d="M0 102q25-7 50 0t50 0 50 0 50 0v23H0z" fill="#5bb1ea" /><path d="M0 68h40l10 57H0zM200 68h-40l-10 57h50z" fill={C.wood} /><path d="M0 60h42v13H0zM158 60h42v13h-42z" fill={C.green} />
        <path d="M40 70q60 26 120 0" fill="none" stroke={C.woodD} strokeWidth="10" /><path d="M40 70q60 26 120 0" fill="none" stroke={C.yellow} strokeWidth="7" strokeDasharray="11 3" />
        <path d="M40 46q60 26 120 0M42 42v30M70 56v24M100 59v26M130 56v24M158 42v30" fill="none" stroke={C.woodD} strokeWidth="3" strokeLinecap="round" />
        <Cat x={92} y={50} s={0.8} /><path d="M182 60V26" stroke={C.woodD} strokeWidth="3.500" strokeLinecap="round" /><path d="M182 26l-22 8 22 8z" fill={C.red} />
    </>],
    '/sequence-memory': ['#ffd3e4', '#fff0f6', <>
        {([[46, 66, -9, C.blue, C.blueD], [100, 58, 0, C.white, '#e3bfd0'], [154, 66, 9, C.white, '#e3bfd0']] as const).map(([x, y, r, c, d]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-23" y="-31" width="46" height="66" rx="9" fill={d} /><rect x="-23" y="-34" width="46" height="66" rx="9" fill={c} /></g>
        ))}
        <Txt x={45} y={65} size={34} fill="#fff">?</Txt><Star x={100} y={57} s={1.5} /><path d="M154 82c-26-16-15-32-4-27 3 1 4 4 4 4s2-3 5-4c10-4 20 11-5 27z" fill={C.red} transform="rotate(9 154 66)" />
        <Star x={74} y={16} s={0.5} fill={C.violet} /><Star x={130} y={108} s={0.5} fill={C.violet} />
    </>],
    '/artikel': ['#cdeaff', '#f0f9ff', <>
        <Cloud x={70} y={18} s={0.6} /><Cloud x={134} y={16} s={0.5} /><Hills />
        <House x={36} y={64} c="#a9cdfb" roof={C.blueD} label="der" /><House x={100} y={58} c="#ffb9bb" roof={C.redD} label="die" /><House x={164} y={64} c="#b0e5c3" roof={C.greenD} label="das" />
    </>],
    '/wortarten': ['#ffe9bd', '#fff8e8', <>
        <Apple x={38} y={34} s={0.8} /><path d="M92 46q14-26 22-10M98 26l14 6-6 14 14 6" fill="none" stroke={C.redD} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="110" cy="17" r="7" fill={C.redD} /><Star x={164} y={34} s={1.6} />
        {([[36, C.blue, C.blueD, 'Nomen'], [100, C.red, C.redD, 'Verb'], [164, C.orange, C.orangeD, 'Adjektiv']] as const).map(([x, c, d, t]) => (
            <g key={x}><path d={`M${x - 29} 64h58l-5 48h-48z`} fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" /><rect x={x - 32} y="60" width="64" height="11" rx="5" fill={d} /><Txt x={x} y={91} size={t.length > 6 ? 11.5 : 13.5} fill="#fff">{t}</Txt></g>
        ))}
    </>],
    '/matching/antonyms': ['#d7ecc6', '#f5fbee', <>
        <Hills /><path d="M36 106V82h70v24" fill="none" stroke="#7f90b5" strokeWidth="19" />
        <ellipse cx="74" cy="64" rx="48" ry="34" fill="#9badd0" /><path d="M26 56q-12 8-8 22" fill="none" stroke="#7f90b5" strokeWidth="4" strokeLinecap="round" />
        <path d="M122 60q24 14 12 44" fill="none" stroke="#9badd0" strokeWidth="13" strokeLinecap="round" /><circle cx="108" cy="50" r="27" fill="#9badd0" /><ellipse cx="86" cy="50" rx="16" ry="23" fill="#7f90b5" /><ellipse cx="87" cy="51" rx="10" ry="16" fill={C.pink} opacity=".7" /><Face x={114} y={48} s={1.05} />
        <Mouse x={168} y={99} s={0.6} />
    </>],
    '/matching/synonyms': ['#ffe0ea', '#fff5f8', <>
        <path d="M12 98q90 12 176-4" fill="none" stroke={C.woodD} strokeWidth="8" strokeLinecap="round" /><path d="M168 96q14-14 22-10-2 12-22 10z" fill={C.green} /><path d="M20 99Q8 88 4 94q4 10 16 5z" fill={C.green} />
        <Bird x={62} y={66} c={C.blue} d={C.blueD} /><Bird x={138} y={66} flip c={C.blue} d={C.blueD} />
        <path d="M100 38c-22-14-11-28-3-22 2 1 3 3 3 3s1-2 3-3c8-6 19 8-3 22z" fill={C.red} />
    </>],
    '/rhyme': ['#d9e3ff', '#f3f6ff', <>
        <Hills /><House x={54} y={64} c="#ffd98a" roof={C.redD} /><Mouse x={136} y={84} s={1.05} />
        <g transform="translate(142 74)"><circle r="31" fill="#fff" opacity=".28" /><circle r="31" fill="none" stroke={C.ink} strokeWidth="6" /><path d="M23 23 42 42" stroke={C.woodD} strokeWidth="10" strokeLinecap="round" /></g>
        <Txt x={98} y={26} size={24} fill={C.violetD}>♪</Txt><Txt x={174} y={20} size={18} fill={C.violetD}>♫</Txt>
    </>],
    '/gap': ['#ccefe0', '#f0fbf6', <>
        <rect x="16" y="24" width="168" height="82" rx="13" fill="#a3d9c2" /><rect x="16" y="20" width="168" height="82" rx="13" fill="#fff" />
        <path d="M30 48h50M30 80h84" stroke="#c9d5e6" strokeWidth="9" strokeLinecap="round" /><rect x="90" y="35" width="50" height="25" rx="7" fill="#ffecec" stroke={C.red} strokeWidth="3" strokeDasharray="6 4" /><path d="M150 48h20" stroke="#c9d5e6" strokeWidth="9" strokeLinecap="round" />
        <Pencil x={118} y={60} r={36} s={1.05} />
    </>],
    '/unscramble': ['#e0f4b8', '#f8fde9', <>
        <Block x={62} y={42} w={32} h={32} c={C.red} d={C.redD} r={-16}>S</Block><Block x={98} y={27} w={32} h={32} c={C.blue} d={C.blueD} r={8}>A</Block><Block x={134} y={42} w={32} h={32} c={C.orange} d={C.orangeD} r={18}>T</Block>
        <path d="M42 66q8-22 24-8 12-18 30-4 20-16 32 3 22-10 30 9z" fill={C.green} />
        <path d="M30 66h140q-4 46-46 50H76q-42-4-46-50z" fill={C.violetD} /><path d="M30 64h140q-4 40-46 44H76q-42-4-46-44z" fill={C.violet} /><Face x={100} y={84} s={1.2} />
    </>],
    '/image-match': ['#cfe0ff', '#f0f5ff', <>
        <g transform="rotate(-6 60 62)"><rect x="24" y="22" width="70" height="86" rx="11" fill="#a9c0ea" /><rect x="24" y="18" width="70" height="86" rx="11" fill="#fff" /><Apple x={59} y={64} s={1.1} /></g>
        <g transform="rotate(6 140 62)"><rect x="106" y="22" width="70" height="86" rx="11" fill="#a9c0ea" /><rect x="106" y="18" width="70" height="86" rx="11" fill="#fff" /><Txt x={141} y={61} size={21} fill={C.redD}>Apfel</Txt></g>
        <circle cx="100" cy="64" r="14" fill={C.green} /><path d="m93 64 5 6 9-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>],
    '/syllables-train': ['#c4e9ff', '#eff9ff', <>
        <Cloud x={148} y={22} s={0.8} /><Cloud x={102} y={34} s={0.5} /><Hills /><path d="M0 108h200" stroke={C.woodD} strokeWidth="5" />
        <path d="M68 86h70" stroke={C.ink} strokeWidth="5" /><Block x={110} y={78} w={48} h={34} c={C.orange} d={C.orangeD} size={19}>Ap</Block><Block x={166} y={78} w={48} h={34} c={C.green} d={C.greenD} size={19}>fel</Block>
        <path d="M46 48h32v48H46z" fill={C.redD} /><rect x="41" y="41" width="42" height="9" rx="4" fill={C.ink} /><rect x="52" y="55" width="20" height="16" rx="4" fill="#cdeaff" /><path d="M50 66H20a10 10 0 0 0-10 10v20h40z" fill={C.red} /><path d="M20 66V46h12v20zM16 42h20v7H16z" fill={C.ink} /><Face x={28} y={78} s={0.85} />
        {[20, 42, 66, 98, 122, 154, 178].map(x => <g key={x}><circle cx={x} cy="100" r="8.500" fill={C.ink} /><circle cx={x} cy="100" r="3.500" fill={C.yellow} /></g>)}
    </>],
    '/syllables': ['#ffe2b8', '#fff7ea', <>
        <ellipse cx="100" cy="112" rx="78" ry="7" fill="#f0c98c" />
        <Block x={58} y={84} w={50} h={48} c={C.red} d={C.redD} size={25}>Ma</Block><Block x={142} y={84} w={50} h={48} c={C.blue} d={C.blueD} size={25}>Lo</Block><Block x={100} y={36} w={50} h={48} c={C.green} d={C.greenD} r={-5} size={25}>Wi</Block>
        <Star x={34} y={30} s={0.8} /><Star x={166} y={28} s={0.7} />
    </>],
    '/words': ['#c6ecff', '#f0faff', <>
        <Cloud x={164} y={30} s={0.9} /><Hills />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d="M64 12V4" stroke={C.orange} strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 36} 64 48)`} />)}<circle cx="64" cy="48" r="29" fill={C.yellow} /><Face x={64} y={47} s={1.4} />
        <Block x={118} y={86} w={48} h={34} c={C.orange} d={C.orangeD} size={19}>Son</Block><Block x={168} y={86} w={42} h={34} c={C.violet} d={C.violetD} size={19}>ne</Block>
    </>],
    '/phrases': ['#d5f0dc', '#f3fbf4', <>
        <Hills /><Cat x={52} y={80} s={1.2} /><Bubble x={134} y={42} w={104} h={50}><path d="M-38-8h76M-38 8h46" stroke="#b7c5d9" strokeWidth="7" strokeLinecap="round" /><path d="M-38-8h26" stroke={C.green} strokeWidth="7" strokeLinecap="round" /></Bubble>
    </>],
    '/extended-sentences': ['#d6f5cf', '#f5fdf1', <>
        <Cloud x={42} y={26} s={0.7} /><Hills /><Book x={100} y={94} s={1.2} c={C.greenD} />
        <path d="M100 82V46" stroke={C.greenD} strokeWidth="5" strokeLinecap="round" /><path d="M100 58Q72 60 68 34q28-3 32 24zM100 50q2-28 32-26 0 26-32 26z" fill={C.green} />
    </>],
    '/sentences': ['#c9f0ec', '#effbfa', <>
        <Cloud x={160} y={24} s={0.7} /><Hills />
        {([[52, 74, C.red], [148, 70, C.violet], [100, 40, C.yellow]] as const).map(([x, y, c]) => <g key={x}><path d={`M${x} ${y}V104`} stroke={C.greenD} strokeWidth="5" /><path d={`M${x} ${y + 26}q14-14 20-6-4 12-20 6z`} fill={C.green} />{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={x} cy={y - 11} r="8.500" fill={c} transform={`rotate(${a} ${x} ${y})`} />)}<circle cx={x} cy={y} r="7" fill="#fff" /></g>)}
        <Book x={100} y={102} c={C.greenD} />
    </>],
    '/lola-level-2': ['#ffe8b0', '#fff9e6', <>
        <circle cx="34" cy="28" r="13" fill={C.orange} opacity=".85" /><Hills /><Tree x={124} y={108} s={1.45} />
        <circle cx="106" cy="48" r="5" fill={C.red} /><circle cx="140" cy="40" r="5" fill={C.red} /><circle cx="128" cy="62" r="5" fill={C.red} /><Book x={54} y={98} s={0.9} c={C.red} />
    </>],
    '/lola-level-3': ['#cfdcff', '#f1f4ff', <>
        <path d="M8 108 62 40l34 44z" fill="#a7b4dd" /><path d="M40 112 112 18l72 94z" fill="#7d8dc4" /><path d="M112 18 88 50l12 8 11-8 12 9 14-8z" fill="#fff" />
        <Hills /><path d="M112 20V4" stroke={C.ink} strokeWidth="3" strokeLinecap="round" /><path d="M112 3l20 6-20 7z" fill={C.red} /><Book x={52} y={102} s={0.85} c={C.violet} />
    </>],
    '/lola-level-4': [NIGHT[0], NIGHT[1], <>
        <Star x={30} y={24} s={0.6} /><Star x={64} y={60} s={0.4} /><Star x={170} y={88} s={0.6} /><Star x={128} y={16} s={0.4} /><circle cx="168" cy="32" r="17" fill="#ffb7a0" /><ellipse cx="168" cy="33" rx="27" ry="6" fill="none" stroke={C.yellow} strokeWidth="3.500" transform="rotate(-18 168 33)" />
        <g transform="translate(98 60) rotate(32)"><path d="M-9 34h18L0 58z" fill={C.orange} /><path d="M-5 34H5L0 48z" fill={C.yellow} /><path d="M-15 8-27 32l14-4zM15 8l12 24-14-4z" fill={C.redD} /><path d="M0-46c22 18 20 56 13 78h-26C-20 10-22-28 0-46z" fill="#fff" /><path d="M0-46c8 6 13 15 15 25h-30c2-10 7-19 15-25z" fill={C.red} /><circle cy="-4" r="9" fill={C.blueD} /><circle cy="-4" r="6.500" fill="#bfe6ff" /></g>
        <Book x={42} y={102} s={0.8} c={C.red} />
    </>],
    '/elsa-anna': ['#8ec5f5', '#dff3ff', <>
        <path d="M0 104 34 66l22 24 20-16 124 30v21H0z" fill="#b4dcf7" />
        <path d="M66 50h20v56H66zM114 50h20v56h-20zM84 62h32v44H84z" fill="#eaf7ff" /><path d="M92 34h16v34H92z" fill="#fff" /><path d="M62 52l14-28 14 28zM110 52l14-28 14 28zM88 36l12-30 12 30z" fill="#5b8fe0" /><path d="M92 106V90a8 8 0 0 1 16 0v16z" fill="#5b8fe0" /><path d="M73 62h6v11h-6zM121 62h6v11h-6zM97 46h6v10h-6z" fill="#8ec5f5" />
        <path d="M0 108q60-12 110-2t90-6v25H0z" fill="#fff" />
        {([[28, 32, 1], [172, 38, 1.2], [152, 82, 0.7], [44, 76, 0.7], [150, 14, 0.6]] as const).map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0-10V10M-9-5 9 5M-9 5 9-5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />)}
    </>],
};

/** One animal and the things it plays with: [animal, sky, ground, objects] */
const BUDDIES: Record<string, [CritterKind, string, string, string]> = {
    'teilen': ['bear', '#ffe9c9', '#e8b87a', '🍕🍰'], 'verdoppeln': ['rabbit', '#ffe0ea', '#8fd6a0', '🥕🥕'], 'sachaufgaben': ['mouse', '#d8efff', '#8fd6a0', '🧺🍎'],
    'zehnerfreunde': ['panda', '#fff0c4', '#f4b860', '🤝🔟'], 'fehlende-zahl': ['owl', '#e8dcff', '#a98be0', '❓🔢'], 'rechenkette': ['pig', '#d6f3ea', '#6fcbb0', '🔗➕'], 'rechenzeichen': ['dragon', '#ffe3d1', '#f0965f', '🪄✖️'],
    'geld': ['pig', '#fff0c4', '#e9b949', '💶🪙'], 'kalender': ['cat', '#d8efff', '#74b6ee', '📅🌤️'], 'masse': ['koala', '#e2f7d8', '#7cc97f', '📏⚖️'], 'formen': ['frog', '#e8dcff', '#9d7bea', '🔺🔵'],
    'blitzblick': ['owl', '#d8efff', '#4d9bf5', '👀🎲'], 'nachbarzahlen': ['mouse', '#ffe0ea', '#f08fae', '🏠🏡'], 'zahlenstrahl': ['penguin', '#dff6ff', '#9cc8ff', '📍🏁'], 'stellenwert': ['bear', '#ffe9c9', '#e8b87a', '🧱🧮'], 'zahlwoerter': ['frog', '#fff0c4', '#8fd6a0', '💬🔢'], 'zahlen-ordnen': ['koala', '#d6f3ea', '#5fcfc0', '🪜🥇'], 'gerade': ['panda', '#e2f7d8', '#7cc97f', '⚖️🧦'], 'muster': ['cat', '#ffe0ea', '#f7a8c0', '🔴🔵'],
    'mehrzahl': ['rabbit', '#fff0c4', '#8fd6a0', '🥚🐣'], 'verben': ['frog', '#d8efff', '#7cc97f', '🏃⚽'], 'vergangenheit': ['dragon', '#ffe9c9', '#d9a066', '⏳🦕'], 'steigern': ['bear', '#dff6ff', '#8fd6a0', '🌱🌳'],
    'satzbau': ['mouse', '#ffe3d1', '#f0965f', '🧩✏️'], 'satzzeichen': ['penguin', '#e8dcff', '#b79cf0', '❓❗'], 'gross-klein': ['koala', '#ffe0ea', '#f08fae', '🔠🔡'], 'rechtschreiben': ['owl', '#e2f7d8', '#7cc97f', '📝✅'], 'fehlende-laute': ['hedgehog', '#fff0c4', '#f4b860', '🔍🐝'], 'anlaute': ['pig', '#d8efff', '#74b6ee', '👂🅰️'], 'abc': ['cat', '#d6f3ea', '#6fcbb0', '🔤📖'], 'wort-baumeister': ['bear', '#dff6ff', '#e8b87a', '🏗️🧱'], 'passt-nicht': ['panda', '#ffe3d1', '#f0965f', '🔎🍌'],
    'raetsel': ['cat', '#d9d6ff', '#6f63c0', '🕯️❔'], 'stimmt-das': ['frog', '#d6f3ea', '#5fcfc0', '👍👎'], 'geschichten': ['rabbit', '#ffe0ea', '#f7a8c0', '🎬🎈'], 'texte': ['owl', '#e2f7d8', '#5bb98a', '📚🏮'],
    'tiere': ['koala', '#e2f7d8', '#7cc97f', '🐘🦒'], 'natur': ['hedgehog', '#d8efff', '#8fd6a0', '🌻🌧️'], 'koerper': ['bear', '#ffe0ea', '#f7a8c0', '❤️🦷'], 'verkehr': ['penguin', '#dff6ff', '#a9b5c9', '🚦🚲'], 'weltall': ['cat', '#2d3a7c', '#6f63c0', '🚀🪐'], 'deutschland': ['dragon', '#fff0c4', '#8fd6a0', '🏰🥨'], 'englisch': ['mouse', '#d8efff', '#74b6ee', '☂️🫖'], 'englisch-reden': ['pig', '#ffe3d1', '#f0965f', '💬👋'], 'logik': ['owl', '#d6f3ea', '#6fcbb0', '🧠♟️'],
};
const buddyScene = (id: string): Scene | undefined => {
    const buddy = BUDDIES[id.split('/').pop() ?? ''];
    if (!buddy) return undefined;
    const [kind, sky, ground, things] = buddy;
    const [left, right] = Array.from(new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(things), s => s.segment);
    return [sky, '#ffffff', <>
        <Cloud x={36} y={26} s={0.8} o={0.8} /><Cloud x={168} y={20} s={0.6} o={0.8} />
        <path d="M0 98q52-22 104-6t96-8v41H0z" fill={ground} opacity=".55" /><path d="M0 110q60-14 120-3t80-5v23H0z" fill={ground} />
        <g transform="translate(100 60) scale(.58)"><CritterShape kind={kind} mood="happy" /></g>
        <text x="44" y="84" fontSize="38" textAnchor="middle" dominantBaseline="central" transform="rotate(-8 44 84)">{left}</text><text x="158" y="84" fontSize="38" textAnchor="middle" dominantBaseline="central" transform="rotate(8 158 84)">{right}</text>
    </>];
};

const GameArt = ({ id }: { id: string }) => {
    const gradient = useId();
    const scene = SCENES[id] ?? buddyScene(id);
    if (!scene) return null;
    const [top, bottom, drawing] = scene;
    return (
        <svg className="game-art" viewBox="0 0 200 125" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
            <defs><linearGradient id={gradient} x2="0" y2="1"><stop stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient></defs>
            <rect width="200" height="125" fill={`url(#${gradient})`} />
            {drawing}
        </svg>
    );
};

export default GameArt;
