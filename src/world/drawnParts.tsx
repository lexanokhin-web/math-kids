/* Small pieces of the drawn houses on both islands */
export const Win = ({ x, y, w = 11, h = 13 }: { x: number; y: number; w?: number; h?: number }) => (
    <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="3" className="win" stroke="#fff" strokeWidth="2.500" /><path d={`M${x} ${y - h / 2}v${h}`} stroke="#fff" strokeWidth="1.500" /></g>
);
export const RoundWin = ({ x, y, r = 6 }: { x: number; y: number; r?: number }) => (
    <g><circle cx={x} cy={y} r={r} className="win" stroke="#fff" strokeWidth="2.500" /><path d={`M${x} ${y - r}v${r * 2}M${x - r} ${y}h${r * 2}`} stroke="#fff" strokeWidth="1.300" /></g>
);
export const Door = ({ x = 0, w = 14, h = 22, c = '#8a4b1c' }: { x?: number; w?: number; h?: number; c?: string }) => (
    <g><path d={`M${x - w / 2} 0V${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z`} fill={c} /><circle cx={x + w / 4} cy={-h / 2 + 2} r="1.500" fill="#ffd84d" /></g>
);
export const Flower = ({ x, y, c }: { x: number; y: number; c: string }) => (
    <g transform={`translate(${x} ${y})`}><path d="M0 0V-9" stroke="#2c9157" strokeWidth="2.500" strokeLinecap="round" /><g transform="translate(0 -12)">{[0, 72, 144, 216, 288].map(a => <circle key={a} cy="-3.500" r="3" fill={c} transform={`rotate(${a})`} />)}<circle r="2.300" fill="#fff3b0" /></g></g>
);
/** A star around 0/0 */
export const DrawnStar = ({ x = 0, y = 0, s = 1, c = '#ffd04a' }: { x?: number; y?: number; s?: number; c?: string }) => (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-13 4-5 13-4 6 2 8 11 0 6-8 11-6 2-13-4-4-5z" fill={c} stroke="#fff" strokeWidth="1.500" />
);
/** Foxi's balloon, the basket stands on 0/0 */
export const DrawnBalloon = () => (
    <g>
        <path d="M-8-22-14-44M8-22 14-44" stroke="#c98a52" strokeWidth="2" /><path d="M0-112C24-112 38-95 38-76 38-58 22-46 12-38H-12C-22-46-38-58-38-76-38-95-24-112 0-112z" fill="#fff6ea" stroke="#26304f" strokeOpacity=".16" strokeWidth="2" />
        <path d="M0-112C-24-112-38-95-38-76-38-58-22-46-12-38-24-60-26-90 0-112z" fill="#ff7f9f" /><path d="M0-112C24-112 38-95 38-76 38-58 22-46 12-38 24-60 26-90 0-112z" fill="#5aaef5" /><path d="M0-112C-12-90-10-60-4-38H4C10-60 12-90 0-112z" fill="#ffd84d" />
        <DrawnStar y={-78} s={0.8} c="#fff" /><rect x="-11" y="-22" width="22" height="21" rx="5" fill="#d79c64" /><path d="M-11-14h22M-11-8h22" stroke="#b57a45" strokeWidth="1.500" /><rect x="-13" y="-25" width="26" height="6" rx="3" fill="#f0565b" />
    </g>
);
