import type { MultiplicationExerciseL2 } from './types';
import { buildOptions, missingFactor } from '../options';

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateLevel2Exercise(index: number): MultiplicationExerciseL2 {
  // Level 2: Full multiplication table 1-10, format "a × b = ?" with 4 choices
  const a = getRandomInt(2, 10);
  const b = getRandomInt(2, 10);
  const twin = `${Math.min(a, b)}×${Math.max(a, b)}`;
  if (Math.random() < 0.25) return missingFactor(`l2-${index}`, 'medium', a, b, twin);
  const product = a * b;

  const wrong1 = Math.max(1, product + (Math.random() > 0.5 ? a : -a) || product + 2);
  const wrong2 = Math.max(1, product + (Math.random() > 0.5 ? b : -b) || product - 3);
  const wrong3 = Math.max(1, product + getRandomInt(-6, 6));

  const options = buildOptions(product, [wrong1, wrong2, wrong3]);
  const correctIndex = options.indexOf(String(product));

  return {
    id: `l2-${index}-${Date.now()}`,
    type: 'multiple-choice',
    difficulty: a >= 7 || b >= 7 ? 'hard' : 'medium',
    question: {
      de: `${a} × ${b} = ?`,
      ru: `${a} × ${b} = ?`
    },
    options,
    correctIndex,
    twin,
    hint: {
      de: `Denk an ${a} × ${b - 1} = ${a * (b - 1)}. Jetzt noch ${a} dazu.`,
      ru: `Вспомни: ${a} × ${b - 1} = ${a * (b - 1)}. Теперь прибавь ещё ${a}.`
    }
  };
}

export function generateLevel2Exercises(count: number = 10): MultiplicationExerciseL2[] {
  const exercises: MultiplicationExerciseL2[] = [];
  for (let i = 0; i < count; i++) {
    exercises.push(generateLevel2Exercise(i));
  }
  return exercises;
}
