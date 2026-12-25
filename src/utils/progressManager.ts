import { countForWish } from '../world/state';
import { dayKey, loadProgress, saveProgress, XP_PER_LEVEL, type Achievement, type Progress } from './progressStore';
import { STICKER_COLLECTIONS, RARITY_CONFIG, WORD_PAGES, type Rarity, type Sticker } from './stickerData';

export * from './progressStore';

const ALL_STICKERS = STICKER_COLLECTIONS.flatMap(c => c.stickers);
const RARITIES: Rarity[] = ['legendary', 'epic', 'rare', 'uncommon', 'common'];

/** Every reward the games hand out */
export interface Gain {
    progress: Progress;
    /** Stars really added, sticker bonuses included */
    xp: number;
    leveledUp: boolean;
    unlockedAchievement: Achievement | null;
    unlockedSticker: Sticker | null;
}

/** A gain the way the reward window shows it */
export const rewardOf = ({ xp, leveledUp, unlockedAchievement, unlockedSticker }: Gain) => ({ xp, leveledUp, achievement: unlockedAchievement, sticker: unlockedSticker });

/** Sticker pages that are full. What each of them gives is promised in stickerData. */
export const getCollectionBonuses = (progress: Progress): string[] => {
    const owned = new Set(progress.unlockedStickers);
    return STICKER_COLLECTIONS.filter(c => c.stickers.every(s => owned.has(s.id))).map(c => c.id);
};

/** Puts a sticker the child does not have yet into the book. `luck` makes the rare ones more likely. */
const drawSticker = (progress: Progress, luck = 1): Sticker | null => {
    const owned = new Set(progress.unlockedStickers);
    const missing = ALL_STICKERS.filter(s => !owned.has(s.id));
    if (!missing.length) return null;
    if (getCollectionBonuses(progress).includes('farm')) luck *= 1.5;
    let rest = Math.random();
    const chance = (r: Rarity) => RARITY_CONFIG[r].chance * (r === 'common' || r === 'uncommon' ? 1 : luck);
    const rarity = RARITIES.find(r => (rest -= chance(r)) < 0) ?? 'common';
    const fitting = missing.filter(s => s.rarity === rarity);
    const pool = fitting.length ? fitting : missing;
    const sticker = pool[Math.floor(Math.random() * pool.length)];
    progress.unlockedStickers.push(sticker.id);
    return sticker;
};

const markPracticedToday = (progress: Progress): void => {
    const today = dayKey();
    if (progress.lastPracticeDate === today) return;
    const unbroken = progress.lastPracticeDate !== null && progress.lastPracticeDate >= dayKey(-1 - progress.restDays);
    progress.streakCount = unbroken ? progress.streakCount + 1 : 1;
    progress.lastPracticeDate = today;
};

/**
 * Adds stars and saves. Callers that already changed a loaded progress object must pass it in:
 * loading a second copy here would lose either their changes or the stars.
 * In the middle of a round `lookForTrophy` is false: only one trophy fits into the window at its end,
 * and what is not looked for now is found then.
 */
export const addXP = (amount: number, progress: Progress = loadProgress(), lookForTrophy = true): Gain => {
    const bonuses = getCollectionBonuses(progress);
    let xp = amount;
    if (bonuses.includes('zoo')) xp += 2;
    xp += 2 * WORD_PAGES.filter(id => bonuses.includes(id)).length;
    if (bonuses.includes('ocean')) xp = Math.ceil(xp * 1.05);
    if (bonuses.includes('fruits')) xp = Math.ceil(xp * 1.15);
    progress.levelCost = bonuses.includes('birds') ? XP_PER_LEVEL * 0.95 : XP_PER_LEVEL;

    // Counts the day first: a streak that ran out must not get longer by a bonus won today
    markPracticedToday(progress);
    progress.restDays = bonuses.includes('pets') ? 1 : 0;

    progress.xp += xp;
    countForWish(xp);
    const today = dayKey();
    progress.dailyXp = (progress.dailyDate === today ? progress.dailyXp : 0) + xp;
    progress.dailyDate = today;

    const level = Math.floor(progress.xp / progress.levelCost) + 1;
    const leveledUp = level > progress.level;
    if (leveledUp) progress.level = level;

    const unlockedAchievement = lookForTrophy ? checkAchievements(progress) : null;
    saveProgress(progress);
    return { progress, xp, leveledUp, unlockedAchievement, unlockedSticker: null };
};

