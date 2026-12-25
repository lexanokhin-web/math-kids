/** What the child has built on Foxi's island. Stars are the XP from every game; only the spent part is stored here. */
export interface DecorItem { id: number; item: string; x: number; y: number }
export interface Wish { date: string; nr: number; friend: string; path: string; have: number }
export interface World {
    spent: number;
    /** place id -> 1 built, 2 decorated, 3 golden */
    built: Record<string, number>;
    decor: DecorItem[];
    bag: Record<string, number>;
    clothes: string[];
    outfit: { hat?: string; face?: string; neck?: string };
    /** Number of story chapters already read */
    story: number;
    wish: Wish | null;
}

const KEY = 'mathkids_world';
/** Picture of the child's own island for the start page */
export const ISLAND_PIC = 'mathkids_island_pic';
export const WISH_GOAL = 20;
export const WISHES_PER_DAY = 3;

export const emptyWorld = (): World => ({ spent: 0, built: {}, decor: [], bag: {}, clothes: [], outfit: {}, story: 0, wish: null });

export const loadWorld = (): World => {
    try {
        return { ...emptyWorld(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    } catch {
        return emptyWorld();
    }
};
/** The child's own island as last seen, or a ready-made one that fits */
export const islandPicture = (world: World) => {
    const own = localStorage.getItem(ISLAND_PIC), houses = Object.keys(world.built).length;
    return own ?? `/images/insel/insel-${houses < 3 ? 'sturm' : houses < 10 ? 'mitte' : 'fertig'}.webp`;
};
export const saveWorld = (world: World) => {
    try { localStorage.setItem(KEY, JSON.stringify(world)); } catch (e) { console.error('Failed to save world', e); }
};
export const resetWorld = () => { localStorage.removeItem(KEY); localStorage.removeItem(ISLAND_PIC); };

export const starsLeft = (xp: number, world: World) => Math.max(0, xp - world.spent);
export const wishReady = (world: World) => world.wish !== null && world.wish.have >= WISH_GOAL;

/** Called for every star earned: playing the wished game fills the friend's wish. */
export const countForWish = (stars: number) => {
    const world = loadWorld();
    if (!world.wish || world.wish.have >= WISH_GOAL || !window.location.pathname.startsWith(world.wish.path)) return;
    world.wish.have = Math.min(WISH_GOAL, world.wish.have + stars);
    saveWorld(world);
};
