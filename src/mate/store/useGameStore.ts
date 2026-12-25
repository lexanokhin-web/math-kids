import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelProgress, PlayerProfile } from '../data/types';
import { dayKey } from '../../utils/progressStore';

/* ============ XP Level Thresholds ============ */
const XP_PER_LEVEL = 500;

function calcLevel(xp: number): number {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function xpForNextLevel(xp: number): number {
    return XP_PER_LEVEL - (xp % XP_PER_LEVEL);
}

/* ============ Store Interface ============ */

interface GameState {
    profile: PlayerProfile;
    /* Actions */
    setGrade: (grade: number) => void;
    addXP: (amount: number) => void;
    updateLevelProgress: (levelId: string, progress: Partial<LevelProgress>) => void;
    getLevelProgress: (levelId: string) => LevelProgress | undefined;
    incrementStreak: () => void;
    addAchievement: (id: string) => void;
    getPlayerLevel: () => number;
    getXPForNext: () => number;
    getTotalStars: () => number;
    setLanguage: (lang: 'ru' | 'de') => void;
    resetProfile: () => void;
}

const defaultProfile: PlayerProfile = {
    name: 'Математик',
    avatar: '🧒',
    currentGrade: 1,
    xp: 0,
    level: 1,
    streak: 0,
    lastPlayDate: '',
    achievements: [],
    progress: {},
    // Saved profiles keep their language. New ones start in German, or in Russian where that is the language of the family.
    language: localStorage.getItem('mathkids_lang') === 'ru' ? 'ru' : 'de',
};

const count = (value: unknown) => (typeof value === 'number' && value > 0 && Number.isFinite(value) ? Math.floor(value) : 0);

/** Stored data can be damaged or come from an imported file, so only what fits is taken over */
export const toProfile = (raw: Partial<PlayerProfile> = {}): PlayerProfile => {
    const xp = count(raw.xp);
    const levels = Object.values(raw.progress ?? {}).filter(p => typeof p?.levelId === 'string');
    return {
        ...defaultProfile,
        currentGrade: Math.min(12, count(raw.currentGrade) || 1),
        xp,
        level: calcLevel(xp),
        streak: count(raw.streak),
        lastPlayDate: typeof raw.lastPlayDate === 'string' ? raw.lastPlayDate : '',
        progress: Object.fromEntries(levels.map(p => [p.levelId, {
            levelId: p.levelId,
            completed: p.completed === true,
            stars: Math.min(3, count(p.stars)),
            bestScore: count(p.bestScore),
            // JSON knows no Infinity, "no time yet" comes back as null
            bestTime: count(p.bestTime) || Infinity,
            attempts: count(p.attempts),
        }])),
        language: raw.language === 'de' || raw.language === 'ru' ? raw.language : defaultProfile.language,
    };
};

/* ============ Zustand Store with Persistence ============ */

export const useGameStore = create<GameState>()(
    persist(
        (set, get) => ({
            profile: { ...defaultProfile },

            setGrade: (grade) =>
                set((state) => ({
                    profile: { ...state.profile, currentGrade: grade },
                })),

            addXP: (amount) =>
                set((state) => {
                    const newXP = state.profile.xp + amount;
                    return {
                        profile: {
                            ...state.profile,
                            xp: newXP,
                            level: calcLevel(newXP),
                        },
                    };
                }),

            updateLevelProgress: (levelId, progress) =>
                set((state) => {
                    const existing = state.profile.progress[levelId] || {
                        levelId,
                        completed: false,
                        stars: 0,
                        bestScore: 0,
                        bestTime: Infinity,
                        attempts: 0,
                    };
                    return {
                        profile: {
                            ...state.profile,
                            progress: {
                                ...state.profile.progress,
                                // A worse second try takes nothing away
                                [levelId]: {
                                    levelId,
                                    completed: existing.completed || progress.completed === true,
                                    stars: Math.max(existing.stars, progress.stars ?? 0),
                                    bestScore: Math.max(existing.bestScore, progress.bestScore ?? 0),
                                    bestTime: Math.min(existing.bestTime, progress.bestTime ?? Infinity),
                                    attempts: existing.attempts + 1,
                                },
                            },
                        },
                    };
                }),

            getLevelProgress: (levelId) => get().profile.progress[levelId],

            // Counts days, not finished levels
            incrementStreak: () =>
                set(({ profile }) => {
                    if (profile.lastPlayDate === dayKey()) return {};
                    return { profile: { ...profile, streak: profile.lastPlayDate === dayKey(-1) ? profile.streak + 1 : 1, lastPlayDate: dayKey() } };
                }),

            addAchievement: (id) =>
                set((state) => {
                    if (state.profile.achievements.includes(id)) return state;
                    return {
                        profile: {
                            ...state.profile,
                            achievements: [...state.profile.achievements, id],
                        },
                    };
                }),

            getPlayerLevel: () => calcLevel(get().profile.xp),
            getXPForNext: () => xpForNextLevel(get().profile.xp),

            getTotalStars: () => {
                const prog = get().profile.progress;
                return Object.values(prog).reduce((sum, p) => sum + p.stars, 0);
            },

            setLanguage: (lang) =>
                set((state) => ({
                    profile: { ...state.profile, language: lang },
                })),

            resetProfile: () => set({ profile: { ...defaultProfile, language: get().profile.language } }),
        }),
        {
            name: 'math-olympiad-progress',
            merge: (saved, now) => ({ ...now, profile: toProfile((saved as Partial<GameState> | undefined)?.profile) }),
        }
    )
);
