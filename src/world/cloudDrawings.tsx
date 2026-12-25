import type { ReactNode } from 'react';
import type { CloudKind } from './Critter';
import { Door, DrawnStar, Flower, RoundWin, Win } from './drawnParts';

/* Each house stands on y = 0, is centred on x = 0 and about 84 wide */
const O = { stroke: '#26304f', strokeOpacity: 0.16, strokeWidth: 2 };
const RAINBOW = ['#ff7f9f', '#ffa95c', '#ffd84d', '#63cf8d', '#5aaef5', '#a98be8'];
const FOAM = <g fill="#fff"><circle cx="-34" cy="-1" r="7" /><circle cx="-22" cy="1" r="8" /><circle cx="22" cy="1" r="8" /><circle cx="34" cy="-1" r="7" /><circle cx="-10" cy="3" r="6" /><circle cx="10" cy="3" r="6" /></g>;

export const cloudHouses: Record<string, ReactNode> = {
    woolhouse: <>
        <path d="M-14-58-30-84M14-58 30-84" stroke="#8fcdf5" strokeWidth="5" strokeLinecap="round" /><circle cx="-30" cy="-84" r="5" fill="#ff6f91" /><circle cx="30" cy="-84" r="5" fill="#ffd84d" />
        <circle cy="-34" r="34" fill="#ff9dbb" {...O} /><g fill="none" stroke="#f07d9f" strokeWidth="3" strokeLinecap="round"><path d="M-31-44Q0-74 31-44M-33-34Q0-66 33-34M-24-58Q0-74 24-58" /><path d="M-32-24Q-26-6-14-7M32-24Q26-6 14-7M-33-30Q-24-14-18-12M33-30Q24-14 18-12" /></g>
        <path d="M-15 0V-18a15 15 0 0 1 30 0V0z" fill="#fff3e2" {...O} /><Door c="#7a55c7" h={24} /><RoundWin x={-22} y={-30} /><RoundWin x={22} y={-30} /><path d="M30-6Q44 2 40-4" stroke="#5aaef5" strokeWidth="3" fill="none" /><circle cx="42" cy="-5" r="6" fill="#5aaef5" />
    </>,
    teahouse: <>
        <ellipse cy="-1" rx="44" ry="7" fill="#fff" {...O} /><path d="M-28-40Q-46-40-48-62L-39-64Q-36-50-24-48z" fill="#e6fbf3" {...O} /><path d="M28-46Q52-52 46-30 42-16 26-16" fill="none" stroke="#ff8aa8" strokeWidth="7" strokeLinecap="round" />
        <ellipse cy="-32" rx="35" ry="30" fill="#e6fbf3" {...O} /><path d="M-26-54Q0-82 26-54 0-46-26-54z" fill="#ff9fb8" {...O} /><circle cy="-73" r="6" fill="#e8454f" /><path d="M0-79q4-5 7-3" stroke="#4cae5c" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M-18-30H18V-22a4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0z" fill="#fff" /><path d="M-9-30H0v8a4.500 4.500 0 0 1-9 0zM9-30h9v8a4.500 4.500 0 0 1-9 0z" fill="#ff9fb8" /><Door c="#3f9f86" h={19} /><RoundWin x={-24} y={-36} r={5} /><RoundWin x={24} y={-36} r={5} />
        <circle className="smoke" cx="-45" cy="-68" r="4" fill="#fff" />
    </>,
    post: <>
        <path d="M-34 0V-42a34 34 0 0 1 68 0V0z" fill="#ffd24a" {...O} /><path d="M-38-38a38 38 0 0 1 76 0H30a30 30 0 0 0-60 0z" fill="#4d8fe3" {...O} />
        <rect x="-18" y="-56" width="36" height="22" rx="3" fill="#fff" {...O} /><path d="M-18-54 0-42 18-54" fill="none" stroke="#c9d2e6" strokeWidth="2.500" /><path d="M0-41Q-8-47-4-51-1-52 0-49 1-52 4-51 8-47 0-41z" fill="#f0565b" />
        <rect x="-16" y="-30" width="32" height="5" rx="2.500" fill="#2f4a86" /><Door c="#2f6fc4" h={20} /><Win x={-22} y={-15} w={9} /><Win x={22} y={-15} w={9} /><path d="M34-36V-52M34-52l10 4-10 4z" stroke="#f0565b" strokeWidth="2.500" fill="#f0565b" />
    </>,
    bath: <>
        {FOAM}<path d="M-26-4-30 4M26-4 30 4" stroke="#ffd04a" strokeWidth="7" strokeLinecap="round" /><path d="M-42-40H42Q40-2 18-2H-18Q-40-2-42-40z" fill="#f4f8ff" {...O} />
        <g fill="#fff" stroke="#d5e4f7" strokeWidth="1.500"><circle cx="-28" cy="-46" r="10" /><circle cx="-12" cy="-52" r="12" /><circle cx="8" cy="-50" r="11" /><circle cx="26" cy="-46" r="11" /></g><rect x="-45" y="-44" width="90" height="8" rx="4" fill="#8fc8fb" />
        <g><ellipse cx="0" cy="-64" rx="9" ry="6" fill="#ffd84d" /><circle cx="6" cy="-71" r="5.500" fill="#ffd84d" /><path d="M10-71l6 1-6 2z" fill="#ff9a2e" /><circle cx="7" cy="-72" r="1.200" fill="#26304f" /></g>
        <path d="M-32-46V-68Q-32-74-24-74" fill="none" stroke="#c9a24a" strokeWidth="4" strokeLinecap="round" /><Door c="#3f86d6" h={22} /><RoundWin x={-22} y={-22} /><RoundWin x={22} y={-22} />
    </>,
    music: <>
        <ellipse cy="-3" rx="42" ry="8" fill="#ffe3ec" {...O} /><path d="M-30-6V-46M30-6V-46M-14-6V-46M14-6V-46" stroke="#fff" strokeWidth="6" /><path d="M-36-44Q-30-72 0-76 30-72 36-44z" fill="#8f6bd6" {...O} /><path d="M-12-45Q-10-68 0-75 10-68 12-45z" fill="#b092ea" />
        <path d="M-37-46H37V-38a6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0 6 6 0 0 1-12.300 0z" fill="#ffd84d" /><path d="M0-76V-88q8 0 8 6" fill="none" stroke="#ff6f91" strokeWidth="3" /><ellipse cx="-3" cy="-78" rx="4" ry="3" fill="#ff6f91" />
        <rect x="-10" y="-22" width="20" height="16" rx="3" fill="#f0565b" /><ellipse cy="-22" rx="10" ry="3.500" fill="#fff8ea" /><path d="M-10-20-4-8 2-20 8-8" fill="none" stroke="#fff" strokeWidth="1.500" /><path d="M-24-8V-20a4 4 0 0 1 4 0M22-6l4-16" stroke="#c98a52" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>,
    flight: <>
        <path d="M-38 0V-22a38 34 0 0 1 76 0V0z" fill="#4d9bf5" {...O} /><path d="M-22-50Q-30-30-30 0H-20Q-20-34-14-54zM22-50Q30-30 30 0H20Q20-34 14-54z" fill="#fff" opacity=".9" /><path d="M-17 0V-20a17 17 0 0 1 34 0V0z" fill="#2b3f74" /><path d="M-19 0V-24h7V0zM12 0V-24h7V0z" fill="#ffc83e" /><rect x="-6" y="-9" width="12" height="9" rx="2" fill="#d99a6a" />
        <g transform="translate(0 -70) rotate(-7)"><rect x="-26" y="-9" width="52" height="6" rx="3" fill="#f0565b" /><path d="M-18-4V6M18-4V6" stroke="#fff" strokeWidth="2.500" /><ellipse rx="12" ry="10" fill="#f0565b" /><rect x="-28" y="4" width="56" height="6" rx="3" fill="#ff7f86" /><circle r="4" fill="#fff" /><g className="spin"><rect x="-13" y="-1.500" width="26" height="3" rx="1.500" fill="#8f5a2e" /></g></g>
    </>,
    atelier: <>
        <path d="M-34-54Q-34-86 0-86T34-54" fill="none" stroke="#c4cbdb" strokeWidth="4" /><path d="M-34-54H34L29-2Q0 6-29-2z" fill="#fff" {...O} /><ellipse cy="-54" rx="34" ry="10" fill="#5aaef5" stroke="#dfe5f2" strokeWidth="4" /><path d="M-6-56q8-5 14 0-8 4-14 0z" fill="#a9d4ff" />
        {RAINBOW.map((c, i) => <path key={c} d={`M${-30 + i * 12}-48v${[16, 9, 20, 12, 18, 10][i]}`} stroke={c} strokeWidth="8" strokeLinecap="round" />)}
        <path d="M12-58 34-92" stroke="#d99a55" strokeWidth="6" strokeLinecap="round" /><path d="M6-52Q6-62 14-64L20-58Q18-50 6-52z" fill="#ff6f91" /><Door c="#e0483f" h={20} /><RoundWin x={-19} y={-17} r={5} /><RoundWin x={19} y={-17} r={5} />
    </>,
    greenhouse: <>
        <path d="M-37-6a37 46 0 0 1 74 0z" fill="#c9f5e6" {...O} /><g fill="#6fcf8f"><circle cx="-20" cy="-14" r="8" /><circle cx="20" cy="-16" r="9" /><circle cx="-6" cy="-22" r="8" /></g><g fill="#f0565b"><circle cx="-20" cy="-18" r="3" /><circle cx="22" cy="-20" r="3" /><circle cx="-4" cy="-28" r="3" /></g>
        <path d="M-37-6a37 46 0 0 1 74 0M-18-6Q-20-38 0-52 20-38 18-6M0-52V-24M-34-24H34M-24-40H24" fill="none" stroke="#fff" strokeWidth="2.500" /><rect x="-40" y="-8" width="80" height="9" rx="3" fill="#7fcfae" /><path d="M-10 0V-14a10 10 0 0 1 20 0V0z" fill="#fff" /><Door c="#2f9c6b" w={13} h={20} />
        <circle cy="-56" r="6" fill="#e8454f" /><path d="M-5-61q5-6 5-1 1-6 6-1" fill="none" stroke="#2f9c57" strokeWidth="3" strokeLinecap="round" />
    </>,
    circus: <>
        <path d="M-34 0V-30H34V0z" fill="#fff" {...O} /><path d="M-34-30h9.700V0H-34zM-14.600-30h9.700V0h-9.700zM4.900-30h9.700V0H4.900zM24.300-30H34V0h-9.700z" fill="#f0565b" /><path d="M0-78Q-14-44-42-30H42Q14-44 0-78z" fill="#fff" {...O} /><path d="M0-78Q-14-44-42-30h17Q-6-46 0-78zM0-78Q-4-46-9-30H9Q4-46 0-78zM0-78Q14-44 42-30H25Q6-46 0-78z" fill="#f0565b" />
        <path d="M-42-30H42V-25a7 6 0 0 1-14 0 7 6 0 0 1-14 0 7 6 0 0 1-14 0 7 6 0 0 1-14 0 7 6 0 0 1-14 0 7 6 0 0 1-14 0z" fill="#ffd04a" /><path d="M-10 0V-14Q-10-22 0-22T10-14V0z" fill="#5a3aa6" /><path d="M0-78V-92l14 5-14 5" fill="#4d9bf5" stroke="#8f5a2e" strokeWidth="2" /><DrawnStar y={-38} s={0.55} />
    </>,
    clocktower: <>
        <path d="M-20 0-17-66H17L20 0z" fill="#fff0d6" {...O} /><path d="M-19-22H19M-18-40H18" stroke="#e5cba4" strokeWidth="2.500" /><path d="M-24-66 0-98 24-66Q0-60-24-66z" fill="#4d8fe3" {...O} /><circle cy="-100" r="4" fill="#ffd04a" />
        <circle cy="-53" r="13" fill="#fff" stroke="#8f6bd6" strokeWidth="4" /><path d="M0-53V-62M0-53l6 3" stroke="#26304f" strokeWidth="2.500" strokeLinecap="round" /><rect x="-6" y="-37" width="12" height="15" rx="6" fill="#5a4a9c" /><g className="tick"><path d="M0-36V-28" stroke="#ffd04a" strokeWidth="1.800" /><circle cy="-27" r="2.800" fill="#ffd04a" /></g><Door c="#7a55c7" h={18} />
    </>,
    wheel: <>
        <path d="M-22 0 0-48 22 0" fill="none" stroke="#8f6bd6" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
        <g transform="translate(0 -50)"><g className="spin is-slow"><circle r="36" fill="none" stroke="#a98be8" strokeWidth="4" /><circle r="26" fill="none" stroke="#d6c6f7" strokeWidth="2" />{[0, 60, 120].map(a => <path key={a} transform={`rotate(${a})`} d="M-36 0H36" stroke="#d6c6f7" strokeWidth="2.500" />)}{RAINBOW.map((c, i) => <circle key={c} cx={36 * Math.cos((i * Math.PI) / 3)} cy={36 * Math.sin((i * Math.PI) / 3)} r="7.500" fill={c} stroke="#fff" strokeWidth="2" />)}</g><DrawnStar s={0.7} /></g>
        <rect x="-34" y="-16" width="18" height="16" rx="2" fill="#fff" {...O} /><path d="M-37-16-25-26-13-16z" fill="#ff7f9f" />
    </>,
    palace: <>
        {FOAM}<rect x="-24" y="-52" width="48" height="52" rx="3" fill="#fff0c9" {...O} /><rect x="-43" y="-48" width="20" height="48" rx="3" fill="#d6e8ff" {...O} /><rect x="23" y="-48" width="20" height="48" rx="3" fill="#ffd9e6" {...O} />
        <path d="M-47-47-33-78-19-47zM19-47 33-78 47-47z" fill="#9d7bea" {...O} /><path d="M-14-52V-74H14V-52z" fill="#d9f5e6" {...O} /><path d="M-18-73 0-104 18-73z" fill="#ff9fbd" {...O} /><g className="big-star"><DrawnStar y={-110} s={0.85} /></g>
        {RAINBOW.map((c, i) => <path key={c} d={`M${-20 + i * 2} 0V-12a${20 - i * 2} ${20 - i * 2} 0 0 1 ${40 - i * 4} 0V0`} fill="none" stroke={c} strokeWidth="2.200" />)}<Door c="#6f4cc0" h={16} w={13} /><RoundWin x={0} y={-62} r={5} /><Win x={-33} y={-28} w={9} /><Win x={33} y={-28} w={9} /><Flower x={-40} y={2} c="#ff8fb0" />
    </>,
};
export const cloudTop: Record<string, number> = { woolhouse: -84, teahouse: -80, post: -76, bath: -76, music: -84, flight: -84, atelier: -90, greenhouse: -62, circus: -90, clocktower: -102, wheel: -90, palace: -116 };

