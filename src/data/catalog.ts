import type { Progress } from '../utils/progressManager';

export type SubjectId = 'math' | 'deutsch' | 'reading';

export interface Game {
    to: string;
    /** Emoji or a plain maths sign */
    icon: string;
    title: string;
    /** Tiny example so children see at a glance what they will practise */
    example: string;
    /** Prefix used by progressManager: `${id}Level` */
    levelId?: string;
}

export interface Subject {
    id: SubjectId;
    title: string;
    groups: { label: string; games: Game[] }[];
}

export const SUBJECTS: Subject[] = [
    {
        id: 'math',
        title: 'Mathe',
        groups: [
            {
                label: 'Rechnen',
                games: [
                    { to: '/game/addition', icon: '+', title: 'Plus', example: '4 + 3' },
                    { to: '/game/subtraction', icon: '−', title: 'Minus', example: '9 − 5' },
                    { to: '/game/manual', icon: '±', title: 'Plus & Minus', example: 'Gemischt' },
                    { to: '/game/multiplication', icon: '×', title: 'Malrechnen', example: '3 × 4' },
                ],
            },
            {
                label: 'Schriftlich rechnen',
                games: [
                    { to: '/game/verticalAddition', icon: '+', title: 'Schriftlich Plus', example: 'Untereinander' },
                    { to: '/game/verticalSubtraction', icon: '−', title: 'Schriftlich Minus', example: 'Untereinander' },
                ],
            },
            {
                label: 'Uhrzeit',
                games: [
                    { to: '/clock', icon: '⏰', title: 'Uhr lesen', example: '10:30', levelId: 'clock' },
                    { to: '/clock-words', icon: '💬', title: 'Uhrzeit in Worten', example: 'Halb elf', levelId: 'clockWords' },
                    { to: '/clock-dual', icon: '🌙', title: 'Tag und Nacht', example: '1 Uhr = 13 Uhr' },
                ],
            },
            {
                label: 'Zahlen & Logik',
                games: [
                    { to: '/comparison', icon: '🐊', title: 'Größer oder kleiner', example: '12 < 13', levelId: 'comparison' },
                    { to: '/sequence', icon: '🐍', title: 'Zahlen-Schlange', example: '2, 4, 6, ?', levelId: 'sequence' },
                    { to: '/bridge', icon: '🌉', title: 'Rechen-Brücke', example: 'Schritt für Schritt', levelId: 'bridge' },
                    { to: '/sequence-memory', icon: '🧠', title: 'Merk-Meister', example: 'Reihenfolge merken' },
                ],
            },
        ],
    },
    {
        id: 'deutsch',
        title: 'Deutsch',
        groups: [
            {
                label: 'Grammatik',
                games: [
                    { to: '/artikel', icon: '👑', title: 'Der, die, das', example: 'der Hund', levelId: 'artikel' },
                    { to: '/wortarten', icon: '🏷️', title: 'Wortarten', example: 'Nomen, Verb …', levelId: 'wortarten' },
                ],
            },
            {
                label: 'Wortspiele',
                games: [
                    { to: '/matching/antonyms', icon: '🎭', title: 'Gegenteile', example: 'groß – klein' },
                    { to: '/matching/synonyms', icon: '👯', title: 'Synonyme', example: 'schnell – flott' },
                    { to: '/rhyme', icon: '🕵️', title: 'Reim-Detektiv', example: 'Haus – Maus', levelId: 'rhyme' },
                    { to: '/gap', icon: '✏️', title: 'Lücken-Füller', example: 'Der ___ bellt.', levelId: 'gap' },
                    { to: '/unscramble', icon: '🥗', title: 'Wort-Salat', example: 'S-U-A-H', levelId: 'unscramble' },
                    { to: '/image-match', icon: '🖼️', title: 'Bild & Wort', example: 'Paare finden', levelId: 'imageMatch' },
                    { to: '/syllables-train', icon: '🚂', title: 'Silben-Zug', example: 'To-ma-te', levelId: 'syllable' },
                ],
            },
        ],
    },
    {
        id: 'reading',
        title: 'Lesen',
        groups: [
            {
                label: 'Erste Schritte',
                games: [
                    { to: '/syllables', icon: '🔤', title: 'Silben', example: 'Ma, Lo, Wi' },
                    { to: '/words', icon: '🍎', title: 'Wörter', example: 'Zwei Silben' },
                    { to: '/phrases', icon: '💬', title: 'Kurze Sätze', example: 'Ein paar Wörter' },
                ],
            },
            {
                label: 'Lesestufen',
                games: [
                    { to: '/extended-sentences', icon: '🌱', title: 'Stufe 1', example: 'Leicht' },
                    { to: '/sentences', icon: '🌿', title: 'Stufe 2', example: 'Lola' },
                    { to: '/lola-level-2', icon: '🌳', title: 'Stufe 3', example: 'Lola' },
                    { to: '/lola-level-3', icon: '⛰️', title: 'Stufe 4', example: 'Lola' },
                    { to: '/lola-level-4', icon: '🚀', title: 'Stufe 5', example: 'Lola' },
                ],
            },
            {
                label: 'Geschichten',
                games: [
                    { to: '/elsa-anna', icon: '❄️', title: 'Eiskönigin', example: 'Elsa & Anna' },
                ],
            },
        ],
    },
];

export const findGame = (path: string | null): { game: Game; subject: Subject } | null => {
    for (const subject of SUBJECTS) {
        for (const group of subject.groups) {
            const game = group.games.find(g => g.to === path);
            if (game) return { game, subject };
        }
    }
    return null;
};

export const getGameLevel = (progress: Progress, game: Game): number | undefined =>
    game.levelId ? Math.min(3, Number(progress[`${game.levelId}Level`]) || 1) : undefined;

const LAST_GAME_KEY = 'mathkids_last_game';
export const rememberGame = (path: string) => {
    if (findGame(path)) localStorage.setItem(LAST_GAME_KEY, path);
};
export const getLastGame = () => findGame(localStorage.getItem(LAST_GAME_KEY));
