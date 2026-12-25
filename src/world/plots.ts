/* Houses, prices and goals of both islands. The start page needs them, so everything that is only read on the island lies in places.ts and chapters.ts. */
import type { CritterKind } from './Critter';
import { ISLAND_PIC, loadWorld, starsLeft, storyOf, type IsleId, type World } from './state';
import { loadProgress } from '../utils/progressManager';

export interface Plot {
    isle: IsleId; id: string; name: string; /** "bis zur Bäckerei" */ to: string;
    chapter: number; cost: number; x: number; y: number;
    friend: { kind: CritterKind; name: string; /** Stays when a wish is fulfilled */ gift: string };
}

const HOME_PLACES: Omit<Plot, 'isle'>[] = [
    { id: 'house', name: 'Foxis Haus', to: 'zu Foxis Haus', chapter: 0, cost: 30, x: 105, y: 478, friend: { kind: 'mouse', name: 'Mika', gift: '🧀' } },
    { id: 'garden', name: 'Blumengarten', to: 'zum Blumengarten', chapter: 0, cost: 50, x: 318, y: 455, friend: { kind: 'rabbit', name: 'Hoppel', gift: '🌻' } },
    { id: 'bakery', name: 'Bäckerei', to: 'zur Bäckerei', chapter: 0, cost: 70, x: 212, y: 405, friend: { kind: 'bear', name: 'Bruno', gift: '🥨' } },
    { id: 'pond', name: 'Seerosenteich', to: 'zum Seerosenteich', chapter: 1, cost: 90, x: 62, y: 372, friend: { kind: 'frog', name: 'Fritz', gift: '🪷' } },
    { id: 'playground', name: 'Spielplatz', to: 'zum Spielplatz', chapter: 1, cost: 120, x: 325, y: 350, friend: { kind: 'panda', name: 'Pia', gift: '🪁' } },
    { id: 'library', name: 'Bücherei', to: 'zur Bücherei', chapter: 1, cost: 150, x: 200, y: 312, friend: { kind: 'owl', name: 'Olga', gift: '📚' } },
    { id: 'icecream', name: 'Eisdiele', to: 'zur Eisdiele', chapter: 2, cost: 180, x: 88, y: 285, friend: { kind: 'pig', name: 'Rosa', gift: '🍦' } },
    { id: 'treehouse', name: 'Baumhaus', to: 'zum Baumhaus', chapter: 2, cost: 210, x: 318, y: 250, friend: { kind: 'koala', name: 'Kiki', gift: '🌿' } },
    { id: 'windmill', name: 'Windmühle', to: 'zur Windmühle', chapter: 2, cost: 250, x: 200, y: 215, friend: { kind: 'cat', name: 'Mimi', gift: '🎐' } },
    { id: 'lighthouse', name: 'Leuchtturm', to: 'zum Leuchtturm', chapter: 3, cost: 300, x: 342, y: 155, friend: { kind: 'penguin', name: 'Pepe', gift: '⚓' } },
    { id: 'observatory', name: 'Sternwarte', to: 'zur Sternwarte', chapter: 3, cost: 350, x: 66, y: 180, friend: { kind: 'hedgehog', name: 'Ida', gift: '🔭' } },
    { id: 'castle', name: 'Sternenschloss', to: 'zum Sternenschloss', chapter: 3, cost: 400, x: 205, y: 122, friend: { kind: 'dragon', name: 'Dilo', gift: '🎉' } },
];
/** The second island: four islets above the clouds. Every house costs 20 stars more than the one before. */
const CLOUD_PLACES: Omit<Plot, 'isle'>[] = [
    { id: 'woolhouse', name: 'Wollstube', to: 'zur Wollstube', chapter: 0, cost: 80, x: 98, y: 478, friend: { kind: 'sheep', name: 'Lotte', gift: '🧶' } },
    { id: 'teahouse', name: 'Teehaus', to: 'zum Teehaus', chapter: 0, cost: 100, x: 206, y: 424, friend: { kind: 'hippo', name: 'Hugo', gift: '🫖' } },
    { id: 'post', name: 'Wolkenpost', to: 'zur Wolkenpost', chapter: 0, cost: 120, x: 314, y: 468, friend: { kind: 'duck', name: 'Emma', gift: '💌' } },
    { id: 'bath', name: 'Badehaus', to: 'zum Badehaus', chapter: 1, cost: 140, x: 64, y: 346, friend: { kind: 'elephant', name: 'Toni', gift: '🪣' } },
    { id: 'music', name: 'Musikpavillon', to: 'zum Musikpavillon', chapter: 1, cost: 160, x: 154, y: 316, friend: { kind: 'lion', name: 'Leo', gift: '🥁' } },
    { id: 'flight', name: 'Flugschule', to: 'zur Flugschule', chapter: 1, cost: 180, x: 90, y: 242, friend: { kind: 'dog', name: 'Paul', gift: '🦴' } },
    { id: 'atelier', name: 'Malwerkstatt', to: 'zur Malwerkstatt', chapter: 2, cost: 200, x: 322, y: 350, friend: { kind: 'raccoon', name: 'Klecks', gift: '🎨' } },
    { id: 'greenhouse', name: 'Gewächshaus', to: 'zum Gewächshaus', chapter: 2, cost: 220, x: 268, y: 262, friend: { kind: 'turtle', name: 'Trudi', gift: '🌵' } },
    { id: 'circus', name: 'Zirkuszelt', to: 'zum Zirkuszelt', chapter: 2, cost: 240, x: 344, y: 230, friend: { kind: 'monkey', name: 'Coco', gift: '🍌' } },
    { id: 'clocktower', name: 'Uhrturm', to: 'zum Uhrturm', chapter: 3, cost: 260, x: 76, y: 130, friend: { kind: 'sloth', name: 'Gustav', gift: '⏰' } },
    { id: 'wheel', name: 'Riesenrad', to: 'zum Riesenrad', chapter: 3, cost: 280, x: 328, y: 122, friend: { kind: 'giraffe', name: 'Greta', gift: '🍿' } },
    { id: 'palace', name: 'Regenbogenpalast', to: 'zum Regenbogenpalast', chapter: 3, cost: 300, x: 205, y: 106, friend: { kind: 'unicorn', name: 'Stella', gift: '🪄' } },
];
/** The houses of both islands */
export const PLOTS: Plot[] = [...HOME_PLACES.map(p => ({ ...p, isle: 'home' as const })), ...CLOUD_PLACES.map(p => ({ ...p, isle: 'cloud' as const }))];
export const placesOf = (isle: IsleId) => PLOTS.filter(p => p.isle === isle);
export const MAX_STAGE = 3;
export const STAGE_NAMES = ['', 'gebaut', 'geschmückt', 'golden'];
export const stageCost = (place: Plot, next: number) => (next === 1 ? place.cost : next === 2 ? place.cost : Math.round(place.cost * 1.5));

