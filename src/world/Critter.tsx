import { useEffect } from 'react';

export type CritterKind = 'fox' | 'mouse' | 'rabbit' | 'bear' | 'frog' | 'panda' | 'owl' | 'pig' | 'koala' | 'cat' | 'penguin' | 'hedgehog' | 'dragon';
export type Mood = 'idle' | 'happy' | 'think';
export interface Outfit { hat?: string; face?: string; neck?: string }

// Painted from the 3D models by scripts/art/render.mjs
const FRIENDS: Record<Exclude<CritterKind, 'fox'>, string> = { mouse: 'mika', rabbit: 'hoppel', bear: 'bruno', frog: 'fritz', panda: 'pia', owl: 'olga', pig: 'rosa', koala: 'kiki', cat: 'mimi', penguin: 'pepe', hedgehog: 'ida', dragon: 'dilo' };
const HOUSES: Record<string, string> = { house: 'haus', garden: 'garten', bakery: 'baeckerei', pond: 'teich', playground: 'spielplatz', library: 'buecherei', icecream: 'eisdiele', treehouse: 'baumhaus', windmill: 'muehle', lighthouse: 'leuchtturm', observatory: 'sternwarte', castle: 'schloss' };
const ITEMS = ['🌷', '🍄', '🌲', '🌳', '🌴', '🪨', '🐚', '🦋', '🐞', '🎈', '🏮', '⛲', '🛶', '⛵', '🦢', '⛺', '🎠', '🌈', '🧀', '🌻', '🥨', '🪷', '🪁', '📚', '🍦', '🌿', '🎐', '⚓', '🔭', '🎉'];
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
        ? [`foxi-${POSES[pose ?? mood]}`, ...[outfit?.neck, outfit?.face, outfit?.hat].filter(Boolean).map(c => `kleid-${c}`)].map(fox)
        : [`/images/freunde/freund-${FRIENDS[kind]}${{ idle: '', happy: '-froh', think: '-denkt' }[mood]}.webp`];
    return <span className={`critter is-${mood} ${className}`} aria-hidden>{layers.map(src => <img key={src} src={src} alt="" width={560} height={600} draggable={false} />)}</span>;
};
export default Critter;

export const BuildingArt = ({ id, stage }: { id: string; stage: number }) => (
    <img className="building-art" src={`/images/bau/bau-${HOUSES[id]}-${Math.min(3, Math.max(1, stage))}.webp`} alt="" width={340} height={340} draggable={false} />
);

export const ItemArt = ({ item }: { item: string }) => (
    <img className="item-art" src={`/images/deko/deko-${ITEMS.indexOf(item) + 1}.webp`} alt="" width={180} height={180} loading="lazy" draggable={false} />
);
