/** Everything a quiz question can show above the answers. Drawn by QuizVisual. */
export type Visual =
    | { kind: 'coins'; coins: string[] }
    | { kind: 'dots'; count: number; field: 10 | 20 | 100 }
    | { kind: 'shape'; name: string }
    | { kind: 'line'; min: number; max: number; tick: number; label: number; at: number }
    | { kind: 'place'; h: number; z: number; e: number };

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
export const lines = (text: string) => text.split('\n').map(l => l.trim()).filter(Boolean);

/** Four different numbers: the answer, typical mistakes, then close neighbours */
export const numOptions = (answer: number, mistakes: number[] = [], step = 1, min = 0): string[] => {
    const set = new Set([answer]);
    for (const m of mistakes) if (set.size < 4 && m >= min && Number.isInteger(m)) set.add(m);
    for (let d = step; set.size < 4; d += step) {
        for (const c of shuffle([answer + d, answer - d])) if (set.size < 4 && c >= min) set.add(c);
    }
    return shuffle([...set]).map(String);
};

/** The answer plus up to n different wrong ones */
export const withWrong = (answer: string, wrong: readonly string[], n = 3): string[] =>
    shuffle([answer, ...sample([...new Set(wrong)].filter(w => w && w !== answer), n)]);

/** Questions for one round, without repeats as long as the pool allows it. `seen` lives as long as the game is open. */
export const buildRound = (make: Generator, level: number, count: number, seen: Set<string>): Question[] => {
    const round: Question[] = [];
    const inRound = new Set<string>();
    for (let tries = 0; round.length < count && tries < 400; tries++) {
        const question = make(level);
        if (inRound.has(question.key) || (tries < 250 && seen.has(question.key))) continue;
        inRound.add(question.key);
        seen.add(question.key);
        round.push(question);
    }
    return round;
};