/** Every island has a story in five chapters */
export const CHAPTER_COUNT = 5;
export const ISLES: Record<IsleId, { name: string; /** "zur Wolkeninsel" */ to: string }> = {
    home: { name: 'Sterneninsel', to: 'zur Sterneninsel' },
    cloud: { name: 'Wolkeninsel', to: 'zur Wolkeninsel' },
};

/** The balloon is ready as soon as the story of the first island is told to its end. That needs all twelve houses, but no golden roofs. */
export const cloudOpen = (world: World) => world.story >= CHAPTER_COUNT;
/** Something glitters in the sky from the chapter in which the wind makes friends */
export const cloudHint = (world: World) => world.story >= 4 && !cloudOpen(world);

const chapterDone = (world: World, isle: IsleId, chapter: number) => placesOf(isle).every(p => p.chapter !== chapter || world.built[p.id]);
/** Highest chapter whose plots are free of fog */
export const openChapter = (world: World, isle = world.isle) => { let c = 0; while (c < 3 && chapterDone(world, isle, c) && storyOf(world, isle) > c + 1) c++; return c; };
/** A chapter the child can read now, or null. The first one of the second island is told at home. */
export const newStory = (world: World): { isle: IsleId; chapter: number } | null => {
    const isle = world.isle === 'home' && cloudOpen(world) && world.cloud.story === 0 ? 'cloud' : world.isle, chapter = storyOf(world, isle);
    if (chapter >= CHAPTER_COUNT) return null;
    return chapter === 0 || chapterDone(world, isle, chapter - 1) ? { isle, chapter } : null;
};

/** The island as last seen by the child, or a ready-made one that fits */
export const islandPicture = (world: World, isle = world.isle) => {
    const own = localStorage.getItem(ISLAND_PIC[isle]), houses = placesOf(isle).filter(p => world.built[p.id]).length, state = houses < 3 ? 'sturm' : houses < 10 ? 'mitte' : 'fertig';
    return own ?? (isle === 'cloud' ? `/images/wolken/wolken-${state}.webp` : `/images/insel/insel-${state}.webp`);
};

