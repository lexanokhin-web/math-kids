import { thinking } from './logik';
import { buildRound, lines, shuffle, withWrong, type Generator, type Memory, type Question } from './core';

/**
 * The questions are in sets/<id>.txt, one on each line, with "# 1", "# 2" and "# 3" above the levels. The files in sets/<language>
 * say the same on the same lines in the help languages. How a line is written: see the functions here. Afterwards run scripts/quiz/check.mjs.
 */
interface Line {
    de: string[];
    help?: string[];
    /** In a mix: the set it comes from */
    from?: string;
}
type Make = (line: Line, all: Line[]) => Question[];

const list = (text: string) => text.split(';');
const meanings = (german: string[], help: string[]) => Object.fromEntries(german.map((text, i) => [text, help[i]]));

/** "Frage?|richtig|falsch;falsch;falsch|Erklärung" */
const fact: Make = ({ de: [q, answer, wrong, explain], help, from }) => {
    const options = [answer, ...list(wrong)];
    return [{ key: q, twin: from, q, answer, options: shuffle(options), explain, help: help && { q: help[0], options: meanings(options, [help[1], ...list(help[2])]), explain: help[3] } }];
};
/** "Text in the first person|der Hase|der Fisch;die Kuh|🐰" */
const riddle: Make = ({ de: [text, answer, wrong, emoji], help }) => {
    const options = [answer, ...list(wrong)];
    return [{ key: text, q: 'Wer oder was bin ich?', text, answer, options: shuffle(options), explain: `Ich bin ${answer} ${emoji}`, say: text, help: help && { reading: [help[0]], options: meanings(options, [help[1], ...list(help[2])]), explain: help[1] } }];
};
/** "+true" or "-false" */
const claim: Make = ({ de: [line], help }) => {
    const text = line.slice(1);
    return [{ key: text, q: 'Stimmt das?', text, answer: line[0] === '+' ? 'Ja' : 'Nein', options: ['Ja', 'Nein'], hint: 'Lies den Satz noch einmal ganz genau.', help: help && { reading: [help[0].slice(1)] } }];
};
/** "first|then|at last" */
const puzzle: Make = ({ de: order, help }) => [{ key: order[0], q: 'Was passiert zuerst? Tippe der Reihe nach!', order, hint: 'Überlege: Was muss vorher passiert sein?', help: help && { reading: help } }];
/** "Vogel : Nest|Hund : ?|Hundehütte|Wasser;Baum;Blume" */
const pair: Make = ({ de: [first, second, answer, wrong], help }) => {
    const options = [answer, ...list(wrong)];
    return [{ key: `${first} ${second}`, q: 'Was passt genauso zusammen?', text: `${first}\n${second}`, answer, options: shuffle(options), hint: 'Überlege zuerst, wie die beiden oberen Wörter zusammengehören.', help: help && { text: `${help[0]}\n${help[1]}`, options: meanings(options, [help[2], ...list(help[3])]) } }];
};
/** "dog|Hund|🐶", asked in both directions. The help has only what the German word means. */
const word: Make = ({ de: [en, de, emoji], help }, all) => [
    { key: `>${en}`, twin: en, q: 'Was heißt das auf Deutsch?', big: en, answer: de, options: withWrong(de, all.map(w => w.de[1])), explain: `${en} = ${de} ${emoji}`, say: en, lang: 'en-GB', help: help && { options: Object.fromEntries(all.map(w => [w.de[1], w.help?.[0] ?? ''])), explain: help[0] } },
    { key: `<${en}`, twin: en, q: 'Wie heißt das auf Englisch?', big: de, emoji, answer: en, options: withWrong(en, all.map(w => w.de[0])), explain: `${de} = ${en}`, help: help && { big: help[0] } },
];

