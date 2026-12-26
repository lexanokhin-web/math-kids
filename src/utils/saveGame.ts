import { toProfile, useGameStore } from '../mate/store/useGameStore';
import type { PlayerProfile } from '../mate/data/types';
import { ISLAND_PIC, loadWorld, saveWorld, toList, toWorld, type World } from '../world/state';
import { putTasks, takeTasks } from '../quiz/memory';
import { pack, unpack } from './packed';
import { session } from './storageGuard';
import { dayKey, getEmptyProgress, loadProgress, resetProgress, saveProgress, toProgress, type Progress } from './progressStore';

/** Everything the app remembers about a child, for a file and for another device */
export interface SaveGame {
    app: 'math-kids';
    /** Day it was made */
    date: string;
    progress: Progress;
    world: World;
    olympiad: PlayerProfile;
    settings: Record<string, string>;
}

/** Settings that belong to the child. Volume and sound stay with the device, big pictures can be made again. */
const SETTINGS = [
    'mathkids_lang', 'mathkids_theme', 'mathkids_subject', 'mathkids_difficulty', 'mathkids_input_mode', 'mathkids_daily_goal', 'mathkids_clock_24h', 'mathkids_clock_hands_style',
    'mathkids_text_size', 'mathkids_calm', 'mathkids_voice_speed', 'mathkids_break',
    'mathkids_reading_font_size', 'mathkids_reading_font_size_frozen', 'mathkids_reading_font_size_lvl3', 'mathkids_reading_font_size_lvl4',
];
/** All of them are single words or numbers */
const isSetting = (value: unknown): value is string => typeof value === 'string' && /^[\w.-]{1,20}$/.test(value);
/** Far above the largest possible game. Whatever is bigger was not made by this app. */
const MAX_SIZE = 1_000_000;

/** Without everything that readSaveGame can add again, so that it fits into a code for the camera */
export const takeSaveGame = () => {
    const progress = loadProgress(), empty = getEmptyProgress(), world = loadWorld(), { profile } = useGameStore.getState();
    return {
        app: 'math-kids',
        date: dayKey(),
        progress: {
            ...Object.fromEntries(Object.entries(progress).filter(([key, value]) => value !== empty[key])),
            achievements: progress.achievements.filter(a => a.isUnlocked).map(a => a.id),
        },
        world: { ...world, decor: toList(world.decor), cloud: { ...world.cloud, decor: toList(world.cloud.decor) } },
        olympiad: { ...profile, progress: Object.values(profile.progress) },
        settings: Object.fromEntries(SETTINGS.map(key => [key, localStorage.getItem(key)]).filter(([, value]) => value !== null)),
    };
};

/** Files and links come from outside: only what fits is taken over, null if it is no save game at all */
export const readSaveGame = (text: string): SaveGame | null => {
    if (text.length > MAX_SIZE) return null;
    try {
        const raw = JSON.parse(text) as Partial<Record<keyof SaveGame, unknown>> | null;
        if (raw?.app !== 'math-kids') return null;
        const settings = (raw.settings ?? {}) as Record<string, unknown>;
        return {
            app: 'math-kids',
            date: typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : '',
            progress: toProgress(raw.progress),
            world: toWorld(raw.world),
            olympiad: toProfile((raw.olympiad ?? undefined) as Partial<PlayerProfile> | undefined),
            settings: Object.fromEntries(SETTINGS.filter(key => isSetting(settings[key])).map(key => [key, settings[key] as string])),
        };
    } catch {
        return null;
    }
};

const UNDO = 'mathkids_undo', UNDO_TASKS = 'mathkids_undo_tasks';
/** Until the tab is closed, a wrong tap can be taken back */
const keepUndo = () => { session.set(UNDO, JSON.stringify(takeSaveGame())); session.set(UNDO_TASKS, takeTasks()); };
const write = (game: SaveGame) => {
    saveProgress(game.progress);
    saveWorld(game.world);
    useGameStore.setState({ profile: game.olympiad });
    for (const key of SETTINGS) {
        if (key in game.settings) localStorage.setItem(key, game.settings[key]);
        else localStorage.removeItem(key);
    }
    localStorage.removeItem('mathkids_last_game');
    // The next visit to an island takes a new picture
    Object.values(ISLAND_PIC).forEach(key => localStorage.removeItem(key));
};

/** The page has to be loaded again afterwards: language and colours are read once at the start */
export const applySaveGame = (game: SaveGame) => { keepUndo(); write(game); };

/** Deletes what was reached. The settings stay. */
export const startOver = () => {
    keepUndo();
    resetProgress();
    useGameStore.getState().resetProfile();
    localStorage.removeItem('mathkids_last_game');
    putTasks('');
};

export const canUndo = () => session.get(UNDO) !== null;
export const undo = () => {
    const game = readSaveGame(session.get(UNDO) ?? '');
    session.remove(UNDO);
    if (game) { write(game); putTasks(session.get(UNDO_TASKS) ?? ''); }
};

/* A save game as part of a link. What follows the # stays in the browser and is never sent to a server. */

const toText = (bytes: Uint8Array) => btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const toBytes = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

const readAll = async (stream: ReadableStream<Uint8Array<ArrayBuffer>>) => {
    const parts: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    const reader = stream.getReader();
    for (;;) {
        const { done, value } = await reader.read();
        if (done) return new Uint8Array(await new Blob(parts).arrayBuffer());
        size += value.length;
        // A few bytes can unpack to gigabytes
        if (size > MAX_SIZE) throw new Error('too large');
        parts.push(value);
    }
};

/** Up to here the code is easy to read for a camera without compressing it */
const EASY = 1000;

/** b… holds the bytes as they are, for every device. z… is compressed, browsers can read it since 2023. */
export const toCode = async (game: object) => {
    const bytes = pack(game), plain = `b${toText(bytes)}`;
    if (plain.length <= EASY || !('CompressionStream' in window)) return plain;
    return `z${toText(await readAll(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))))}`;
};
export const fromCode = async (code: string): Promise<SaveGame | null> => {
    try {
        const bytes = toBytes(code.slice(1));
        const game = unpack(code.startsWith('z') ? await readAll(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))) : bytes);
        return readSaveGame(JSON.stringify(game));
    } catch {
        return null;
    }
};
