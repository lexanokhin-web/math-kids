import type { Progress } from '../utils/progressStore';

export type SubjectId = 'math' | 'deutsch' | 'reading' | 'wissen';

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
                    { to: '/quiz/teilen', icon: '🍕', title: 'Teilen', example: '12 : 3', levelId: 'quiz_teilen' },
                    { to: '/quiz/verdoppeln', icon: '👯', title: 'Doppelt und halb', example: '5 + 5', levelId: 'quiz_verdoppeln' },
                    { to: '/quiz/sachaufgaben', icon: '🧺', title: 'Rechengeschichten', example: 'Lesen und rechnen', levelId: 'quiz_sachaufgaben' },
                ],
            },
            {
                label: 'Kopfrechnen',
                games: [
                    { to: '/quiz/zehnerfreunde', icon: '🤝', title: 'Zehnerfreunde', example: '7 + ? = 10', levelId: 'quiz_zehnerfreunde' },
                    { to: '/quiz/fehlende-zahl', icon: '❓', title: 'Fehlende Zahl', example: '5 + ? = 9', levelId: 'quiz_fehlende-zahl' },
                    { to: '/quiz/rechenkette', icon: '🔗', title: 'Rechenkette', example: '4 + 3 − 2', levelId: 'quiz_rechenkette' },
                    { to: '/quiz/rechenzeichen', icon: '🪄', title: 'Zeichen-Zauber', example: '6 ? 2 = 8', levelId: 'quiz_rechenzeichen' },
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
                    { to: '/clock', icon: '⏰', title: 'Uhr lesen', example: '10:10', levelId: 'clock' },
                    { to: '/clock-words', icon: '💬', title: 'Uhrzeit in Worten', example: 'Halb elf', levelId: 'clockWords' },
                    { to: '/clock-dual', icon: '🌙', title: 'Tag und Nacht', example: '1 Uhr = 13 Uhr' },
                ],
            },
            {
                label: 'Alltag und Formen',
                games: [
                    { to: '/quiz/geld', icon: '💶', title: 'Geld zählen', example: '1 € und 50 ct', levelId: 'quiz_geld' },
                    { to: '/quiz/kalender', icon: '📅', title: 'Kalender', example: 'Tage und Monate', levelId: 'quiz_kalender' },
                    { to: '/quiz/masse', icon: '📏', title: 'Messen und wiegen', example: '1 m = 100 cm', levelId: 'quiz_masse' },
                    { to: '/quiz/formen', icon: '🔺', title: 'Formen', example: 'Kreis, Würfel …', levelId: 'quiz_formen' },
                ],
            },
            {
                label: 'Zahlen entdecken',
                games: [
                    { to: '/quiz/blitzblick', icon: '👀', title: 'Blitzblick', example: 'Wie viele Punkte?', levelId: 'quiz_blitzblick' },
                    { to: '/quiz/nachbarzahlen', icon: '🏘️', title: 'Nachbarzahlen', example: '6, ?, 8', levelId: 'quiz_nachbarzahlen' },
                    { to: '/quiz/zahlenstrahl', icon: '📍', title: 'Zahlenstrahl', example: 'Wo steht der Pfeil?', levelId: 'quiz_zahlenstrahl' },
                    { to: '/quiz/stellenwert', icon: '🧱', title: 'Zehner und Einer', example: '3 Z und 4 E', levelId: 'quiz_stellenwert' },
                    { to: '/quiz/zahlwoerter', icon: '🗣️', title: 'Zahlwörter', example: 'einundzwanzig', levelId: 'quiz_zahlwoerter' },
                    { to: '/quiz/zahlen-ordnen', icon: '🪜', title: 'Zahlen ordnen', example: 'Klein bis groß', levelId: 'quiz_zahlen-ordnen' },
                    { to: '/quiz/gerade', icon: '⚖️', title: 'Gerade, ungerade', example: '2, 4, 6 …', levelId: 'quiz_gerade' },
                ],
            },
            {
                label: 'Zahlen & Logik',
                games: [
                    { to: '/comparison', icon: '🐊', title: 'Größer oder kleiner', example: '12 < 13', levelId: 'comparison' },
                    { to: '/sequence', icon: '🐍', title: 'Zahlen-Schlange', example: '2, 4, 6, ?', levelId: 'sequence' },
                    { to: '/bridge', icon: '🌉', title: 'Rechen-Brücke', example: 'Schritt für Schritt', levelId: 'bridge' },
                    { to: '/sequence-memory', icon: '🧠', title: 'Merk-Meister', example: 'Reihenfolge merken' },
                    { to: '/quiz/muster', icon: '🔴', title: 'Muster', example: 'Was kommt dann?', levelId: 'quiz_muster' },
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
                    { to: '/quiz/mehrzahl', icon: '🐥', title: 'Eins und viele', example: 'die Maus, viele …', levelId: 'quiz_mehrzahl' },
                    { to: '/quiz/verben', icon: '🏃', title: 'Verben beugen', example: 'ich gehe, du …', levelId: 'quiz_verben' },
                    { to: '/quiz/vergangenheit', icon: '🦕', title: 'Früher und heute', example: 'ich gehe, ich ging', levelId: 'quiz_vergangenheit' },
                    { to: '/quiz/steigern', icon: '📈', title: 'Steigern', example: 'groß, größer …', levelId: 'quiz_steigern' },
                ],
            },
            {
                label: 'Schreiben',
                games: [
                    { to: '/quiz/satzbau', icon: '🧩', title: 'Sätze bauen', example: 'Wörter ordnen', levelId: 'quiz_satzbau' },
                    { to: '/quiz/satzzeichen', icon: '❗', title: 'Satzzeichen', example: 'Punkt oder Frage?', levelId: 'quiz_satzzeichen' },
                    { to: '/quiz/gross-klein', icon: '🔠', title: 'Groß oder klein', example: 'Hund oder hund?', levelId: 'quiz_gross-klein' },
                    { to: '/quiz/rechtschreiben', icon: '✅', title: 'Richtig schreiben', example: 'Biene oder Bine?', levelId: 'quiz_rechtschreiben' },
                    { to: '/quiz/fehlende-laute', icon: '🐝', title: 'Fehlende Laute', example: 'B__ne', levelId: 'quiz_fehlende-laute' },
                    { to: '/quiz/anlaute', icon: '🅰️', title: 'Anfangslaute', example: '_ffe', levelId: 'quiz_anlaute' },
                    { to: '/quiz/abc', icon: '🔡', title: 'ABC-Ordnung', example: 'A, B, C …', levelId: 'quiz_abc' },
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
                    { to: '/syllables-train', icon: '🚂', title: 'Silben-Zug', example: 'Ap-fel', levelId: 'syllable' },
                    { to: '/quiz/wort-baumeister', icon: '🏗️', title: 'Wort-Baumeister', example: 'Schnee + Mann', levelId: 'quiz_wort-baumeister' },
                    { to: '/quiz/passt-nicht', icon: '🕵️', title: 'Was passt nicht?', example: 'Hund, Katze, Auto', levelId: 'quiz_passt-nicht' },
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
                    { to: '/words', icon: '🍎', title: 'Wörter', example: 'Ball, Maus, rot' },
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
                    { to: '/texte', icon: '📚', title: 'Geschichten mit Fragen', example: '30 Texte' },
                    { to: '/winter', icon: '❄️', title: 'Foxis Winter', example: 'Spaß im Schnee' },
                ],
            },
            {
                label: 'Leserätsel',
                games: [
                    { to: '/quiz/raetsel', icon: '🕯️', title: 'Wer bin ich?', example: 'Rätsel lösen', levelId: 'quiz_raetsel' },
                    { to: '/quiz/stimmt-das', icon: '🤔', title: 'Stimmt das?', example: 'Ja oder nein', levelId: 'quiz_stimmt-das' },
                    { to: '/quiz/geschichten', icon: '🎬', title: 'Geschichten-Puzzle', example: 'Was kommt zuerst?', levelId: 'quiz_geschichten' },
                ],
            },
        ],
    },
    {
        id: 'wissen',
        title: 'Wissen',
        groups: [
            {
                label: 'Die Welt',
                games: [
                    { to: '/quiz/mix', icon: '🎲', title: 'Bunter Mix', example: 'Von allem etwas', levelId: 'quiz_mix' },
                    { to: '/quiz/tiere', icon: '🐘', title: 'Tiere', example: 'Wer frisst was?', levelId: 'quiz_tiere' },
                    { to: '/quiz/natur', icon: '🌱', title: 'Natur', example: 'Pflanzen und Wetter', levelId: 'quiz_natur' },
                    { to: '/quiz/koerper', icon: '❤️', title: 'Mein Körper', example: 'Herz, Zähne …', levelId: 'quiz_koerper' },
                    { to: '/quiz/verkehr', icon: '🚦', title: 'Verkehr', example: 'Sicher unterwegs', levelId: 'quiz_verkehr' },
                    { to: '/quiz/weltall', icon: '🪐', title: 'Weltall', example: 'Sterne und Planeten', levelId: 'quiz_weltall' },
                    { to: '/quiz/deutschland', icon: '🏰', title: 'Deutschland', example: 'Städte und Feste', levelId: 'quiz_deutschland' },
                    { to: '/quiz/laender', icon: '🌍', title: 'Länder der Welt', example: 'Wo steht was?', levelId: 'quiz_laender' },
                    { to: '/quiz/frueher', icon: '🦖', title: 'Dinos und Ritter', example: 'Vor langer Zeit', levelId: 'quiz_frueher' },
                    { to: '/quiz/maerchen', icon: '👑', title: 'Märchen', example: 'Es war einmal …', levelId: 'quiz_maerchen' },
                    { to: '/quiz/essen', icon: '🍎', title: 'Essen und Trinken', example: 'Woraus wird Brot?', levelId: 'quiz_essen' },
                    { to: '/quiz/berufe', icon: '🚒', title: 'Berufe', example: 'Wer macht was?', levelId: 'quiz_berufe' },
                    { to: '/quiz/sport', icon: '⚽', title: 'Sport und Spiel', example: 'Tore und Regeln', levelId: 'quiz_sport' },
                ],
            },
            {
                label: 'Englisch',
                games: [
                    { to: '/quiz/englisch', icon: '🐶', title: 'Englische Wörter', example: 'dog = Hund', levelId: 'quiz_englisch' },
                    { to: '/quiz/englisch-reden', icon: '💬', title: 'Englisch reden', example: 'How are you?', levelId: 'quiz_englisch-reden' },
                ],
            },
            {
                label: 'Knobeln',
                games: [
                    { to: '/quiz/logik', icon: '🧠', title: 'Logik', example: 'Wer ist am größten?', levelId: 'quiz_logik' },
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

/** Played with the hands: pictures, letters, pairs, putting in order, a clock to set, answers that sound alike, invented words and English */
const SILENT = new Set([
    '/clock', '/clock-words', '/clock-dual', '/comparison', '/sequence', '/bridge', '/sequence-memory', '/artikel', '/wortarten', '/matching/antonyms', '/matching/synonyms',
    '/rhyme', '/gap', '/unscramble', '/image-match', '/syllables-train', '/syllables',
    ...['zahlen-ordnen', 'muster', 'mehrzahl', 'verben', 'vergangenheit', 'steigern', 'satzbau', 'gross-klein', 'rechtschreiben', 'fehlende-laute', 'anlaute', 'abc', 'geschichten', 'englisch', 'englisch-reden'].map(id => `/quiz/${id}`),
]);
/** Can the answers of this game be spoken? */
export const canSpeak = (path: string) => !SILENT.has(path);

export const getGameLevel = (progress: Progress, game: Game): number | undefined =>
    game.levelId ? Math.min(3, Number(progress[`${game.levelId}Level`]) || 1) : undefined;

const LAST_GAME_KEY = 'mathkids_last_game';
export const rememberGame = (path: string) => {
    if (findGame(path)) localStorage.setItem(LAST_GAME_KEY, path);
};
/** Pages that moved. Bookmarks and the last game of a child may still know the old address. */
export const MOVED: Record<string, string> = { '/elsa-anna': '/winter' };
export const getLastGame = () => {
    const path = localStorage.getItem(LAST_GAME_KEY) ?? '';
    return findGame(MOVED[path] ?? path);
};