export const DECOR: { item: string; name: string; cost: number; /** Sold as soon as the second island is open */ cloud?: boolean }[] = [
    { item: '🌷', name: 'Tulpe', cost: 5 }, { item: '🍄', name: 'Pilz', cost: 8 }, { item: '🌲', name: 'Tanne', cost: 10 }, { item: '🌳', name: 'Baum', cost: 10 }, { item: '🌴', name: 'Palme', cost: 12 }, { item: '🪨', name: 'Stein', cost: 5 },
    { item: '🐚', name: 'Muschel', cost: 8 }, { item: '🦋', name: 'Schmetterling', cost: 15 }, { item: '🐞', name: 'Marienkäfer', cost: 12 }, { item: '🎈', name: 'Luftballon', cost: 15 }, { item: '🏮', name: 'Laterne', cost: 20 }, { item: '⛲', name: 'Brunnen', cost: 40 },
    { item: '🛶', name: 'Kanu', cost: 35 }, { item: '⛵', name: 'Segelboot', cost: 50 }, { item: '🦢', name: 'Schwan', cost: 30 }, { item: '⛺', name: 'Zelt', cost: 45 }, { item: '🎠', name: 'Karussell', cost: 80 }, { item: '🌈', name: 'Regenbogen', cost: 100 },
    { item: '☁️', name: 'Wölkchen', cost: 10, cloud: true }, { item: '🍭', name: 'Lutscher', cost: 12, cloud: true }, { item: '💎', name: 'Kristall', cost: 15, cloud: true }, { item: '🐝', name: 'Biene', cost: 15, cloud: true }, { item: '🕊️', name: 'Taube', cost: 20, cloud: true },
    { item: '🌟', name: 'Stern', cost: 25, cloud: true }, { item: '🌙', name: 'Mondlampe', cost: 40, cloud: true }, { item: '🧸', name: 'Riesenteddy', cost: 60, cloud: true }, { item: '🚀', name: 'Rakete', cost: 90, cloud: true }, { item: '🛸', name: 'Ufo', cost: 110, cloud: true },
];
export const CLOTHES: { id: string; slot: 'hat' | 'face' | 'neck'; name: string; cost: number; cloud?: boolean }[] = [
    { id: 'scarf', slot: 'neck', name: 'Schal', cost: 20 }, { id: 'glasses', slot: 'face', name: 'Lesebrille', cost: 25 }, { id: 'party', slot: 'hat', name: 'Partyhut', cost: 30 }, { id: 'bow', slot: 'neck', name: 'Schleife', cost: 30 },
    { id: 'cap', slot: 'hat', name: 'Kappe', cost: 40 }, { id: 'sunglasses', slot: 'face', name: 'Sonnenbrille', cost: 50 }, { id: 'flowers', slot: 'hat', name: 'Blumenkranz', cost: 60 }, { id: 'pirate', slot: 'hat', name: 'Piratenhut', cost: 80 },
    { id: 'stars', slot: 'face', name: 'Sternenbrille', cost: 90 }, { id: 'cape', slot: 'neck', name: 'Heldenumhang', cost: 120 }, { id: 'wizard', slot: 'hat', name: 'Zauberhut', cost: 140 }, { id: 'medal', slot: 'neck', name: 'Medaille', cost: 160 }, { id: 'astronaut', slot: 'hat', name: 'Raumhelm', cost: 200 }, { id: 'crown', slot: 'hat', name: 'Krone', cost: 250 },
    { id: 'beanie', slot: 'hat', name: 'Pudelmütze', cost: 45, cloud: true }, { id: 'hearts', slot: 'face', name: 'Herzbrille', cost: 60, cloud: true }, { id: 'pilot', slot: 'hat', name: 'Fliegermütze', cost: 90, cloud: true },
    { id: 'rainbow', slot: 'neck', name: 'Bunter Schal', cost: 100, cloud: true }, { id: 'horn', slot: 'hat', name: 'Einhornreif', cost: 150, cloud: true }, { id: 'wings', slot: 'neck', name: 'Wolkenflügel', cost: 220, cloud: true },
];

/** The next thing worth saving for: first unbuilt plot, then the cheapest upgrade. When an island is finished, the other one has its turn. */
export const nextGoal = (world: World = loadWorld(), xp: number = loadProgress().xp) => {
    const stars = starsLeft(xp, world);
    const goalOn = (isle: IsleId) => {
        const open = openChapter(world, isle), places = placesOf(isle);
        return places.find(p => p.chapter <= open && !world.built[p.id])
            ?? places.filter(p => (world.built[p.id] ?? MAX_STAGE) < MAX_STAGE).sort((a, b) => stageCost(a, world.built[a.id] + 1) - stageCost(b, world.built[b.id] + 1))[0];
    };
    const next = goalOn(world.isle) ?? (world.isle === 'cloud' ? goalOn('home') : world.cloud.story > 0 ? goalOn('cloud') : undefined);
    if (!next) return { stars, place: null, cost: 0, missing: 0 };
    const cost = stageCost(next, (world.built[next.id] ?? 0) + 1);
    return { stars, place: next, cost, missing: Math.max(0, cost - stars) };
};
