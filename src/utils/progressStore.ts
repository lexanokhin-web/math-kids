import { resetWorld } from '../world/state';

/** What the child has reached. This file only stores it; everything that hands out rewards is in progressManager. */
export interface Achievement {
    id: string;
    title: string;
    description: string;
    requiredScore: number;
    isUnlocked: boolean;
}
/** Games that show their own level; every other game starts at 1 when it is opened */
const OWN_LEVEL = ['artikel', 'syllable', 'comparison', 'rhyme', 'sequence', 'gap', 'unscramble', 'bridge', 'imageMatch', 'sequenceMemory', 'matching', 'clock', 'clockWords', 'clockDual', 'wortarten'] as const;
type OwnLevels = { [G in (typeof OWN_LEVEL)[number] as `${G}Level`]: number };

export interface Progress extends OwnLevels {
    totalCorrectAnswers: number;
    achievements: Achievement[];
    highScore: number;
    gamesPlayed: number;
    xp: number;
    level: number;
    readingCardsCount: number;
    matchingGamesCount: number;
    synonymsGamesCount: number;
    unlockedStickers: string[];
    streakCount: number;
    lastPracticeDate: string | null;
    /** XP collected on `dailyDate` (local calendar day) */
    dailyXp: number;
    dailyDate: string | null;
    /** Days without practice that do not end the streak, a sticker bonus */
    restDays: number;
    /** Stars for one level, fewer with a sticker bonus */
    levelCost: number;

    // The same two for every other game
    [key: `${string}Level`]: number | undefined;
    [key: `${string}GamesCount`]: number | undefined;
    [key: string]: number | string | Achievement[] | string[] | boolean | null | undefined;
}

const defaultAchievements: Achievement[] = [
    { id: 'first_star', title: 'Erster Stern!', description: 'Beantworte deine erste Frage richtig', requiredScore: 1, isUnlocked: false },
    { id: 'math_rookie', title: 'Mathe-Anfänger', description: 'Beantworte 5 Fragen richtig', requiredScore: 5, isUnlocked: false },
    { id: 'math_explorer', title: 'Mathe-Entdecker', description: 'Beantworte 10 Fragen richtig', requiredScore: 10, isUnlocked: false },
    { id: 'math_master', title: 'Mathe-Meister', description: 'Beantworte 20 Fragen richtig', requiredScore: 20, isUnlocked: false },
    { id: 'math_genius', title: 'Mathe-Genie', description: 'Beantworte 50 Fragen richtig', requiredScore: 50, isUnlocked: false },
    { id: 'hundred_club', title: '100er Club', description: 'Beantworte 100 Fragen richtig', requiredScore: 100, isUnlocked: false },
    { id: 'first_game', title: 'Erstes Spiel', description: 'Beende dein erstes Spiel', requiredScore: 0, isUnlocked: false },
    { id: 'reading_start', title: 'Lese-Starter', description: 'Lies deine ersten 10 Karten', requiredScore: 0, isUnlocked: false },
    { id: 'reading_pro', title: 'Lese-Profi', description: 'Lies 100 Karten', requiredScore: 0, isUnlocked: false },
    { id: 'level_5', title: 'Level 5 erreicht!', description: 'Lerne weiter so!', requiredScore: 0, isUnlocked: false },
    { id: 'level_10', title: 'Level 10 Master!', description: 'Du bist großartig!', requiredScore: 0, isUnlocked: false },
    { id: 'matching_start', title: 'Paarsucher', description: 'Finde deine ersten 5 Gegenteile', requiredScore: 0, isUnlocked: false },
    { id: 'matching_pro', title: 'Antonym-Experte', description: 'Beende 10 Gegenteile-Spiele', requiredScore: 0, isUnlocked: false },
    { id: 'synonym_start', title: 'Wortakrobat', description: 'Finde deine ersten Synonyme', requiredScore: 0, isUnlocked: false },
    { id: 'synonym_pro', title: 'Sprach-Jongleur', description: 'Beende 10 Synonym-Spiele', requiredScore: 0, isUnlocked: false },
    { id: 'artikel_king', title: 'Artikel-König', description: 'Werde Meister der Artikel', requiredScore: 0, isUnlocked: false },
    { id: 'clock_master', title: 'Uhren-Meister', description: 'Lerne die Uhrzeit wie ein Profi', requiredScore: 0, isUnlocked: false },
    { id: 'all_rounder', title: 'Alleskönner', description: 'Spiele 10 verschiedene Spiele', requiredScore: 0, isUnlocked: false },
];

