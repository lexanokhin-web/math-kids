/**
 * Four different answers as text, in random order.
 * Missing ones are filled with the next free number above the result.
 */
export function buildOptions(product: number, wrong: number[]): string[] {
  const values = new Set([product, ...wrong]);
  for (let next = product + 1; values.size < 4; next++) values.add(next);

  const options = [...values].map(String);
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

/** "3 × ? = 12" or "? × 4 = 12" */
export function missingFactor<D extends string>(id: string, difficulty: D, a: number, b: number, twin: string) {
  const second = Math.random() < 0.5;
  const [known, answer] = second ? [a, b] : [b, a];
  const text = second ? `${a} × ? = ${a * b}` : `? × ${b} = ${a * b}`;
  const options = buildOptions(answer, [answer + 1, answer > 1 ? answer - 1 : answer + 3, answer + 2]);
  return {
    id: `${id}-${Date.now()}`,
    type: 'multiple-choice' as const,
    difficulty,
    question: { de: text, ru: text },
    options,
    correctIndex: options.indexOf(String(answer)),
    twin,
    hint: { de: `Zähle in ${known}er-Schritten bis ${a * b}.`, ru: `Считай по ${known} до ${a * b}.` }
  };
}