const INK = '#26304f';
const pair = (el: ReactNode) => <><g>{el}</g><g transform="scale(-1 1)">{el}</g></>;
/** fur, darker fur, belly and muzzle, inner ear */
export const cloudLooks: Record<CloudKind, [string, string, string, string]> = {
    sheep: ['#ffe6d2', '#c9a58c', '#fffaf2', '#ffb7c5'], hippo: ['#a99bd3', '#8576b6', '#d9cff2', '#f3b3cc'], duck: ['#ffd84f', '#eeb52b', '#fff2b8', '#ffd84f'], elephant: ['#93b1dc', '#7393c2', '#dce8f8', '#ffb7cc'],
    lion: ['#ffc766', '#c8702a', '#fff1d2', '#ffdca0'], dog: ['#fff3e0', '#b8733a', '#ffffff', '#b8733a'], raccoon: ['#98a2b5', '#3b4258', '#f6f8fc', '#5a6480'], turtle: ['#93d47c', '#5a9c4b', '#e8f7c8', '#93d47c'],
    monkey: ['#9c6238', '#6e4122', '#f6d3ac', '#f6d3ac'], sloth: ['#c3a283', '#8a6a4e', '#f7ead8', '#8a6a4e'], giraffe: ['#ffce62', '#b8763a', '#fff0cf', '#ffb3c8'], unicorn: ['#ffffff', '#d9ccf2', '#fff0f5', '#ffb3c8'],
};
/** Behind the head */
export const cloudEars: Record<CloudKind, ReactNode> = {
    sheep: <>{pair(<ellipse cx="-40" cy="-2" rx="15" ry="8" fill="#ffe6d2" stroke="#c9a58c" strokeWidth="1.500" transform="rotate(-24 -40 -2)" />)}<g fill="#fffaf2" stroke="#e8d9c8" strokeWidth="1.500">{[[-32, -20], [-22, -33], [-8, -40], [8, -40], [22, -33], [32, -20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" />)}</g></>,
    hippo: pair(<><circle cx="-26" cy="-32" r="10" fill="#a99bd3" /><circle cx="-26" cy="-31" r="5" fill="#f3b3cc" /></>),
    duck: <path d="M-3-32Q-12-50-2-56 0-46 3-52 10-50 6-32z" fill="#ffd84f" />,
    elephant: pair(<><ellipse cx="-46" cy="-2" rx="24" ry="29" fill="#93b1dc" /><ellipse cx="-46" cy="0" rx="15" ry="20" fill="#ffb7cc" /></>),
    lion: <><g fill="#c8702a">{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={42 * Math.cos((i / 7) * Math.PI)} cy={-1 + 39 * Math.sin((i / 7) * Math.PI)} r="13" />)}</g>{pair(<><circle cx="-28" cy="-28" r="10" fill="#ffc766" /><circle cx="-28" cy="-28" r="5" fill="#ffdca0" /></>)}</>,
    dog: null,
    raccoon: pair(<><path d="M-35-14Q-40-42-32-45-18-41-11-31z" fill="#3b4258" /><path d="M-30-22Q-32-36-29-39-22-36-18-31z" fill="#f6f8fc" /></>),
    turtle: null,
    monkey: pair(<><circle cx="-40" cy="-3" r="14" fill="#9c6238" /><circle cx="-40" cy="-3" r="8" fill="#f6d3ac" /></>),
    sloth: null,
    giraffe: pair(<><path d="M-13-30-16-50" stroke="#ffce62" strokeWidth="6" strokeLinecap="round" /><circle cx="-16" cy="-52" r="6" fill="#b8763a" /><ellipse cx="-40" cy="-20" rx="13" ry="7" fill="#ffce62" transform="rotate(20 -40 -20)" /><ellipse cx="-40" cy="-20" rx="8" ry="3.500" fill="#ffb3c8" transform="rotate(20 -40 -20)" /></>),
    unicorn: <>{pair(<><path d="M-30-22Q-34-46-28-48-16-42-12-31z" fill="#fff" stroke="#d9ccf2" strokeWidth="1.500" /><path d="M-26-28Q-28-40-26-42-20-38-18-32z" fill="#ffb3c8" /></>)}{[['#ff9fc3', 30, -22], ['#ffd27a', 38, -6], ['#8fdcc4', 38, 12], ['#9fc4ff', 32, 27]].map(([c, x, y]) => <circle key={c} cx={x} cy={y} r="14" fill={c as string} />)}</>,
};
/** On top of the head, below eyes and mouth */
export const cloudFaces: Partial<Record<CloudKind, ReactNode>> = {
    sheep: <g fill="#fffaf2">{[[-15, -31], [0, -35], [15, -31]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" />)}</g>,
    dog: <>{pair(<path d="M-31-24Q-54-22-50 12-44 24-36 12-32-4-24-22z" fill="#b8733a" />)}<path d="M4-33Q34-32 34-6 28 10 14 8 2 2 4-33z" fill="#b8733a" opacity=".55" /></>,
    raccoon: <><path d="M-37 6Q-30-24-4-12 0-9 4-12 30-24 37 6 20 14 4 4 0 1-4 4-20 14-37 6z" fill="#3b4258" />{pair(<ellipse cx="-16" cy="-7" rx="9.500" ry="11" fill="#f6f8fc" />)}</>,
    monkey: <path d="M0-14Q-10-28-24-20-36-8-24 8-28 30 0 32 28 30 24 8 36-8 24-20 10-28 0-14z" fill="#f6d3ac" />,
    sloth: <><ellipse cy="2" rx="32" ry="27" fill="#f7ead8" />{pair(<path d="M-8-12Q-20-20-34 6-24 8-12 0z" fill="#8a6a4e" />)}<path d="M-20-32Q0-46 20-32 8-28 0-20-8-28-20-32z" fill="#c3a283" /></>,
    giraffe: <g fill="#b8763a" opacity=".85"><ellipse cx="-28" cy="-16" rx="5" ry="4" /><ellipse cx="29" cy="-14" rx="5" ry="4" /><ellipse cx="-2" cy="-28" rx="6" ry="4" /></g>,
    unicorn: <><path d="M-6-32 1-66 9-32z" fill="#ffd04a" stroke="#e0a21c" strokeWidth="1.500" /><path d="M-3-44 6-40M-1-54 4-51" stroke="#e0a21c" strokeWidth="2" /><path d="M-22-28Q-10-42 4-32-6-18-20-12-26-20-22-28z" fill="#ff9fc3" /><path d="M2-33Q14-38 22-28 12-22 2-22z" fill="#9fc4ff" /></>,
};
/** Behind the body */
export const cloudBacks: Partial<Record<CloudKind, ReactNode>> = {
    turtle: <><ellipse cy="60" rx="42" ry="35" fill="#c98a52" stroke="#a56c38" strokeWidth="3" /><path d="M-40 52Q0 34 40 52M-34 76Q0 96 34 76" fill="none" stroke="#e6b27c" strokeWidth="4" /></>,
    raccoon: <g className="critter-tail"><path d="M20 82Q62 84 52 42" fill="none" stroke="#98a2b5" strokeWidth="19" strokeLinecap="round" /><path d="M36 80 40 66M52 72 42 60M57 54 43 52" stroke="#3b4258" strokeWidth="6" /></g>,
    lion: <g className="critter-tail"><path d="M22 82Q56 84 50 54" fill="none" stroke="#ffc766" strokeWidth="6" strokeLinecap="round" /><circle cx="50" cy="50" r="9" fill="#c8702a" /></g>,
    dog: <path className="critter-tail" d="M22 80Q48 76 44 52" fill="none" stroke="#b8733a" strokeWidth="11" strokeLinecap="round" />,
    monkey: <path className="critter-tail" d="M22 84Q60 86 52 56 46 42 38 54" fill="none" stroke="#6e4122" strokeWidth="6" strokeLinecap="round" />,
    unicorn: <path className="critter-tail" d="M20 78Q56 80 48 46" fill="none" stroke="#b79cf5" strokeWidth="14" strokeLinecap="round" />,
    giraffe: <path className="critter-tail" d="M22 82Q48 82 46 62" fill="none" stroke="#b8763a" strokeWidth="5" strokeLinecap="round" />,
    elephant: <path className="critter-tail" d="M22 82Q46 84 46 66" fill="none" stroke="#7393c2" strokeWidth="5" strokeLinecap="round" />,
};
/** Mouths that are not made of a light muzzle with a nose */
export const cloudMouth = (kind: CloudKind, happy: boolean, mouth: ReactNode): ReactNode => {
    switch (kind) {
        case 'duck': return <><ellipse cy="10" rx="16" ry="6.500" fill="#ff9a2e" stroke="#d9771a" strokeWidth="2" />{happy && <path d="M-11 13Q0 28 11 13z" fill="#ff9a2e" stroke="#d9771a" strokeWidth="2" strokeLinejoin="round" />}</>;
        case 'elephant': return <><g transform="translate(13 6)">{mouth}</g><path d="M0 0Q-2 22-10 30-18 36-22 28" fill="none" stroke="#7393c2" strokeWidth="17" strokeLinecap="round" /><path d="M0 0Q-2 22-10 30-18 36-22 28" fill="none" stroke="#93b1dc" strokeWidth="14" strokeLinecap="round" /><path d="M-6 12h9M-8 19h9" stroke="#7393c2" strokeWidth="2" strokeLinecap="round" /></>;
        case 'hippo': return <><ellipse cy="15" rx="27" ry="16" fill="#d9cff2" /><ellipse cx="-9" cy="7" rx="3" ry="2.200" fill="#6b5c9c" /><ellipse cx="9" cy="7" rx="3" ry="2.200" fill="#6b5c9c" />{mouth}</>;
        case 'turtle': return <><circle cx="-4" cy="6" r="1.500" fill={INK} /><circle cx="4" cy="6" r="1.500" fill={INK} />{mouth}</>;
        case 'monkey': return <><circle cx="-3" cy="7" r="1.600" fill={INK} /><circle cx="3" cy="7" r="1.600" fill={INK} />{mouth}</>;
        default: return null;
    }
};
/** Clothes that can be bought as soon as the second island is open */
export const cloudHats: Record<string, ReactNode> = {
    beanie: <><path d="M-30-24Q-28-56 0-56T30-24Q0-34-30-24z" fill="#f07d9f" /><path d="M-14-52-10-30M14-52 10-30M0-55V-31" stroke="#ffb0c9" strokeWidth="4" /><path d="M-32-22Q0-36 32-22" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><circle cy="-59" r="9" fill="#ff6f91" /></>,
    pilot: <><path d="M-34-6Q-36-50 0-51 36-50 34-6 22-26 0-27-22-26-34-6z" fill="#a8683c" /><path d="M-30-28Q0-42 30-28" fill="none" stroke="#6e4122" strokeWidth="6" />{pair(<circle cx="-12" cy="-35" r="9.500" fill="#bfe3ff" stroke="#ffd04a" strokeWidth="3.500" />)}</>,
    horn: <><path d="M-7-32 1-70 10-32z" fill="#ffd04a" stroke="#e0a21c" strokeWidth="2" /><path d="M-4-44 7-40M-1-55 5-52" stroke="#e0a21c" strokeWidth="2.500" />{[['#ff8fb0', -15], ['#9fc4ff', 18]].map(([c, x]) => <circle key={c} cx={x as number} cy="-33" r="6" fill={c as string} />)}</>,
};
export const cloudGlasses: Record<string, ReactNode> = {
    hearts: <g fill="#ff7f9f" fillOpacity=".55" stroke="#d63f63" strokeWidth="3" strokeLinejoin="round">{[-16, 16].map(x => <path key={x} transform={`translate(${x} -6)`} d="M0 12Q-16 1-11-8-5-13 0-6 5-13 11-8 16 1 0 12z" />)}<path d="M-4-10H4" /></g>,
};
export const cloudNecks: Record<string, ReactNode> = {
    rainbow: <>{['#f0565b', '#ffd04a', '#4d9bf5'].map((c, i) => <path key={c} d={`M-24 ${34 + i * 4}Q0 ${44 + i * 4} 24 ${34 + i * 4}`} fill="none" stroke={c} strokeWidth="4.500" strokeLinecap="round" />)}{['#f0565b', '#ffd04a', '#4d9bf5'].map((c, i) => <path key={c} d={`M${10 + i * 4} 44 ${18 + i * 4} 66`} stroke={c} strokeWidth="4.500" strokeLinecap="round" />)}</>,
};

/* ---------- The islets above the clouds, from the same shapes as src/world3d/cloudland.ts ---------- */
export const islets: { d: string; meadow: string; light: string; depth: number }[] = [
    { meadow: '#a4e6ba', light: '#c8f5d2', depth: 14, d: 'M389 458Q397 474 390 490Q382 507 365 518Q347 529 327 532Q306 536 292 537Q277 539 268 542Q259 545 252 547Q244 550 236 551Q228 551 221 551Q213 551 206 551Q199 552 191 551Q184 551 177 549Q170 547 162 544Q155 542 141 544Q128 545 110 545Q91 545 71 540Q50 535 35 522Q21 509 19 491Q18 474 30 459Q42 443 63 435Q85 427 108 427Q132 428 136 421Q141 415 147 409Q152 403 158 397Q165 391 172 387Q180 383 189 381Q197 379 206 378Q215 377 223 380Q232 383 240 386Q248 390 254 396Q260 402 267 407Q273 413 287 414Q300 416 323 418Q347 420 364 430Q381 441 389 458z' },
    { meadow: '#9fe2d6', light: '#c6f4ea', depth: 18, d: 'M204 291Q214 302 213 315Q213 329 205 340Q198 351 184 356Q171 361 159 363Q148 365 137 364Q127 362 120 370Q113 377 103 383Q93 389 81 392Q68 396 55 394Q42 391 31 384Q20 376 15 364Q11 351 16 337Q21 323 30 312Q39 302 41 295Q43 287 38 276Q34 265 34 253Q34 240 39 228Q44 215 55 209Q66 202 79 200Q91 199 104 201Q116 203 126 210Q136 216 141 228Q146 240 151 249Q155 257 162 263Q169 268 182 274Q195 280 204 291z' },
    { meadow: '#c3e8a2', light: '#e0f6c4', depth: 18, d: 'M376 281Q371 290 370 298Q369 305 369 314Q370 323 375 338Q380 354 374 366Q369 378 358 385Q347 392 334 395Q321 398 308 396Q296 393 285 385Q275 378 269 366Q263 355 261 344Q259 333 256 326Q252 320 244 314Q235 308 229 299Q223 290 219 279Q215 267 219 256Q224 246 231 237Q238 228 249 224Q260 220 270 218Q280 215 289 212Q298 208 309 201Q320 195 332 194Q345 193 358 195Q372 197 382 207Q392 216 394 230Q396 244 388 258Q381 272 376 281z' },
    { meadow: '#d6c2fa', light: '#eadffe', depth: 26, d: 'M378 107Q388 122 382 138Q376 154 355 163Q333 172 304 168Q274 165 261 163Q249 162 243 163Q237 164 232 165Q227 167 223 167Q218 168 214 168Q209 169 205 168Q201 168 196 167Q192 167 188 166Q183 166 178 165Q172 165 165 165Q157 165 148 164Q138 164 102 170Q66 176 48 165Q29 155 25 138Q21 122 34 107Q47 92 81 90Q114 87 126 83Q137 80 145 78Q154 75 160 72Q166 70 172 69Q178 68 184 67Q189 66 194 65Q200 64 205 64Q210 63 216 63Q222 64 227 66Q232 67 238 69Q244 71 250 73Q257 75 265 78Q272 80 292 80Q313 80 341 86Q369 91 378 107z' },
];
export const cloudPaths = 'M212 500Q160 508 106 492M212 502L208 448M214 502Q262 508 308 484M104 488Q82 462 84 430M312 480Q334 450 320 418M72 390Q80 374 70 362Q112 352 152 330Q122 292 94 258Q112 230 91 202M154 330Q190 330 202 300M322 392L322 364Q302 320 272 278M250 286Q260 280 272 280Q310 272 342 246M322 262Q302 226 334 196M82 172Q98 158 80 146Q140 154 205 128Q270 154 328 138Q316 152 330 170';
export const cloudBridges: Record<number, [number, number, number, number][]> = { 1: [[85, 438, 72, 386]], 2: [[320, 426, 322, 390], [203, 298, 252, 285]], 3: [[92, 210, 82, 164], [333, 204, 330, 160]] };