interface Kind {
    make: Make;
    /** Tasks that are made up new every time, and how many of them come in a round */
    extra?: [Generator, number];
    /** Games with the same name remember together what the child has done */
    memory?: string;
}
const world: Kind = { make: fact, memory: 'welt' };
export const SETS = {
    raetsel: { make: riddle }, 'stimmt-das': { make: claim }, geschichten: { make: puzzle },
    tiere: world, natur: world, koerper: world, verkehr: world, weltall: world, deutschland: world, laender: world, frueher: world, maerchen: world, essen: world, berufe: world, sport: world,
    englisch: { make: word }, 'englisch-reden': { make: fact }, logik: { make: pair, extra: [thinking, 5] },
} satisfies Record<string, Kind>;
export type SetId = keyof typeof SETS;
/** Questions from all topics about the world, each from another one */
export const MIX = 'mix';
export const WORLD = (Object.keys(SETS) as SetId[]).filter(id => SETS[id] === world);
export type GameId = SetId | typeof MIX;
export const isSet = (id: string): id is GameId => id === MIX || id in SETS;
const kindOf = (id: GameId): Kind => (id === MIX ? world : SETS[id]);
export const memoryName = (id: string) => (isSet(id) && kindOf(id).memory) || id;

export interface QuizSet { id: GameId; levels: Line[][] }
const levelsOf = (text: string) => text.split(/^# [123]\s*$/m).slice(1).map(lines);

/** `lang`: whoever is helped in English would see the answers of the English questions there */
export const toSet = (id: SetId, german: string, help?: string, lang?: string): QuizSet => {
    const own = levelsOf(german), other = help ? levelsOf(help) : [];
    return {
        id,
        levels: own.map((level, l) => level.map((line, i): Line => {
            // New questions stand at the end of a level. A language that does not have them yet keeps its help for the ones before.
            const fields = other[l]?.[i]?.split('|');
            if (fields && id === 'englisch-reden' && lang === 'en') { fields[1] = ''; fields[2] = ';;'; }
            return { de: line.split('|'), help: fields };
        })),
    };
};
export const toMix = (sets: QuizSet[]): QuizSet => ({ id: MIX, levels: [0, 1, 2].map(l => sets.flatMap(s => s.levels[l].map(line => ({ ...line, from: s.id })))) });
/** A question of the text library, written like one about the world but without an explanation */
export const toQuestion = (line: string, help?: string) => fact({ de: line.split('|'), help: help?.split('|') }, [])[0];

/** All tasks of a level, each time with the answers in another order */
export const tasksOf = ({ id, levels }: QuizSet, level: number): Question[] => {
    const all = levels[level - 1] ?? [];
    return all.flatMap(line => kindOf(id).make(line, all));
};

/** So many tasks of a level have to be done before the next one comes by itself */
const ENOUGH = 30;
export interface Stock { fresh: number; done: number }
export const stockOf = (set: QuizSet, level: number, memory: Memory): Stock => {
    const tasks = tasksOf(set, level), fresh = tasks.filter(q => memory.when(q.key) === undefined).length;
    return { fresh, done: tasks.length - fresh };
};
export const isReady = ({ fresh, done }: Stock) => done >= ENOUGH || !fresh;

/** So many of a round are easier: what was left over when the level went up comes here */
const EASIER = 2;
/** One round. A task that was seen before only comes back when no new one is left up to this level, and the one from longest ago comes first. */
export const setRound = (set: QuizSet, level: number, count: number, memory: Memory): Question[] => {
    const { extra } = kindOf(set.id), made = extra ? buildRound(extra[0], level, extra[1], memory) : [];
    const age = (q: Question) => memory.when(q.key);
    const split = (tasks: Question[]) => ({ fresh: shuffle(tasks.filter(q => age(q) === undefined)), old: tasks.filter(q => age(q) !== undefined).sort((a, b) => age(a)! - age(b)!) });
    const own = split(tasksOf(set, level)), below = [level - 1, level - 2].filter(l => l > 0).map(l => split(tasksOf(set, l)));
    const easier = { fresh: below.flatMap(b => b.fresh), old: below.flatMap(b => b.old) };
    const round: Question[] = [], wanted = count - made.length;
    const take = (tasks: Question[], most = wanted, apart = false) => {
        for (const q of tasks) {
            if (round.length >= Math.min(most, wanted)) return;
            if (!round.some(r => r.key === q.key || (apart && q.twin !== undefined && r.twin === q.twin))) round.push(q);
        }
    };
    take(easier.fresh, EASIER, true);
    take(own.fresh, wanted, true);
    take(own.fresh);
    take(easier.fresh);
    take(easier.old, round.length + EASIER);
    take(own.old);
    take(easier.old);
    return shuffle([...made, ...round]);
};
