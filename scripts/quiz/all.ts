// Every task of every set in src/quiz/sets, for scripts that esbuild puts together with the loader "text" for .txt files. import.meta.glob works only with Vite.
import type { Question } from '../../src/quiz/core';
import { SETS, tasksOf, toSet, type SetId } from '../../src/quiz/sets';

declare const require: (file: string) => string;

export const setTasks = (Object.keys(SETS) as SetId[]).flatMap(id => {
    const set = toSet(id, require(`../../src/quiz/sets/${id}.txt`));
    return [1, 2, 3].flatMap(level => tasksOf(set, level).map((task): [SetId, Question] => [id, task]));
});
