import type { MultiplicationExercise } from './types';
import { buildOptions } from '../options';

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateLevel1Exercise(index: number): MultiplicationExercise {
  // Level 1: Multiplication with 1-5, format "a × b = ?" with 4 choices
  const a = getRandomInt(1, 5);
  const b = getRandomInt(1, 5);
  const product = a * b;

  const wrong1 = Math.max(1, product + getRandomInt(1, 3));
  const wrong2 = Math.max(1, product - getRandomInt(1, 3) || product + 4);
  const wrong3 = Math.max(1, product + getRandomInt(4, 6));

  const options = buildOptions(product, [wrong1, wrong2, wrong3]);
  const correctIndex = options.indexOf(String(product));

  return {
    id: `l1-${index}-${Date.now()}`,
    type: 'multiple-choice',
    difficulty: 'easy',
    question: {
      de: `${a} × ${b} = ?`,
      ru: `${a} × ${b} = ?`
    },
    options,
    correctIndex,
    hint: {
      de: a === 1 ? `Einmal ${b}. Wie viel ist das?` : `Rechne: ${Array(a).fill(b).join(' + ')}`,
      ru: a === 1 ? `Один раз ${b}. Сколько это?` : `Посчитай: ${Array(a).fill(b).join(' + ')}`
    }
  };
}

export function generateLevel1Exercises(count: number = 10): MultiplicationExercise[] {
  const exercises: MultiplicationExercise[] = [];
  for (let i = 0; i < count; i++) {
    exercises.push(generateLevel1Exercise(i));
  }
  return exercises;
}
