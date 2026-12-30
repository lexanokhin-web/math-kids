import { numOptions, pick, rnd, sample } from '../../../quiz/core';
import type { DragDropExercise, FillBlankExercise, LocalizedString, MatchPairsExercise, MultipleChoiceExercise, TrueFalseExercise } from '../types';

type Plain<E> = Omit<E, 'id' | 'difficulty' | 'timeLimit' | 'points'>;
/** A task that was made up. The level adds what is the same for all of them. */
export type Made = Plain<MultipleChoiceExercise> | Plain<FillBlankExercise> | Plain<DragDropExercise> | Plain<MatchPairsExercise> | Plain<TrueFalseExercise>;
/** One kind of task with new numbers each time */
export type Form = () => Made;
type Text = LocalizedString;

/* ---------- Texts ---------- */
export const t = (de: string | number, ru: string | number) => ({ de: String(de), ru: String(ru) });
export const inLang = (text: Text, lang: 'de' | 'ru') => (typeof text === 'string' ? text : text[lang]);
/** 5 cm and 5 см */
export const unit = (n: number | string, de: string, ru: string) => t(`${n} ${de}`, `${n} ${ru}`);
/** One, two to four, five and more: 1 яблоко, 3 яблока, 5 яблок */
export type Forms3 = readonly [string, string, string];
export const ru3 = (n: number, [one, few, many]: Forms3) => {
    const tens = n % 100, ones = n % 10;
    return tens > 10 && tens < 15 ? many : ones === 1 ? one : ones > 1 && ones < 5 ? few : many;
};
export const ruN = (n: number, forms: Forms3) => `${n} ${ru3(n, forms)}`;
/** 12.345 and 12 345 */
export const deBig = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const ruBig = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
export const big = (n: number) => t(deBig(n), ruBig(n));
/** 0,5 */
export const dec = (n: number) => String(Math.round(n * 1000) / 1000).replace('.', ',');
/** A negative number behind a sign */
export const par = (n: number) => (n < 0 ? `(${n})` : String(n));
/** + 3 or - 3 */
export const plus = (n: number) => `${n < 0 ? '-' : '+'} ${Math.abs(n)}`;
/** x, -x or 3x */
export const times = (n: number, x = 'x') => (n === 1 ? x : n === -1 ? `-${x}` : `${n}${x}`);
const raised = '⁰¹²³⁴⁵⁶⁷⁸⁹', lowered = '₀₁₂₃₄₅₆₇₈₉';
export const sup = (n: number) => [...String(n)].map(d => raised[Number(d)]).join('');
export const sub = (n: number) => [...String(n)].map(d => lowered[Number(d)]).join('');

/* ---------- Numbers ---------- */
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** As short as possible: 6 of 8 → 3/4 */
export const fraction = (a: number, b: number) => { const g = gcd(a, b); return b / g === 1 ? String(a / g) : `${a / g}/${b / g}`; };
export const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
export const choose = (n: number, k: number) => factorial(n) / factorial(k) / factorial(n - k);
export const coin = () => Math.random() < 0.5;
/** So many different numbers */
export const several = (count: number, make: () => number): number[] => {
    const found = new Set<number>();
    for (let tries = 0; found.size < count && tries < 500; tries++) found.add(make());
    return [...found];
};
/** Not zero */
export const nonZero = (min: number, max: number) => { for (;;) { const n = rnd(min, max); if (n) return n; } };
/** Whole sides of right-angled triangles */
export const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [21, 28, 35], [12, 35, 37], [15, 36, 39], [24, 32, 40], [9, 40, 41], [27, 36, 45], [30, 40, 50], [14, 48, 50]] as const;
export const triple = () => { const [a, b, c] = pick(TRIPLES); return coin() ? [a, b, c] : [b, a, c]; };

/* ---------- Tasks ---------- */
interface More {
    hint?: Text;
    /** The question reads the same in many tasks, only the answers make the difference */
    byOptions?: boolean;
    /** Tasks with the same name never come in one round */
    twin?: string;
}
/** Choose one: the right answer and up to three wrong ones */
export const choice = (question: Text, answer: Text, wrong: readonly Text[], more: More = {}): Made => {
    const used = new Set([`de${inLang(answer, 'de')}`, `ru${inLang(answer, 'ru')}`]), others: Text[] = [];
    for (const w of sample(wrong, wrong.length)) {
        const names = [`de${inLang(w, 'de')}`, `ru${inLang(w, 'ru')}`];
        if (others.length === 3 || names.some(n => used.has(n))) continue;
        names.forEach(n => used.add(n));
        others.push(w);
    }
    return { type: 'multiple-choice', question, options: [answer, ...others], correctIndex: 0, ...more };
};
interface Numbers extends More { mistakes?: number[]; step?: number; min?: number; as?: (n: number) => Text }
/** Choose a number: typical mistakes and close neighbours are the wrong ones */
export const number = (question: Text, answer: number, { mistakes, step = 1, min = 0, as = String, ...more }: Numbers = {}): Made => {
    const options = numOptions(answer, mistakes, step, min).map(Number);
    return { type: 'multiple-choice', question, options: options.map(as), correctIndex: options.indexOf(answer), ...more };
};
export const SOLVE = t('Löse die Aufgabe', 'Реши пример');
export const GAP = t('Welche Zahl fehlt?', 'Какого числа не хватает?');
export const TRUE = t('Wahr?', 'Правда?');
/** Type the answer into the gap */
export const fill = (question: Text, answer: Text | number, template: Text = '___', more: More = {}): Made =>
    ({ type: 'fill-blank', question, template, correctAnswer: typeof answer === 'number' ? String(answer) : answer, ...more });
