/** Everything a quiz question can show above the answers. Drawn by QuizVisual. */
export type Visual =
    | { kind: 'coins'; coins: string[] }
    | { kind: 'dots'; count: number; field: 10 | 20 | 100; /** The full places, if they are not simply the first ones */ at?: number[]; /** Empty rows are drawn too */ whole?: boolean }
    | { kind: 'shape'; name: string }
    | { kind: 'shapes'; names: string[] }
    | { kind: 'line'; min: number; max: number; tick: number; label: number; at: number }
    | { kind: 'place'; h: number; z: number; e: number };

/** A sentence with blanks like {a} */
export interface Phrase { of: string; with?: Record<string, string> }
/** `say` turns what stands in a blank into another language */
export const fill = ({ of, with: values }: Phrase, say = (value: string) => value) => of.replace(/\{(\w)\}/g, (_, blank: string) => say(values?.[blank] ?? ''));

export interface Question {
    /** Same key = same task; keeps one round free of repeats */
    key: string;
    /** The instruction, e.g. "Welche Zahl fehlt?" */
    q: string;
    /** The task itself, shown large on the notebook sheet */
    big?: string;
    /** Longer text on the sheet, set in the reading font */
    text?: string;
    emoji?: string;
    visual?: Visual;
    /** Choose one … */
    options?: string[];
    answer?: string;
    /** … or tap these in the right order */
    order?: string[];
    hint?: string;
    /** Shown after the right answer; the child continues with "Weiter" */
    explain?: string;
    /** Read aloud button */
    say?: string;
    lang?: 'de-DE' | 'en-GB';
    /** Tasks with the same name ask for the same thing and never come in one round */
    twin?: string;
    /** What all this means in the help language of the family. Opens with a key. */
    help?: {
        q?: string;
        big?: string;
        text?: string;
        /** Tasks that are made up new: the question and the text in sentences that are known, see src/i18n/texts/quiz.json */
        ask?: Phrase;
        sentences?: Phrase[];
        /** Texts that the child reads first */
        reading?: string[];
        /** German answer → meaning */
        options?: Record<string, string>;
        explain?: string;
    };
}

/** What the child has done before, see memory.ts */
export interface Memory {
    /** Undefined: never. Otherwise the higher the later. */
    when: (key: string) => number | undefined;
    add: (key: string) => void;
}

/** Makes one question for a level from 1 to 3 */
export type Generator = (level: number) => Question;


export const rnd = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
export const shuffle = <T,>(list: readonly T[]): T[] => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
export const sample = <T,>(list: readonly T[], n: number): T[] => shuffle(list).slice(0, n);
/** A new order that is never the right one */
export const mixed = <T,>(list: readonly T[]): T[] => {
    for (let tries = 0; tries < 30; tries++) {
        const next = shuffle(list);
        if (next.some((item, i) => item !== list[i])) return next;
    }
    return [...list];
};
export const lines = (text: string) => text.split('\n').map(l => l.trim()).filter(Boolean);

/**
 * Different numbers to choose from, four by default: the answer, typical mistakes, then close neighbours.
 * How many of them are smaller is drawn first, else the answer would nearly always be a number in the middle.
 */
export const numOptions = (answer: number, mistakes: number[] = [], step = 1, min = 0, count = 4): string[] => {
    const set = new Set([answer]);
    let smaller = rnd(0, count - 1), larger = count - 1 - smaller;
    const add = (n: number) => {
        if (n < min || !Number.isInteger(n) || set.has(n) || !(n < answer ? smaller : larger)) return;
        set.add(n);
        if (n < answer) smaller--;
        else larger--;
    };
    mistakes.forEach(add);
    for (let n = answer - step; smaller && n >= min; n -= step) add(n);
    // Below the smallest number there was no room for them
    larger += smaller;
    for (let n = answer + step; larger; n += step) add(n);
    return shuffle([...set]).map(String);
};

/** The answer plus up to n different wrong ones */
export const withWrong = (answer: string, wrong: readonly string[], n = 3): string[] =>
    shuffle([answer, ...sample([...new Set(wrong)].filter(w => w && w !== answer), n)]);

interface Task { key: string; twin?: string }
/** So many different tasks: first the ones that are new for the child, then those from longest ago. Twins only if there is nothing else. */
const choose = <T extends Task>(tasks: T[], count: number, memory: Memory): T[] => {
    const age = (task: Task) => memory.when(task.key) ?? -1;
    const sorted = shuffle(tasks).sort((a, b) => age(a) - age(b)), twins = new Set<string>(), chosen: T[] = [], rest: T[] = [];
    // Something known that is different is better than the same thing twice in one round
    for (const task of sorted) {
        const twin = task.twin ?? task.key;
        if (chosen.length === count || twins.has(twin)) rest.push(task);
        else { twins.add(twin); chosen.push(task); }
    }
    return shuffle([...chosen, ...rest.slice(0, count - chosen.length)]);
};
/** One round of tasks that are made up by chance. No task comes twice. */
export const roundOf = <T extends Task>(make: () => T, count: number, memory: Memory): T[] => {
    const found = new Map<string, T>(), fresh = new Set<string>();
    for (let tries = 0; fresh.size < count && tries < 600; tries++) {
        const task = make();
        if (found.has(task.key)) continue;
        found.set(task.key, task);
        if (memory.when(task.key) === undefined) fresh.add(task.twin ?? task.key);
    }
    return choose([...found.values()], count, memory);
};
/** One round from a list. No entry comes twice. */
export const roundFrom = <T,>(list: readonly T[], keyOf: (item: T) => string, count: number, memory: Memory): T[] =>
    choose([...new Map(list.map(item => [keyOf(item), { key: keyOf(item), item }])).values()], count, memory).map(task => task.item);
export const buildRound = (make: Generator, level: number, count: number, memory: Memory): Question[] => roundOf(() => make(level), count, memory);
