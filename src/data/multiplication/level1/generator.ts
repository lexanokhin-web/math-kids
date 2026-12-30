import type { MultiplicationExercise } from './types';
import { buildOptions, missingFactor } from '../options';

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateLevel1Exercise(index: number): MultiplicationExercise {
  // Level 1: Multiplication with 1-5 and 10 with 4 choices. Sometimes one of the factors is missing.
  let a = getRandomInt(1, 5);
  let b = getRandomInt(1, 5);
  if (Math.random() < 0.15) { if (Math.random() < 0.5) a = 10; else b = 10; }
  const twin = `${Math.min(a, b)}×${Math.max(a, b)}`;
  if (Math.random() < 0.4) return missingFactor(`l1-${index}`, 'easy', a, b, twin);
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
    twin,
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
