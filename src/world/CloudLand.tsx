import { cloudBridges, cloudPaths, islets } from './cloudDrawings';
import { DrawnStar, Flower } from './drawnParts';

const RAINBOW = ['#ff7f9f', '#ffa95c', '#ffd84d', '#63cf8d', '#5aaef5', '#a98be8'];
const PLANKS = ['#ff9fb8', '#ffc08a', '#ffe28a', '#96dfb0', '#8fc8fb', '#c3a8f7'];
/** Soft clouds at the feet of the islets: x, y, size */
const PUFFS = [[[34, 536, 15], [78, 551, 17], [128, 556, 15], [180, 562, 18], [236, 562, 17], [288, 552, 16], [340, 540, 17], [382, 512, 14], [12, 500, 13]], [[18, 398, 12], [56, 410, 14], [98, 404, 13], [140, 384, 13], [196, 368, 13], [214, 338, 11]], [[262, 372, 12], [296, 408, 14], [340, 410, 13], [380, 380, 12], [222, 312, 11], [386, 270, 11]], [[34, 184, 12], [84, 200, 14], [140, 196, 14], [200, 198, 15], [262, 196, 14], [322, 200, 14], [376, 170, 12]]];
const TREES = [[34, 454, '#ffb0cd'], [150, 412, '#cdb2fb'], [262, 432, '#8fdcc4'], [364, 508, '#ffb0cd'], [152, 526, '#cdb2fb'], [34, 296, '#cdb2fb'], [196, 344, '#ffb0cd'], [282, 330, '#cdb2fb'], [376, 296, '#ffb0cd'], [140, 104, '#8fdcc4'], [262, 136, '#ffb0cd']] as const;

/** Four floating islets with paths, trees and the bridges that are already there */
const CloudLand = ({ open }: { open: number }) => (
    <>
        <g className="cloud-sea">{[-400, 0, 400].flatMap(by => [[60, 120, 60], [330, 60, 70], [200, 230, 66], [30, 230, 50], [380, 330, 60], [210, 360, 70], [20, 440, 60], [390, 470, 60], [120, 575, 80], [300, 580, 80]].map(([x, y, r]) => [x + by, y, r])).map(([x, y, r]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.42} />)}</g>
        {[3, 1, 2, 0].map(i => {
            const { d, meadow, light, depth } = islets[i];
            return (
                <g key={d}>
                    <path d={d} fill="#8f7bd6" transform={`translate(0 ${depth})`} /><path d={d} fill="#b9a5ee" transform={`translate(0 ${depth * 0.7})`} /><path d={d} fill="#ffd9b8" transform={`translate(0 ${depth * 0.42})`} /><path d={d} fill="#f9c4d8" transform={`translate(0 ${depth * 0.26})`} />
                    <path d={d} fill={meadow} stroke={light} strokeWidth="6" strokeLinejoin="round" />
                    <g fill="#fff">{PUFFS[i].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r * 1.5} ry={r * 0.8} /><circle cx={x - r * 0.4} cy={y - r * 0.4} r={r * 0.75} /><circle cx={x + r * 0.5} cy={y - r * 0.3} r={r * 0.65} /></g>)}</g>
                </g>
            );
        })}
        <path d={cloudPaths} fill="none" stroke="#f3d6e6" strokeWidth="13" strokeLinecap="round" /><path d={cloudPaths} fill="none" stroke="#fffaf0" strokeWidth="10" strokeLinecap="round" />
        {[1, 2, 3].filter(c => c <= open).flatMap(c => cloudBridges[c]).map(([x1, y1, x2, y2]) => {
            const long = Math.hypot(x2 - x1, y2 - y1), n = Math.round(long / 6);
            return (
                <g key={`${x1}-${y1}`} className="pop-in"><g transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`}>
                    {Array.from({ length: n }, (_, i) => <rect key={i} x={(i * long) / n} y="-9" width={long / n - 1.2} height="18" rx="1.500" fill={PLANKS[i % 6]} />)}
                    <path d={`M0-9H${long}M0 9H${long}`} stroke="#fff6ea" strokeWidth="2.500" strokeLinecap="round" />
                </g></g>
            );
        })}
        {TREES.map(([x, y, c]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><path d="M0 0V-12" stroke="#c79f8a" strokeWidth="4" strokeLinecap="round" /><g fill={c}><circle cx="-6" cy="-17" r="7" /><circle cx="6" cy="-17" r="7" /><circle cy="-23" r="8" /></g><g fill="#fff"><circle cx="-4" cy="-21" r="1.300" /><circle cx="4" cy="-18" r="1.300" /></g></g>)}
        <Flower x={138} y={470} c="#ff8fb0" /><Flower x={262} y={478} c="#a98be0" /><Flower x={128} y={360} c="#ffd04a" /><Flower x={262} y={312} c="#ff8fb0" /><Flower x={150} y={150} c="#ff8fb0" />
        <DrawnStar x={156} y={502} s={0.3} /><DrawnStar x={262} y={502} s={0.3} /><DrawnStar x={114} y={344} s={0.3} /><DrawnStar x={142} y={148} s={0.3} />
    </>
);
export default CloudLand;

export const RainbowArc = () => <g opacity=".8">{RAINBOW.map((c, i) => <path key={c} d={`M${14 + i * 8} 190A${186 - i * 8} ${178 - i * 8} 0 0 1 ${386 - i * 8} 190`} fill="none" stroke={c} strokeWidth="8.500" />)}</g>;

/** The shy cloud from the story */
export const RainCloud = ({ happy }: { happy: boolean }) => (
    <g transform="translate(219 346)"><g className="hover">
        {[-14, 0, 14].map((x, i) => <path key={x} className="drop" style={{ animationDelay: `${i * -0.5}s` }} d={`M${x} 14q4 6 0 8-4-2 0-8z`} fill={happy ? RAINBOW[i * 2] : '#6fb4f5'} />)}
        <g fill={happy ? '#fff' : '#c3cbe6'} stroke={happy ? '#d5e4f7' : '#a3acd0'} strokeWidth="1.500"><path d="M-20 12a11 11 0 0 1-1-22 15 15 0 0 1 28-6A12 12 0 0 1 24-8a10 10 0 0 1-3 20z" /></g>
        {happy ? <path d="M-9-1q3-4 6 0M4-1q3-4 6 0M-3 4q3.500 4 7 0" fill="none" stroke="#26304f" strokeWidth="1.800" strokeLinecap="round" /> : <><circle cx="-6" r="2" fill="#26304f" /><circle cx="7" r="2" fill="#26304f" /><path d="M-2 6q2.500-2 5 0" fill="none" stroke="#26304f" strokeWidth="1.600" strokeLinecap="round" /></>}
        <ellipse cx="-11" cy="4" rx="3" ry="2" fill="#ff9fc0" opacity=".7" /><ellipse cx="13" cy="4" rx="3" ry="2" fill="#ff9fc0" opacity=".7" />
    </g></g>
);