export const isTrue = (statement: Text, right: boolean, more: More = {}): Made => ({ type: 'true-false', question: TRUE, statement, isTrue: right, ...more });
export const inOrder = (question: Text, order: Text[], more: More = {}): Made => ({ type: 'drag-drop', question, items: order, correctOrder: order, ...more });
export const match = (question: Text, pairs: readonly (readonly [Text, Text])[], more: More = {}): Made => ({ type: 'match-pairs', question, pairs: pairs.map(([left, right]) => ({ left, right })), ...more });

/* ---------- Sums in different dresses ---------- */
export const sum = (expr: string, value: number, more?: Numbers) => number(`${expr} = ?`, value, more);
export const sumFill = (expr: string, value: number | string, more?: More) => fill(SOLVE, typeof value === 'number' ? value : String(value), `${expr} = ___`, more);
/** An equation with a "?" in it */
export const gap = (equation: string, value: number, more?: Numbers) => number(t(`${equation}. Welche Zahl fehlt?`, `${equation}. Какого числа не хватает?`), value, more);
export const gapFill = (equation: string, value: number, more?: More) => fill(GAP, value, equation.replace('?', '___'), more);
/** Right in half of the cases, else close to it */
export const sumTrue = (expr: string, value: number, off: readonly number[] = [-2, -1, 1, 2], min = 0) => {
    const right = coin(), wrong = pick(off.filter(o => value + o >= min));
    return isTrue(`${expr} = ${right ? value : value + wrong}`, right, right ? {} : { hint: `${expr} = ${value}` });
};
/** Three sums with different results */
export const sumPairs = (make: () => readonly [string, number]): Made => {
    const found = new Map<number, string>();
    for (let tries = 0; found.size < 3 && tries < 200; tries++) { const [expr, value] = make(); if (!found.has(value)) found.set(value, expr); }
    return match(t('Verbinde Aufgabe und Ergebnis', 'Соедини пример с ответом'), [...found].map(([value, expr]) => [expr, String(value)]));
};
export const sortUp = (list: number[], as: (n: number) => Text = String) => inOrder(t('Sortiere von klein nach groß', 'Расположи числа от меньшего к большему'), [...list].sort((a, b) => a - b).map(as));

/* ---------- People and things ---------- */
/** Name in German, then in Russian: who, of whom, to whom */
export interface Person { de: string; ru: string; of: string; to: string; she: boolean }
const person = (she: boolean) => (line: string): Person => { const [de, ru, of, to] = line.split(' '); return { de, ru, of, to, she }; };
export const PEOPLE: readonly Person[] = [
    ...['Anna Аня Ани Ане', 'Katja Катя Кати Кате', 'Lena Лена Лены Лене', 'Mila Мила Милы Миле', 'Mascha Маша Маши Маше', 'Nina Нина Нины Нине', 'Olja Оля Оли Оле'].map(person(true)),
    ...['Peter Петя Пети Пете', 'Tim Тим Тима Тиму', 'Max Макс Макса Максу', 'Leo Лео Лео Лео', 'Anton Антон Антона Антону', 'Kolja Коля Коли Коле', 'Paul Пауль Пауля Паулю'].map(person(false)),
];
export interface Thing { icon: string; de: string; ru: Forms3 }
const thing = (line: string): Thing => { const [icon, de, one, few, many] = line.split(' '); return { icon, de, ru: [one, few, many] }; };
/** What a child can have, buy or give away */
export const THINGS: readonly Thing[] = [
    '🍎 Äpfel яблоко яблока яблок', '🍐 Birnen груша груши груш', '🍬 Bonbons конфета конфеты конфет', '✏️ Stifte карандаш карандаша карандашей', '📕 Bücher книга книги книг',
    '🚗 Autos машинка машинки машинок', '🎈 Luftballons шарик шарика шариков', '🐚 Muscheln ракушка ракушки ракушек', '🌸 Blumen цветок цветка цветков', '🪙 Münzen монета монеты монет', '🍋 Zitronen лимон лимона лимонов', '🥕 Möhren морковка морковки морковок',
].map(thing);
/** What can be counted in a picture */
export const PICTURES: readonly Thing[] = [
    ...THINGS.filter(x => !'🐚🪙✏️🍬'.includes(x.icon)),
    ...['⭐ Sterne звезда звезды звёзд', '⚽ Bälle мяч мяча мячей', '🐱 Katzen кошка кошки кошек', '🐶 Hunde собака собаки собак', '🦋 Schmetterlinge бабочка бабочки бабочек', '🐟 Fische рыбка рыбки рыбок', '🍓 Erdbeeren ягода ягоды ягод',
        '🐸 Frösche лягушка лягушки лягушек', '🍄 Pilze гриб гриба грибов', '🐝 Bienen пчела пчелы пчёл', '🍌 Bananen банан банана бананов', '🐢 Schildkröten черепаха черепахи черепах', '🐰 Hasen зайчик зайчика зайчиков', '🌳 Bäume дерево дерева деревьев', '🐞 Marienkäfer жучок жучка жучков', '🔑 Schlüssel ключ ключа ключей'].map(thing),
];
