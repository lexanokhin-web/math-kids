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