const STORAGE_KEY = 'mathkids_progress';
export const XP_PER_LEVEL = 100;

export const getEmptyProgress = (): Progress => ({
    totalCorrectAnswers: 0,
    achievements: defaultAchievements.map(a => ({ ...a })),
    highScore: 0,
    gamesPlayed: 0,
    xp: 0,
    level: 1,
    readingCardsCount: 0,
    matchingGamesCount: 0,
    synonymsGamesCount: 0,
    unlockedStickers: [],
    streakCount: 0,
    lastPracticeDate: null,
    dailyXp: 0,
    dailyDate: null,
    restDays: 0,
    levelCost: XP_PER_LEVEL,
    ...Object.fromEntries(OWN_LEVEL.map(game => [`${game}Level`, 1])) as OwnLevels,
});

/** Local calendar day as YYYY-MM-DD, so a day ends at midnight where the child lives. */
export const dayKey = (offset = 0): string => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const isDay = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

/** Turns stored data or a backup into a valid progress. Whatever does not fit is left out, so a damaged entry never breaks a page. */
export const toProgress = (raw: unknown): Progress => {
    const progress = getEmptyProgress();
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return progress;
    const data = raw as Record<string, unknown>;
    for (const [key, value] of Object.entries(data)) {
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) continue;
        if (typeof progress[key] !== 'number' && !/(Level|Count)$/.test(key)) continue;
        // Every game has three levels, only the level of the child itself has no end
        progress[key] = key !== 'level' && key.endsWith('Level') ? Math.min(3, Math.max(1, Math.round(value))) : Math.round(value);
    }
    progress.level = Math.max(1, progress.level);
    progress.levelCost = Math.min(XP_PER_LEVEL, Math.max(50, progress.levelCost));
    progress.unlockedStickers = [...new Set(strings(data.unlockedStickers))];
    if (data.textsRead !== undefined) progress.textsRead = [...new Set(strings(data.textsRead))];
    progress.lastPracticeDate = isDay(data.lastPracticeDate) ? data.lastPracticeDate : null;
    progress.dailyDate = isDay(data.dailyDate) ? data.dailyDate : null;
    // Titles always come from the code, only what is unlocked counts. Save games hold just the ids.
    const trophies = Array.isArray(data.achievements) ? data.achievements as (Partial<Achievement> | string | null)[] : [];
    const unlocked = new Set(trophies.map(a => (typeof a === 'string' ? a : a?.isUnlocked ? a.id : undefined)));
    progress.achievements.forEach(a => { a.isUnlocked = unlocked.has(a.id); });
    return progress;
};

export const loadProgress = (): Progress => {
    let raw: unknown = null;
    try {
        raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    } catch (e) {
        console.error('Failed to load progress', e);
    }
    const progress = toProgress(raw);
    // The streak ends when neither today nor yesterday was practised
    if (progress.lastPracticeDate && progress.lastPracticeDate < dayKey(-1 - progress.restDays)) progress.streakCount = 0;
    if (progress.dailyDate !== dayKey()) progress.dailyXp = 0;
    return progress;
};

export const saveProgress = (progress: Progress): void => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
        console.error('Failed to save progress', e);
    }
};

/** Stars collected in the current level and how many are still missing for the next one */
export const levelStep = ({ xp, level, levelCost }: Progress) => {
    const missing = Math.max(1, Math.ceil(level * levelCost - xp));
    return { missing, have: Math.max(0, levelCost - missing), cost: levelCost };
};

export const setGameLevel = (gameId: string, level: number): Progress => {
    const progress = loadProgress();
    if (level >= 1 && level <= 3) {
        progress[`${gameId}Level`] = level;
        saveProgress(progress);
    }
    return progress;
};

const GOAL_KEY = 'mathkids_daily_goal';
export const DAILY_GOALS = [30, 50, 100];
/** Stars for one day, chosen in the settings */
export const getDailyGoal = (): number => {
    const goal = Number(localStorage.getItem(GOAL_KEY));
    return DAILY_GOALS.includes(goal) ? goal : 50;
};
export const setDailyGoal = (goal: number) => localStorage.setItem(GOAL_KEY, String(goal));

export const resetProgress = (): Progress => {
    const empty = getEmptyProgress();
    saveProgress(empty);
    resetWorld();
    return empty;
};
