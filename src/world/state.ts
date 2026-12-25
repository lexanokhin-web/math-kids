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

type Raw = Record<string, unknown>;
const record = (value: unknown): Raw => (typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Raw : {});
const whole = (value: unknown, max = Infinity) => (typeof value === 'number' && value > 0 ? Math.min(max, Math.round(value)) : 0);
const text = (value: unknown) => (typeof value === 'string' ? value : undefined);
/** Only entries with a positive whole number, up to `max` */
const counts = (value: unknown, max?: number) => Object.fromEntries(Object.entries(record(value)).map(([key, n]) => [key, whole(n, max)]).filter(([, n]) => n));

/** A backup keeps the decorations as one short list: item, x, y, item, x, y … */
export const toList = (decor: DecorItem[]) => decor.flatMap(({ item, x, y }) => [item, x, y]);
const decorations = (value: unknown): DecorItem[] => {
    const list: unknown[] = Array.isArray(value) ? value : [];
    const things = typeof list[0] === 'string' ? list.flatMap((item, i) => (i % 3 ? [] : [{ item, x: list[i + 1], y: list[i + 2] } as Raw])) : list.map(record);
    return things.filter(d => typeof d.item === 'string' && typeof d.x === 'number' && typeof d.y === 'number')
        .map((d, i) => ({ id: whole(d.id) || 100_000 + i, item: d.item as string, x: d.x as number, y: d.y as number }));
};

/** Turns stored data or a backup into a valid island. Whatever does not fit is left out. */
export const toWorld = (raw: unknown): World => {
    const data = record(raw), outfit = record(data.outfit), wish = record(data.wish), cloud = record(data.cloud), story = whole(data.story, 5);
    return {
        spent: whole(data.spent),
        built: counts(data.built, 3),
        decor: decorations(data.decor),
        bag: counts(data.bag),
        clothes: Array.isArray(data.clothes) ? data.clothes.filter((c): c is string => typeof c === 'string') : [],
        outfit: { hat: text(outfit.hat), face: text(outfit.face), neck: text(outfit.neck) },
        story,
        wish: text(wish.date) !== undefined ? { date: text(wish.date)!, nr: whole(wish.nr), friend: text(wish.friend) ?? '', path: text(wish.path) ?? '', have: whole(wish.have) } : null,
        // The balloon flies when the story of the first island is told to its end
        isle: data.isle === 'cloud' && story === 5 ? 'cloud' : 'home',
        cloud: { decor: decorations(cloud.decor), story: whole(cloud.story, 5) },
    };
};

export const loadWorld = (): World => {
    try {
        return toWorld(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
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
    const here = window.location.pathname;
    // "/quiz/englisch" is not "/quiz/englisch-reden", but the levels of a game count
    if (!world.wish?.path || world.wish.have >= WISH_GOAL || (here !== world.wish.path && !here.startsWith(`${world.wish.path}/`))) return;
    world.wish.have = Math.min(WISH_GOAL, world.wish.have + stars);
    saveWorld(world);
};
