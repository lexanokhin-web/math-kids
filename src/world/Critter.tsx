import { useEffect } from 'react';
import { CLOUD_CLOTHES, CLOUD_FRIENDS, CLOUD_HOUSES, CLOUD_ITEMS, FRIENDS, HOUSES, ITEMS, MOODS } from './artNames';

/** The friends on the second island */
export type CloudKind = 'sheep' | 'hippo' | 'duck' | 'elephant' | 'lion' | 'dog' | 'raccoon' | 'turtle' | 'monkey' | 'sloth' | 'giraffe' | 'unicorn';
export type CritterKind = CloudKind | 'fox' | 'mouse' | 'rabbit' | 'bear' | 'frog' | 'panda' | 'owl' | 'pig' | 'koala' | 'cat' | 'penguin' | 'hedgehog' | 'dragon';
export type Mood = 'idle' | 'happy' | 'think';
export interface Outfit { hat?: string; face?: string; neck?: string }

const POSES = { idle: 'steht', happy: 'jubelt', think: 'denkt', wave: 'winkt', point: 'zeigt' };
const fox = (name: string) => `/images/foxi/${name}.webp`;

/** Foxi or one of the friends. Foxi's clothes are pictures of the same size on top. */
const Critter = ({ kind, mood = 'idle', pose, outfit, className = '' }: { kind: CritterKind; mood?: Mood; /** Only Foxi */ pose?: 'wave' | 'point'; outfit?: Outfit; className?: string }) => {
    // The other moods are ready before Foxi needs them
    useEffect(() => {
        if (kind !== 'fox') return;
        const t = setTimeout(() => (['idle', 'happy', 'think'] as const).forEach(m => { new Image().src = fox(`foxi-${POSES[m]}`); }), 600);
        return () => clearTimeout(t);
    }, [kind]);
    const layers = kind === 'fox'
        ? [`foxi-${POSES[pose ?? mood]}`, ...[outfit?.neck, outfit?.face, outfit?.hat].filter(c => c !== undefined).map(c => `kleid-${c}`)].map(name => (CLOUD_CLOTHES.includes(name.slice(6)) ? `/images/wolken/${name}.webp` : fox(name)))
        : [CLOUD_FRIENDS[kind] ? `/images/wolken/freund-${CLOUD_FRIENDS[kind]}${MOODS[mood]}.webp` : `/images/freunde/freund-${FRIENDS[kind]}${MOODS[mood]}.webp`];
    return <span className={`critter is-${mood} ${className}`} aria-hidden>{layers.map(src => <img key={src} src={src} alt="" width={560} height={600} draggable={false} />)}</span>;
};
export default Critter;

export const BuildingArt = ({ id, stage }: { id: string; stage: number }) => (
    <img className="building-art" src={`/images/${CLOUD_HOUSES[id] ? 'wolken' : 'bau'}/bau-${CLOUD_HOUSES[id] ?? HOUSES[id]}-${Math.min(3, Math.max(1, stage))}.webp`} alt="" width={340} height={340} draggable={false} />
);

export const ItemArt = ({ item }: { item: string }) => (
    <img className="item-art" src={CLOUD_ITEMS.includes(item) ? `/images/wolken/deko-${CLOUD_ITEMS.indexOf(item) + 1}.webp` : `/images/deko/deko-${ITEMS.indexOf(item) + 1}.webp`} alt="" width={180} height={180} loading="lazy" draggable={false} />
);
