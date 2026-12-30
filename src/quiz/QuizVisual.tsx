import type { Visual } from './core';

const INK = '#26304f', BLUE = '#4d9bf5', BLUE_D = '#2467c4';
const Coin = ({ value }: { value: string }) => {
    const [n, unit] = value.split(' ');
    const amount = Number(n);
    if (unit === '€' && amount >= 5) {
        const color = { 5: '#a9b5a6', 10: '#e58f86', 20: '#7fa9dd', 50: '#eeb36a' }[amount] ?? '#8cc79a';
        return <span className="note" style={{ background: color }} aria-label={value}><b>{n}</b><i>€</i></span>;
    }
    const color = unit === '€' ? (amount === 1 ? ['#d9dee8', '#e5b94e'] : ['#e5b94e', '#d9dee8']) : amount < 10 ? ['#d58a5b', '#d58a5b'] : ['#efc95a', '#efc95a'];
    const size = { '1ct': 44, '2ct': 48, '5ct': 53, '10ct': 50, '20ct': 55, '50ct': 60, '1€': 58, '2€': 63 }[`${n}${unit}`] ?? 54;
    return <span className="coin" style={{ width: size, height: size, background: color[0], borderColor: color[1] }} aria-label={value}><b>{n}</b><i>{unit === '€' ? 'Euro' : 'Cent'}</i></span>;
};

const Dots = ({ count, field, at: places, whole }: Omit<Extract<Visual, { kind: 'dots' }>, 'kind'>) => {
    const full = (i: number) => (places ? places.includes(i) : i < count);
    const step = field === 100 ? 20 : 30, gap = field === 100 ? 6 : 10, perRow = field === 100 ? 10 : field === 10 ? 5 : 10;
    const cells = field === 100 && !whole ? Math.ceil(count / 10) * 10 : field, rows = Math.ceil(cells / perRow);
    const at = (i: number) => i * step + (i >= 5 ? gap : 0) + step / 2;
    return <svg viewBox={`0 0 ${perRow * step + (perRow > 5 ? gap : 0)} ${at(rows - 1) + step / 2}`} style={{ maxWidth: field === 10 ? 230 : 330 }} role="img" aria-label="Punktebild">
        {Array.from({ length: cells }, (_, i) => <circle key={i} cx={at(i % perRow)} cy={at(Math.floor(i / perRow))} r={step * 0.38} fill={full(i) ? (i % perRow < 5 ? BLUE : '#f0565b') : '#fff'} stroke={full(i) ? 'none' : '#c8d3e4'} strokeWidth="2" />)}
    </svg>;
};

const poly = (n: number, r = 46, turn = -90) => Array.from({ length: n }, (_, i) => { const a = ((360 / n) * i + turn) * Math.PI / 180; return `${60 + r * Math.cos(a)},${60 + r * Math.sin(a)}`; }).join(' ');
const Shape = ({ name }: { name: string }) => {
    const p = { fill: BLUE, stroke: BLUE_D, strokeWidth: 4, strokeLinejoin: 'round' as const };
    const light = { ...p, fill: '#9cc8ff' }, dark = { ...p, fill: '#2f7fe0' };
    return <svg viewBox="0 0 120 120" style={{ maxWidth: 170 }} role="img" aria-label="Form">{{
        Kreis: <circle cx="60" cy="60" r="44" {...p} />, Dreieck: <polygon points="60,16 106,98 14,98" {...p} />, Quadrat: <rect x="20" y="20" width="80" height="80" {...p} />, Rechteck: <rect x="8" y="32" width="104" height="56" {...p} />,
        Fünfeck: <polygon points={poly(5)} {...p} />, Sechseck: <polygon points={poly(6)} {...p} />,
        Würfel: <><path d="M16 42H76V104H16z" {...p} /><path d="M16 42 40 18H100L76 42z" {...light} /><path d="M76 42 100 18V80L76 104z" {...dark} /></>,
        Quader: <><path d="M6 56H84V100H6z" {...p} /><path d="M6 56 32 32H112L84 56z" {...light} /><path d="M84 56 112 32V76L84 100z" {...dark} /></>,
        Kugel: <><circle cx="60" cy="60" r="44" {...p} /><path d="M16 60a44 14 0 0 0 88 0" fill="none" stroke={BLUE_D} strokeWidth="3" /><path d="M16 60a44 14 0 0 1 88 0" fill="none" stroke={BLUE_D} strokeWidth="2" strokeDasharray="5 6" /><ellipse cx="44" cy="38" rx="10" ry="6" fill="#fff" opacity=".6" transform="rotate(-30 44 38)" /></>,
        Zylinder: <><path d="M24 28V92a36 13 0 0 0 72 0V28z" {...p} /><ellipse cx="60" cy="28" rx="36" ry="13" {...light} /></>,
        Kegel: <path d="M60 10 98 92a38 13 0 0 1-76 0z" {...p} />,
        Pyramide: <><path d="M56 12 10 84 70 108z" {...p} /><path d="M56 12 70 108 112 76z" {...dark} /></>,
    }[name]}</svg>;
};

const Line = ({ min, max, tick, label, at }: Extract<Visual, { kind: 'line' }>) => {
    const x = (v: number) => 18 + ((v - min) / (max - min)) * 304;
    return <svg viewBox="0 0 340 100" role="img" aria-label={`Zahlenstrahl von ${min} bis ${max}`}>
        <path d="M6 62H334" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        {Array.from({ length: (max - min) / tick + 1 }, (_, i) => min + i * tick).map(v => { const big = (v - min) % label === 0; return <g key={v}><path d={`M${x(v)} ${big ? 50 : 55}V${big ? 74 : 69}`} stroke={INK} strokeWidth={big ? 3 : 2} strokeLinecap="round" />{big && <text x={x(v)} y="92" fontSize="15" fontWeight="800" textAnchor="middle" fill={INK}>{v}</text>}</g>; })}
        <g transform={`translate(${x(at)} 48)`}><path className="point-down" d="M0 0-12-17H-5V-38H5V-17H12z" fill="#ff9a3d" stroke="#d9741a" strokeWidth="2" strokeLinejoin="round" /></g>
    </svg>;
};

const Place = ({ h, z, e }: { h: number; z: number; e: number }) => (
    <div className="place-blocks" role="img" aria-label="Hunderterplatten, Zehnerstangen und Einerpunkte">
        {Array.from({ length: h }, (_, i) => <span key={`h${i}`} className="pb-h" />)}
        <div>{Array.from({ length: z }, (_, i) => <span key={i} className="pb-z" />)}</div>
        <div className="pb-ones">{Array.from({ length: e }, (_, i) => <span key={i} className="pb-e" />)}</div>
    </div>
);

const QuizVisual = ({ v }: { v: Visual }) => {
    switch (v.kind) {
        case 'coins': return <div className="coins">{v.coins.map((c, i) => <Coin key={i} value={c} />)}</div>;
        case 'dots': return <Dots {...v} />;
        case 'shapes': return <div className="shapes">{v.names.map((name, i) => <Shape key={i} name={name} />)}</div>;
        case 'shape': return <Shape name={v.name} />;
        case 'line': return <Line {...v} />;
        case 'place': return <Place {...v} />;
    }
};
export default QuizVisual;
