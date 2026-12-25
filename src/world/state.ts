/** What the child has built on Foxi's island. Stars are the XP from every game; only the spent part is stored here. */
export interface DecorItem { id: number; item: string; x: number; y: number }
/** Foxi's first island and the one above the clouds */
export type IsleId = 'home' | 'cloud';
export interface Wish { date: string; nr: number; friend: string; path: string; have: number }
export interface World {
    spent: number;
    /** place id -> 1 built, 2 decorated, 3 golden; the ids of both islands differ */
    built: Record<string, number>;
    /** Decorations on the first island */
    decor: DecorItem[];
    bag: Record<string, number>;
    clothes: string[];
    outfit: { hat?: string; face?: string; neck?: string };
    /** Number of story chapters of the first island already read */
    story: number;
    wish: Wish | null;
    /** Where the child is right now. Older saves do not have this and the next field. */
    isle: IsleId;
    cloud: { decor: DecorItem[]; story: number };
}

const KEY = 'mathkids_world';
/** Pictures of the child's own islands for the start page */
export const ISLAND_PIC: Record<IsleId, string> = { home: 'mathkids_island_pic', cloud: 'mathkids_cloud_pic' };
export const WISH_GOAL = 20;
export const WISHES_PER_DAY = 3;

export const emptyWorld = (): World => ({ spent: 0, built: {}, decor: [], bag: {}, clothes: [], outfit: {}, story: 0, wish: null, isle: 'home', cloud: { decor: [], story: 0 } });

export const loadWorld = (): World => {
    try {
        const empty = emptyWorld(), saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<World>;
        return { ...empty, ...saved, cloud: { ...empty.cloud, ...saved.cloud } };
    } catch {
        return emptyWorld();
    }
};
export const saveWorld = (world: World) => {
    try { localStorage.setItem(KEY, JSON.stringify(world)); } catch (e) { console.error('Failed to save world', e); }
};
export const resetWorld = () => { [KEY, ...Object.values(ISLAND_PIC)].forEach(k => localStorage.removeItem(k)); };

export const decorOf = (world: World, isle = world.isle) => (isle === 'cloud' ? world.cloud.decor : world.decor);
export const storyOf = (world: World, isle = world.isle) => (isle === 'cloud' ? world.cloud.story : world.story);
export const withDecor = (world: World, decor: DecorItem[]): World => (world.isle === 'cloud' ? { ...world, cloud: { ...world.cloud, decor } } : { ...world, decor });
export const withStory = (world: World, isle: IsleId, story: number): World => (isle === 'cloud' ? { ...world, cloud: { ...world.cloud, story } } : { ...world, story });

const STEP: Record<string, readonly [number, number]> = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] };
/** Where an arrow key moves a decoration on the map, null for every other key */
export const nudged = (key: string, x: number, y: number): [number, number] | null => {
    const by = STEP[key];
    return by ? [Math.min(385, Math.max(15, x + by[0])), Math.min(560, Math.max(60, y + by[1]))] : null;
};

export const starsLeft = (xp: number, world: World) => Math.max(0, xp - world.spent);
export const wishReady = (world: World) => world.wish !== null && world.wish.have >= WISH_GOAL;

/** Called for every star earned: playing the wished game fills the friend's wish. */
export const countForWish = (stars: number) => {
    const world = loadWorld();
    if (!world.wish || world.wish.have >= WISH_GOAL || !window.location.pathname.startsWith(world.wish.path)) return;
    world.wish.have = Math.min(WISH_GOAL, world.wish.have + stars);
    saveWorld(world);
};
