import { pick, roundOf, shuffle, type Memory } from '../../../quiz/core';
import type { AnyExercise, Level } from '../types';
import { grade1 } from './grade1';
import { grade2to4 } from './grade2to4';
import { grade5to8 } from './grade5to8';
import { grade9to12 } from './grade9to12';
import { inLang, type Form } from './tools';

/** What every level can ask beside the tasks that are written down in it */
export const FORMS: Record<string, Form[]> = { ...grade1, ...grade2to4, ...grade5to8, ...grade9to12 };
/** Tasks in one round */
export const ROUND = 10;
const POINTS = { easy: 10, medium: 15, hard: 25, olympiad: 50 };

const words = (e: AnyExercise) => [inLang(e.question, 'de'), e.type === 'fill-blank' ? inLang(e.template, 'de') : e.type === 'true-false' ? inLang(e.statement, 'de') : ''];
/** The text of a task. The answers only belong to it if the question alone does not say what is asked for. */
export const keyOf = (e: AnyExercise) => {
    const more = e.type === 'match-pairs' ? e.pairs.map(p => inLang(p.left, 'de')) : e.type === 'drag-drop' ? e.correctOrder.map(o => inLang(o, 'de')) : e.type === 'multiple-choice' && e.byOptions ? e.options.map(o => inLang(o, 'de')) : [];
    return [...words(e), ...more.sort()].filter(w => w && w !== '___').join('|');
};
/** The bare sum: 3 + 4 = ?, 3 + 4 = ___ and "3 + 4 = 8, true?" are the same for a child */
const twinOf = (e: AnyExercise) => {
    if (e.twin) return e.twin;
    const text = words(e).filter(w => /\d/.test(w)).join(' ').replace('___', '?'), found = /^([^=a-zäöü]*[+\-×÷][^=a-zäöü]*)=\s*([\d,?]+)/i.exec(text);
    if (!found) return undefined;
    return (found[1].includes('?') ? found[0] : found[1]).replace(/\s/g, '');
};
const toTask = (exercise: AnyExercise, level: Level) => { const key = `${level.id}|${keyOf(exercise)}`; return { key, twin: twinOf(exercise), exercise: { ...exercise, id: key } }; };

/** Makes tasks for a level, one kind after the other. The written ones are one of these kinds. */
export const maker = (level: Level) => {
    const kinds: Form[] = FORMS[level.id] ?? [];
    let left: (Form | null)[] = [];
    return () => {
        if (left.length === 0) left = shuffle([null, ...kinds]);
        const make = left.pop();
        return toTask(make ? { ...make(), id: '', difficulty: level.difficulty, points: POINTS[level.difficulty], timeLimit: 0 } as AnyExercise : pick(level.exercises), level);
    };
};
/** Ten different tasks. Those the child has never done come first. */
export const newRound = (level: Level, memory: Memory): AnyExercise[] => roundOf(maker(level), ROUND, memory).map(task => task.exercise);