const count = (progress: Progress, game: string) => Number(progress[`${game}GamesCount`]) || 0;
const gamesPlayed = (progress: Progress) => Object.keys(progress).filter(key => key.endsWith('GamesCount') && Number(progress[key]) > 0);

const REACHED: Record<string, (p: Progress) => boolean> = {
    first_game: p => p.gamesPlayed >= 1,
    reading_start: p => p.readingCardsCount >= 10,
    reading_pro: p => p.readingCardsCount >= 100,
    level_5: p => p.level >= 5,
    level_10: p => p.level >= 10,
    matching_start: p => p.matchingGamesCount >= 1,
    matching_pro: p => p.matchingGamesCount >= 10,
    synonym_start: p => p.synonymsGamesCount >= 1,
    synonym_pro: p => p.synonymsGamesCount >= 10,
    artikel_king: p => count(p, 'artikel') >= 10,
    clock_master: p => count(p, 'clock') + count(p, 'clockWords') + count(p, 'clockDual') >= 10,
    all_rounder: p => gamesPlayed(p).length >= 10,
};

/** Unlocks the next trophy the child has earned. Changes the progress, so save it afterwards. */
export const checkAchievements = (progress: Progress): Achievement | null => {
    const won = progress.achievements.find(a => !a.isUnlocked
        && (a.requiredScore > 0 ? progress.totalCorrectAnswers >= a.requiredScore : REACHED[a.id]?.(progress)));
    if (won) won.isUnlocked = true;
    return won ?? null;
};

/** Ends every reward: a sticker when it is due, one more look for trophies, then saves */
const finish = (gain: Gain, stickerDue: boolean, luck?: number): Gain => {
    if (stickerDue) gain.unlockedSticker = drawSticker(gain.progress, luck);
    gain.unlockedAchievement ??= checkAchievements(gain.progress);
    saveProgress(gain.progress);
    return gain;
};

/** One card read. The stars for it are added by the reading page. */
export const trackReading = (): { progress: Progress; unlockedSticker: Sticker | null } => {
    const progress = loadProgress();
    progress.readingCardsCount += 1;
    const unlockedSticker = progress.readingCardsCount % 5 === 0 ? drawSticker(progress) : null;
    saveProgress(progress);
    return { progress, unlockedSticker };
};

/** One finished game. `levelUp`: the next round starts one level higher, three is the top. */
export const trackGeneralGame = (gameId: string, stars = 10, levelUp = true): Gain => {
    const progress = loadProgress();
    progress[`${gameId}GamesCount`] = count(progress, gameId) + 1;
    progress.gamesPlayed += 1;
    if (levelUp) progress[`${gameId}Level`] = Math.min(3, (Number(progress[`${gameId}Level`]) || 1) + 1);
    const total = gamesPlayed(progress).reduce((sum, key) => sum + Number(progress[key]), 0);
    return finish(addXP(stars, progress), total % 3 === 0);
};

export const trackMatchingGame = (type: 'antonyms' | 'synonyms' = 'antonyms'): Gain => {
    const progress = loadProgress();
    if (type === 'synonyms') progress.synonymsGamesCount += 1;
    else progress.matchingGamesCount += 1;
    progress.gamesPlayed += 1;
    return finish(addXP(10, progress), (progress.matchingGamesCount + progress.synonymsGamesCount) % 3 === 0);
};

/** One right answer in the times tables. The window at the end of the round shows what came together. */
export const trackMultiplicationAnswer = (roundFinished = false): Gain => {
    const progress = loadProgress();
    progress.totalCorrectAnswers += 1;
    progress.multiplicationCorrectCount = (Number(progress.multiplicationCorrectCount) || 0) + 1;
    if (!roundFinished) return addXP(10, progress, false);
    progress.gamesPlayed += 1;
    // Every round brings a sticker here, and the rare ones are a little more likely than elsewhere
    return finish(addXP(10, progress), true, 1.5);
};

/** One right answer in plus / minus practice. After the last one the round itself is still counted. */
export const trackMathAnswer = (last = false): Gain => {
    const progress = loadProgress();
    progress.totalCorrectAnswers += 1;
    return addXP(5, progress, !last);
};
