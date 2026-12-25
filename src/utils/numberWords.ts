const ONES = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

/** 0 to 999 as one word: 235 → "zweihundertfünfunddreißig" */
export const inWords = (n: number): string => {
    if (n === 0) return 'null';
    if (n >= 100) return ONES[Math.floor(n / 100)] + 'hundert' + (n % 100 ? inWords(n % 100) : '');
    if (n === 1) return 'eins';
    if (n < 20) return ONES[n];
    return (n % 10 ? ONES[n % 10] + 'und' : '') + TENS[Math.floor(n / 10)];
};
