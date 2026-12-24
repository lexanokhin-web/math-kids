import type { ReactNode } from 'react';

/* Each drawing stands on y = 0, is centred on x = 0 and about 84 wide */
const O = { stroke: '#26304f', strokeOpacity: 0.16, strokeWidth: 2 };
const Win = ({ x, y, w = 11, h = 13 }: { x: number; y: number; w?: number; h?: number }) => (
    <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="3" className="win" stroke="#fff" strokeWidth="2.500" /><path d={`M${x} ${y - h / 2}v${h}`} stroke="#fff" strokeWidth="1.500" /></g>
);
const Door = ({ x = 0, w = 14, h = 22, c = '#8a4b1c' }: { x?: number; w?: number; h?: number; c?: string }) => (
    <g><path d={`M${x - w / 2} 0V${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z`} fill={c} /><circle cx={x + w / 4} cy={-h / 2 + 2} r="1.500" fill="#ffd84d" /></g>
);
const Flower = ({ x, y, c }: { x: number; y: number; c: string }) => (
    <g transform={`translate(${x} ${y})`}><path d="M0 0V-9" stroke="#2c9157" strokeWidth="2.500" strokeLinecap="round" /><g transform="translate(0 -12)">{[0, 72, 144, 216, 288].map(a => <circle key={a} cy="-3.500" r="3" fill={c} transform={`rotate(${a})`} />)}<circle r="2.300" fill="#fff3b0" /></g></g>
);

