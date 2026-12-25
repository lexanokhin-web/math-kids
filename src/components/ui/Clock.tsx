import type { DayTime } from '../../utils/clock';

interface Props {
    hour: number | null;
    minute: number;
    time?: DayTime;
    /** Red hour hand and blue minute hand instead of two dark ones */
    colored?: boolean;
    /** Ring with the minutes 00 to 55 */
    minutes?: boolean;
    /** Inner ring with 13 to 24 */
    afternoon?: boolean;
    /** The hour from 0 to 23, points out the inner number that belongs to it */
    mark?: number;
    /** Turns the numbers into buttons */
    onPick?: (hour: number) => void;
}

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const RIM: Record<DayTime, [string, string]> = { morning: ['#ffb45e', '#a8520a'], day: ['#6db8ff', '#1b66b8'], evening: ['#f08ad0', '#97357f'], night: ['#7f86f0', '#393f9c'] };
const at = (n: number, r: number) => { const a = (n * Math.PI) / 6; return [170 + r * Math.sin(a), 170 - r * Math.cos(a)] as const; };

/** Toy clock for learning: the words on the rim are the ones German children say ("nach", "halb", "vor") */
const Clock = ({ hour, minute, time = 'day', colored = true, minutes, afternoon, mark, onPick }: Props) => {
    const night = time === 'night', [light, dark] = RIM[time], ink = night ? '#f2f4ff' : '#1d2550';
    const [red, redEdge] = colored ? ['#ef4b52', '#a51d26'] : night ? ['#eef1ff', '#9aa4d8'] : ['#2c3563', '#121838'];
    const [blue, blueEdge] = colored ? [night ? '#5b9bff' : '#2f74ee', night ? '#1e4fb0' : '#174aad'] : [red, redEdge];
    const big = onPick ? 112 : minutes ? 90 : 108;
    return (
        <div className={`clock is-${time} ${onPick ? 'is-pick' : ''}`}>
            <svg viewBox="0 0 340 340" role="img" aria-label="Uhr mit Zeigern">
                <defs>
                    <linearGradient id="clock-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={light} /><stop offset="0.22" stopColor={dark} /><stop offset="1" stopColor={dark} /></linearGradient>
                    <radialGradient id="clock-dial" cx="0.5" cy="0.35" r="0.75"><stop offset="0" stopColor={night ? '#333a78' : '#ffffff'} /><stop offset="1" stopColor={night ? '#1c2150' : '#edf3fc'} /></radialGradient>
                </defs>
                <circle cx="170" cy="170" r="168" fill="url(#clock-rim)" />
                <circle cx="170" cy="168" r="142" fill="url(#clock-dial)" />
                <circle cx="170" cy="168" r="142" fill="none" stroke={night ? '#0e1236' : '#c5d2e8'} strokeWidth="3" />
                {night && [[92, 96, 2.4], [246, 104, 2], [80, 214, 2], [256, 226, 2.6], [150, 70, 1.8]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#ffe28a" />)}
                <g fill="#fff" fontSize="14" fontWeight="900" textAnchor="middle" letterSpacing="0.6">
                    <text x="170" y="20">Uhr</text>
                    {minutes && <><text transform="translate(321 170) rotate(90)">nach</text><text x="170" y="330">halb</text><text transform="translate(19 170) rotate(-90)">vor</text></>}
                </g>
                {Array.from({ length: 60 }, (_, i) => { const major = i % 5 === 0, [x1, y1] = at(i / 5, 138), [x2, y2] = at(i / 5, major ? 129 : 133); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={major ? blue : night ? '#6a73b5' : '#b7c5dd'} strokeWidth={major ? 4 : 2} strokeLinecap="round" />; })}
                {minutes && HOURS.map(n => { const [x, y] = at(n, 117); return <text key={n} x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={night ? '#a9c8ff' : '#1f59c4'}>{String((n % 12) * 5).padStart(2, '0')}</text>; })}
                {!onPick && HOURS.map(n => { const [x, y] = at(n, big); return <text key={n} x={x} y={y + 9} textAnchor="middle" fontSize="27" fontWeight="900" fill={ink}>{n}</text>; })}
                {afternoon && HOURS.map(n => { const h = n === 12 ? 0 : n + 12, on = mark === h, [x, y] = at(n, minutes ? 61 : 76); return <g key={n}><circle cx={x} cy={y} r="13" fill={on ? '#c62a32' : night ? '#4b5296' : '#ffedbd'} /><text x={x} y={y + 4.8} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={on ? '#fff' : night ? '#ffe9b0' : '#7a4a05'}>{String(h).padStart(2, '0')}</text></g>; })}
                {hour !== null && <g className="clock-hand" style={{ transform: `rotate(${(hour % 12) * 30 + minute / 2}deg)` }}><path d="M160 190V104q0-4 2-7l6-10q2-3 4 0l6 10q2 3 2 7V190q0 9-10 9t-10-9Z" fill={red} stroke={redEdge} strokeWidth="3" strokeLinejoin="round" /></g>}
                <g className="clock-hand" style={{ transform: `rotate(${minute * 6}deg)` }}><path d="M164 196V66q0-3 2-6l3-7q1-3 2 0l3 7q2 3 2 6V196q0 6-6 6t-6-6Z" fill={blue} stroke={blueEdge} strokeWidth="2.5" strokeLinejoin="round" /></g>
                <circle cx="170" cy="170" r="13" fill="#ffd04a" stroke="#dca01c" strokeWidth="3" /><circle cx="166" cy="166" r="3.5" fill="#fff6d6" />
            </svg>
            {onPick && HOURS.map(n => { const [x, y] = at(n, big); return <button key={n} type="button" aria-pressed={hour === n} onClick={() => onPick(n)} style={{ left: `${x / 3.4}%`, top: `${y / 3.4}%` }}>{n}</button>; })}
        </div>
    );
};
export default Clock;