const DRAW: Record<string, ReactNode> = {
    house: <>
        <rect x="18" y="-66" width="10" height="20" rx="2" fill="#c98a52" />
        <rect x="-31" y="-40" width="62" height="40" rx="5" fill="#fff0d6" {...O} />
        <path d="M-41-36Q-38-42-4-70 0-73 4-70 38-42 41-36 42-32 37-32H-37Q-42-32-41-36z" fill="#f0565b" {...O} />
        <circle cy="-48" r="6.500" className="win" stroke="#fff" strokeWidth="2.500" /><Door /><Win x={-20} y={-17} /><Win x={20} y={-17} />
        <circle className="smoke" cx="23" cy="-72" r="4" fill="#fff" />
    </>,
    garden: <>
        <ellipse cy="-6" rx="42" ry="13" fill="#8a5b36" opacity=".45" />
        <Flower x={-30} y={-6} c="#ff6f91" /><Flower x={-17} y={-13} c="#ffd04a" /><Flower x={-5} y={-4} c="#a98be0" /><Flower x={9} y={-14} c="#ff8a4d" /><Flower x={20} y={-4} c="#ff6f91" /><Flower x={32} y={-11} c="#4d9bf5" />
        <path d="M-26-10V-36Q-26-60 0-60T26-36V-10" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><path d="M-26-10V-36Q-26-60 0-60T26-36V-10" fill="none" stroke="#4cc27a" strokeWidth="3" strokeDasharray="3 6" strokeLinecap="round" />
        <g fill="#ff8fb0">{[[-26, -30], [-21, -48], [-7, -59], [9, -59], [22, -47], [26, -29]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.500" />)}</g>
        <path d="M-44 0H44M-40-10V1M-28-10V1M-16-10V1M-4-10V1M8-10V1M20-10V1M32-10V1M41-10V1" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>,
    bakery: <>
        <rect x="-35" y="-46" width="70" height="46" rx="5" fill="#ffe1b0" {...O} /><path d="M-38-46H38L32-62H-32z" fill="#b57a4a" {...O} />
        <g transform="translate(0 -66)"><path d="M-14 6C-26-8-6-16 0-3 6-16 26-8 14 6M-9 5Q0-8 9 5" fill="none" stroke="#c98a2e" strokeWidth="6" strokeLinecap="round" /></g>
        <path d="M-37-42H37V-32a6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0z" fill="#fff" /><path d="M-24.700-42h12.300v10a6 6 0 0 1-12.300 0zM0-42h12.300v10a6 6 0 0 1-12.300 0zM24.700-42H37v10a6 6 0 0 1-12.300 0z" fill="#f0565b" />
        <Door x={-19} /><rect x="-4" y="-23" width="32" height="16" rx="3" className="win" stroke="#fff" strokeWidth="2.500" /><g fill="#c98a52"><ellipse cx="4" cy="-11" rx="5" ry="3.500" /><ellipse cx="13" cy="-11" rx="5" ry="3.500" /><ellipse cx="22" cy="-11" rx="5" ry="3.500" /></g>
    </>,
    pond: <>
        <ellipse cy="-13" rx="43" ry="19" fill="#e6d3a1" /><ellipse cy="-14" rx="38" ry="15" fill="#5cb8ee" /><path d="M-24-18q8-4 16 0M4-8q8-4 16 0" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" opacity=".7" />
        <g fill="#4cc27a"><path d="M-14-11a10 5 0 1 0-4 4z" /><path d="M20-20a9 4.500 0 1 0-3 4z" /></g><g transform="translate(13 -22)"><path d="M0 0Q-9-4-6-10-1-9 0-4 1-9 6-10 9-4 0 0z" fill="#ff8fb0" /></g>
        <path d="M-37-18V-50M-31-14V-42" stroke="#2c9157" strokeWidth="3" strokeLinecap="round" /><rect x="-40" y="-54" width="6" height="14" rx="3" fill="#8a4b1c" /><rect x="-34" y="-46" width="6" height="12" rx="3" fill="#8a4b1c" />
    </>,
    playground: <>
        <path d="M-40 0-31-46-22 0M12-46 20 0" stroke="#9d7bea" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-32-46H12" stroke="#6f4cc0" strokeWidth="5" strokeLinecap="round" />
        <g className="swing"><path d="M-16-46V-14M-2-46V-14" stroke="#26304f" strokeWidth="2" /><rect x="-20" y="-15" width="22" height="5" rx="2.500" fill="#f0565b" /></g>
        <rect x="14" y="-54" width="16" height="8" rx="2" fill="#ffd04a" /><path d="M9-54 22-70 35-54z" fill="#f0565b" /><path d="M29-44Q30-10 46-3" stroke="#4d9bf5" strokeWidth="10" fill="none" strokeLinecap="round" /><path d="M29-44Q30-10 46-3" stroke="#a9d4ff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>,
    library: <>
        <rect x="-37" y="-46" width="74" height="46" rx="4" fill="#efe6ff" {...O} /><path d="M-43-46 0-72 43-46z" fill="#9d7bea" {...O} />
        <g transform="translate(0 -55)"><path d="M0 4Q-7-1-13 2V-7Q-7-10 0-5 7-10 13-7V2Q7-1 0 4z" fill="#fff" stroke="#6f4cc0" strokeWidth="1.500" /></g>
        <g fill="#fff"><rect x="-33" y="-42" width="7" height="42" rx="2" /><rect x="-15" y="-42" width="6" height="42" rx="2" /><rect x="9" y="-42" width="6" height="42" rx="2" /><rect x="26" y="-42" width="7" height="42" rx="2" /></g>
        <Door w={14} h={26} c="#6f4cc0" /><Win x={-20.5} y={-23} w={8} h={18} /><Win x={20.5} y={-23} w={8} h={18} />
    </>,
    icecream: <>
        <path d="M-11-52 0-34 11-52z" fill="#e0a55a" /><circle cx="-6" cy="-57" r="8.500" fill="#ffb3c8" /><circle cx="6" cy="-57" r="8.500" fill="#c4f0d2" /><circle cy="-67" r="8.500" fill="#fff0b8" /><circle cy="-77" r="3.500" fill="#e8454f" />
        <rect x="-33" y="-38" width="66" height="38" rx="6" fill="#c4f0ea" {...O} /><path d="M-37-38H37V-29a6 6 0 0 1-14.800 0 6 6 0 0 1-14.800 0 6 6 0 0 1-14.800 0 6 6 0 0 1-14.800 0 6 6 0 0 1-14.800 0z" fill="#ff9fbd" />
        <rect x="-22" y="-22" width="44" height="12" rx="3" className="win" stroke="#fff" strokeWidth="2.500" /><rect x="-26" y="-10" width="52" height="5" rx="2.500" fill="#fff" />
    </>,
    treehouse: <>
        <path d="M-8 0Q-4-20-8-40H9Q5-20 10 0z" fill="#8f5a2e" /><g fill="#4cc27a"><circle cx="-24" cy="-54" r="19" /><circle cx="24" cy="-54" r="19" /><circle cy="-70" r="21" /></g><g fill="#6fd693" opacity=".8"><circle cx="-26" cy="-59" r="10" /><circle cx="2" cy="-79" r="10" /></g>
        <rect x="-20" y="-56" width="40" height="24" rx="3" fill="#ffd9a0" {...O} /><path d="M-26-55 0-72 26-55z" fill="#d9741a" /><rect x="-27" y="-33" width="54" height="5" rx="2.500" fill="#8f5a2e" /><Win x={-9} y={-44} w={10} h={11} /><path d="M4-33V-48h10v15z" fill="#8a4b1c" />
        <path d="M16-28V0M25-28V0M16-21h9M16-13h9M16-5h9" stroke="#c98a52" strokeWidth="3" strokeLinecap="round" />
    </>,
    windmill: <>
        <path d="M-22 0-14-50H14L22 0z" fill="#fff6e4" {...O} /><path d="M-18-49Q0-76 18-49z" fill="#4d9bf5" {...O} /><Door /><Win x={0} y={-33} />
        <g className="sails" transform="translate(0 -52)"><g className="spin">{[0, 90, 180, 270].map(a => <g key={a} transform={`rotate(${a + 20})`}><path d="M0 0V-34" stroke="#8f5a2e" strokeWidth="3" /><rect x="1" y="-34" width="10" height="24" rx="2" fill="#fff" stroke="#c98a52" strokeWidth="1.500" /></g>)}</g><circle r="4" fill="#8f5a2e" /></g>
    </>,
    lighthouse: <>
        <ellipse cy="-2" rx="30" ry="8" fill="#a9b5c9" /><path d="M-15-2-10-60H10L15-2z" fill="#fff" {...O} /><path d="M-13.700-17-12.300-33H12.300L13.700-17zM-11.100-47-10-60H10L11.100-47z" fill="#f0565b" />
        <g className="beam"><path d="M0-68 60-86V-50z" fill="#fff3a6" opacity=".6" /></g><rect x="-13" y="-63" width="26" height="4" rx="2" fill="#26304f" /><rect x="-8" y="-75" width="16" height="13" className="win" /><path d="M-12-75 0-87 12-75z" fill="#f0565b" /><Door w={11} h={14} />
    </>,
    observatory: <>
        <rect x="-32" y="-32" width="64" height="32" rx="5" fill="#dfe6f5" {...O} /><path d="M-30-32a30 30 0 0 1 60 0z" fill="#6f86c9" {...O} /><path d="M-5-61 6-61 9-32H-8z" fill="#26304f" /><g transform="rotate(32 0 -44)"><rect x="-5" y="-78" width="10" height="32" rx="3" fill="#ffd04a" /><rect x="-7" y="-82" width="14" height="7" rx="3" fill="#e0a21c" /></g>
        <Door c="#41527f" /><Win x={-20} y={-15} w={9} /><Win x={20} y={-15} w={9} />
    </>,
    castle: <>
        <rect x="-26" y="-52" width="52" height="52" rx="3" fill="#f6e9ff" {...O} /><path d="M-26-52v-7h9v7h8v-7h18v7h8v-7h9v7z" fill="#f6e9ff" /><rect x="-43" y="-60" width="20" height="60" rx="3" fill="#e6d3fb" {...O} /><rect x="23" y="-60" width="20" height="60" rx="3" fill="#e6d3fb" {...O} />
        <path d="M-47-59-33-86-19-59zM19-59 33-86 47-59z" fill="#ff8fb0" {...O} /><path d="M-13-56 0-88 13-56z" fill="#9d7bea" {...O} />
        <path transform="translate(0 -96)" className="big-star" d="M0-13 4-5 13-4 6 2 8 11 0 6-8 11-6 2-13-4-4-5z" fill="#ffd04a" stroke="#fff" strokeWidth="1.500" /><Door w={20} h={28} c="#6f4cc0" /><Win x={-33} y={-38} w={9} /><Win x={33} y={-38} w={9} /><Win x={0} y={-41} w={9} />
    </>,
};
const TOP: Record<string, number> = { house: -72, garden: -66, bakery: -80, pond: -40, playground: -70, library: -74, icecream: -82, treehouse: -92, windmill: -90, lighthouse: -90, observatory: -82, castle: -112 };

export const BuildingShape = ({ id, stage }: { id: string; stage: number }) => (
    <g className={`building stage-${stage}`}>
        {stage >= 3 && <ellipse cy="-30" rx="58" ry="54" fill="#ffe27a" opacity=".45" className="glow" />}
        <ellipse cy="1" rx="44" ry="8" fill="#26304f" opacity=".14" />
        {DRAW[id]}
        {stage >= 2 && <>
            <path d="M-46-26Q0-6 46-26" fill="none" stroke="#fff" strokeWidth="1.500" />
            {[-36, -22, -7, 7, 22, 36].map((x, i) => <path key={x} transform={`translate(${x} ${-17 - (x * x) / 260})`} d="M-4.500-1H4.500L0 8z" fill={['#f0565b', '#ffd04a', '#4d9bf5'][i % 3]} />)}
            <Flower x={-41} y={3} c="#ff6f91" /><Flower x={41} y={3} c="#ffd04a" />
        </>}
        {stage >= 3 && <g transform={`translate(0 ${TOP[id] - (id === 'castle' ? 4 : 0)})`}>{[[-26, 10, 0.7], [26, 8, 0.8], [38, 34, 0.55], [-40, 36, 0.6]].map(([x, y, s], i) => <path key={i} className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} transform={`translate(${x} ${y}) scale(${s})`} d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3z" fill="#ffc21c" stroke="#fff" strokeWidth="1.500" />)}</g>}
    </g>
);
export const BuildingArt = ({ id, stage }: { id: string; stage: number }) => (
    <svg className="building-art" viewBox="-66 -112 132 126" aria-hidden focusable="false"><BuildingShape id={id} stage={stage} /></svg>
);
