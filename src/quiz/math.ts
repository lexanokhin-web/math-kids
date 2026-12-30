import { numOptions, pick, rnd, sample, shuffle, withWrong, type Generator, type Question } from './core';
import { inWords } from '../utils/numberWords';

const task = (q: string, big: string, answer: number, mistakes: number[] = [], extra: Partial<Question> = {}, step = 1): Question => ({
    key: big, q, big, answer: String(answer), options: numOptions(answer, mistakes, step), ...extra,
});

/* ---------- Rechnen ---------- */
export const division: Generator = level => {
    if (level === 3 && Math.random() < 0.5) {
        const b = rnd(2, 9), n = rnd(2, 9), r = rnd(1, b - 1), a = b * n + r;
        const show = (x: number, y: number) => `${x} Rest ${y}`;
        const wrong = [show(n, r === 1 ? r + 1 : r - 1), show(n + 1, r), show(n - 1, r), show(n + 1, r === 1 ? 2 : r - 1)];
        return { key: `${a}:${b}`, q: 'Wie oft passt es hinein? Was bleibt übrig?', big: `${a} : ${b} = ?`, answer: show(n, r), options: withWrong(show(n, r), wrong), hint: `${b} × ${n} = ${b * n}. Bis ${a} fehlt noch ein Rest.` };
    }
    const b = level === 1 ? pick([2, 3, 4, 5, 10]) : rnd(2, 10);
    const n = rnd(1, 10), chance = Math.random();
    if (chance < 0.25) return task('Welche Zahl fehlt?', `? × ${b} = ${b * n}`, n, [n + 1, n - 1, b], { twin: `${b * n}:${b}`, hint: `Zähle in ${b}er-Schritten bis ${b * n}.` });
    if (chance < 0.45) return task('Welche Zahl fehlt?', `${b * n} : ? = ${n}`, b, [b + 1, b - 1, n], { twin: `${b * n}:${b}`, hint: `Welche Zahl mal ${n} ergibt ${b * n}?` });
    return task('Teile gerecht auf!', `${b * n} : ${b} = ?`, n, [n + 1, n - 1, b], { twin: `${b * n}:${b}`, hint: `Welche Zahl mal ${b} ergibt ${b * n}?` });
};

export const doppelt: Generator = level => {
    const n = level === 3 ? (Math.random() < 0.6 ? rnd(5, 50) * 10 : rnd(51, 250)) : rnd(1, level === 1 ? 15 : 50), chance = Math.random();
    if (level === 1 && chance < 0.2) return task('Wie viel ist das Doppelte?', `${n} + ${n} = ?`, n * 2, [n * 2 + 2, n * 2 - 2, n + 2], { hint: `Doppelt von ${n} heißt: zweimal ${n}.` });
    if (level === 1 && chance < 0.4) {
        const more = Math.random() < 0.5;
        return task('Fast das Doppelte: Wie viel ist das?', more ? `${n} + ${n + 1} = ?` : `${n + 1} + ${n} = ?`, n * 2 + 1, [n * 2, n * 2 + 2, n + 2], { hint: `Rechne ${n} + ${n} und dann noch 1 dazu.` });
    }
    if (level < 3 && chance < 0.6) return Math.random() < 0.5
        ? task('Welche Zahl fehlt?', `Doppelt von ? = ${n * 2}`, n, [n + 1, n - 1, n * 2 + 2], { hint: `Teile ${n * 2} gerecht auf zwei Kinder auf.` })
        : task('Welche Zahl fehlt?', `Hälfte von ? = ${n}`, n * 2, [n * 2 + 2, n * 2 - 2, n + 2], { hint: `Rechne ${n} + ${n}.` });
    if (Math.random() < 0.5) return task('Wie viel ist das Doppelte?', `Doppelt von ${n}`, n * 2, [n * 2 + 2, n * 2 - 2, n + 2, n * 2 + 10], { hint: `Rechne ${n} + ${n}.` });
    return task('Wie viel ist die Hälfte?', `Hälfte von ${n * 2}`, n, [n + 1, n - 1, n + 10, n * 2 - 2], { hint: 'Teile gerecht auf zwei Kinder auf.' });
};

/* ---------- Kopfrechnen ---------- */
export const zehnerfreunde: Generator = level => {
    const goal = level === 1 ? 10 : level === 2 ? pick([20, 100, 100]) : 1000;
    const a = level === 1 ? rnd(0, 10) : goal === 20 ? rnd(1, 19) : goal === 100 ? (Math.random() < 0.5 ? rnd(1, 9) * 10 : rnd(11, 89)) : Math.random() < 0.4 ? rnd(1, 19) * 50 : rnd(1, 99) * 10;
    const x = goal - a;
    const step = goal === 1000 ? (a % 50 ? 10 : 50) : 1;
    const mistakes = goal === 100 ? [x + 10, x - 10, x + 1] : step === 10 ? [x + 100, x - 100, x + 10] : [];
    // There are only eleven pairs that make 10. So three numbers make 10 as well, or something is taken away.
    const chance = level === 1 ? Math.random() : 1;
    if (chance < 0.45) {
        const p = rnd(1, 8), r = rnd(1, 9 - p), left = goal - p - r;
        return task(`Zusammen sind es immer ${goal}!`, chance < 0.22 ? `${p} + ${r} + ? = ${goal}` : `${p} + ? + ${r} = ${goal}`, left, [p + r], { hint: `Wie viel fehlt von ${p + r} bis ${goal}?`, visual: { kind: 'dots', count: p + r, field: 10 } });
    }
    if (chance < 0.65) return chance < 0.55
        ? task('Welche Zahl fehlt?', `${goal} − ? = ${a}`, x, [a], { hint: `Wie viel fehlt von ${a} bis ${goal}?` })
        : task('Wie viele Punkte bleiben übrig?', `${goal} − ${a} = ?`, x, [a], { hint: `Wie viel fehlt von ${a} bis ${goal}?`, visual: { kind: 'dots', count: goal, field: 10 } });
    const big = Math.random() < 0.5 ? `${a} + ? = ${goal}` : `? + ${a} = ${goal}`;
    return task(`Zusammen sind es immer ${goal}!`, big, x, mistakes, { hint: `Wie viel fehlt von ${a} bis ${goal}?`, ...(level === 1 ? { visual: { kind: 'dots', count: a, field: 10 } } : {}) }, step);
};

export const fehlendeZahl: Generator = level => {
    if (level === 3 && Math.random() < 0.5) {
        const a = rnd(2, 10), b = rnd(2, 10);
        return pick([
            () => task('Welche Zahl fehlt?', `${a} × ? = ${a * b}`, b, [b + 1, b - 1], { hint: `Zähle in ${a}er-Schritten bis ${a * b}.` }),
            () => task('Welche Zahl fehlt?', `? : ${a} = ${b}`, a * b, [a * b + a, a * b - a, a + b], { hint: `Rechne umgekehrt: ${b} × ${a}.` }),
        ])();
    }
    const max = level === 1 ? 20 : level === 2 ? 100 : 1000;
    const sum = level === 3 ? rnd(10, 100) * 10 : rnd(4, max);
    const a = level === 3 ? rnd(1, sum / 10 - 1) * 10 : rnd(1, sum - 1);
    const b = sum - a;
    const step = level === 3 ? 10 : 1;
    return pick([
        () => task('Welche Zahl fehlt?', `${a} + ? = ${sum}`, b, level > 1 ? [b + 10, b - 10] : [], { hint: `Rechne umgekehrt: ${sum} − ${a}.` }, step),
        () => task('Welche Zahl fehlt?', `${sum} − ? = ${b}`, a, level > 1 ? [a + 10, a - 10] : [], { hint: `Rechne: ${sum} − ${b}.` }, step),
        () => task('Welche Zahl fehlt?', `? − ${a} = ${b}`, sum, level > 1 ? [sum + 10, sum - 10] : [], { hint: `Rechne umgekehrt: ${b} + ${a}.` }, step),
    ])();
};

export const rechenkette: Generator = level => {
    const max = level === 1 ? 20 : 100;
    let value = level === 1 ? rnd(2, 10) : rnd(10, 50);
    if (level === 3 && Math.random() < 0.6) {
        const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 20), plus = a * b <= c || Math.random() < 0.5;
        const x = plus ? a * b + c : a * b - c;
        return task('Rechne Schritt für Schritt!', `${a} × ${b} ${plus ? '+' : '−'} ${c} = ?`, x, [x + 10, x - 1, x + 1], { hint: `Zuerst ${a} × ${b} = ${a * b}.` });
    }
    let text = String(value);
    let first = 0;
    for (let i = 0; i < (level === 3 ? 3 : 2); i++) {
        const size = level === 1 ? rnd(1, 6) : rnd(2, 25);
        const plus = value - size < 1 || (value + size <= max && Math.random() < 0.5);
        value += plus ? size : -size;
        text += ` ${plus ? '+' : '−'} ${size}`;
        if (i === 0) first = value;
    }
    return task('Rechne Schritt für Schritt!', `${text} = ?`, value, [value + 2, value - 2], { hint: `Nach dem ersten Schritt hast du ${first}.` });
};

export const rechenzeichen: Generator = level => {
    const signs = level === 1 ? ['+', '−'] : level === 2 ? ['+', '−', '×'] : ['+', '−', '×', ':'];
    const calc: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, ':': (a, b) => a / b };
    for (;;) {
        const sign = pick(signs);
        const b = rnd(1, level === 1 ? 9 : 10);
        const a = sign === ':' ? b * rnd(1, 10) : sign === '×' ? rnd(2, 10) : rnd(b, level === 1 ? 12 : 30);
        const result = calc[sign](a, b);
        // Only tasks with exactly one possible sign
        if (signs.filter(s => calc[s](a, b) === result).length > 1) continue;
        return { key: `${a}?${b}=${result}`, q: 'Welches Zeichen passt?', big: `${a} ? ${b} = ${result}`, answer: sign, options: signs, hint: result > a ? 'Das Ergebnis ist größer als die erste Zahl.' : 'Das Ergebnis ist kleiner als die erste Zahl.' };
    }
};

/* ---------- Zahlen entdecken ---------- */
export const blitzblick: Generator = level => {
    const field = level === 1 ? 10 : level === 2 ? 20 : 100;
    const count = level === 1 ? rnd(1, 10) : level === 2 ? rnd(6, 20) : rnd(21, 99), chance = Math.random();
    if (count < field && chance < 0.3) return { key: `rest${field}-${count}`, q: `Wie viele Punkte fehlen bis ${field}?`, visual: { kind: 'dots', count, field, whole: true }, answer: String(field - count), options: numOptions(field - count, level === 3 ? [field - count + 10, field - count - 10, count] : [count]), hint: level === 3 ? 'Zähle erst bis zur nächsten vollen Reihe, dann die leeren Reihen.' : 'Zähle die leeren Kreise.' };
    // Not in a row: another picture every time
    if (level < 3 && count < field && chance < 0.8) {
        const at = sample(Array.from({ length: field }, (_, i) => i), count).sort((a, b) => a - b);
        return { key: `at${field}-${at.join()}`, twin: `at${count}`, q: 'Wie viele Punkte siehst du?', visual: { kind: 'dots', count, field, at }, answer: String(count), options: numOptions(count), hint: `Es sind ${field} Kreise. Zähle die vollen oder die leeren.` };
    }
    return { key: `dots${count}`, q: 'Wie viele Punkte siehst du?', visual: { kind: 'dots', count, field }, answer: String(count), options: numOptions(count, level === 3 ? [count + 10, count - 10] : []), hint: field === 100 ? 'Zähle zuerst die vollen Zehnerreihen.' : 'Eine halbe Reihe hat immer 5 Punkte.' };
};

export const nachbarzahlen: Generator = level => {
    const n = level === 1 ? rnd(1, 19) : level === 2 ? rnd(11, 99) : rnd(101, 998);
    if (level > 1 && Math.random() < 0.45) {
        const x = n % 10 === 0 ? n + 3 : n;
        const down = Math.floor(x / 10) * 10, up = down + 10;
        return Math.random() < 0.5
            ? task('Welcher Zehner kommt danach?', `${x} → ?`, up, [down, up + 10, x + 10], {}, 10)
            : task('Welcher Zehner kommt davor?', `? ← ${x}`, down, [up, down - 10, x - 10], {}, 10);
    }
    if (level === 1 && Math.random() < 0.5) return pick([
        () => task('Welche Zahl kommt danach?', `${n - 1}, ${n}, ?`, n + 1, [n - 1, n + 2, n + 10]),
        () => task('Welche Zahl kommt davor?', `?, ${n}, ${n + 1}`, n - 1, [n + 1, n - 2, n + 2]),
        () => task('Wir zählen rückwärts. Welche Zahl fehlt?', `${n + 2}, ${n + 1}, ?`, n, [n + 3, n - 1, n + 1]),
        () => task('Wir zählen rückwärts. Welche Zahl fehlt?', `${n + 1}, ?, ${n - 1}`, n, [n + 2, n - 2, n + 1]),
    ])();
    return pick([
        () => task('Welche Zahl kommt danach?', `${n}, ?`, n + 1, [n - 1, n + 2, n + 10]),
        () => task('Welche Zahl kommt davor?', `?, ${n}`, n - 1, [n + 1, n - 2, n - 10]),
        () => task('Welche Zahl liegt dazwischen?', `${n - 1}, ?, ${n + 1}`, n, [n + 2, n - 2, n + 10]),
    ])();
};

export const geradeUngerade: Generator = level => {
    const n = level === 1 ? rnd(1, 20) : level === 2 ? rnd(11, 100) : rnd(101, 999);
    if (Math.random() < (level === 1 ? 0.7 : 0.5)) {
        const wantEven = Math.random() < 0.5;
        const base = level === 2 ? 10 : 100;
        const make = (even: boolean) => (level === 1 ? rnd(0, 9) : rnd(base / 2, base * 4)) * 2 + (even ? 0 : 1);
        const answer = make(wantEven);
        const wrong = new Set<number>();
        while (wrong.size < 3) wrong.add(make(!wantEven));
        return { key: `${wantEven}${answer}${level === 1 ? [...wrong].sort((a, b) => a - b) : ''}`, twin: `${wantEven}${answer}`, q: `Welche Zahl ist ${wantEven ? 'gerade' : 'ungerade'}?`, answer: String(answer), options: shuffle([answer, ...wrong]).map(String), hint: 'Schau nur auf die letzte Ziffer. Gerade sind 0, 2, 4, 6 und 8.' };
    }
    return { key: `g${n}`, q: 'Gerade oder ungerade?', big: String(n), answer: n % 2 ? 'ungerade' : 'gerade', options: ['gerade', 'ungerade'], hint: 'Kannst du die Zahl gerecht auf zwei Kinder aufteilen? Dann ist sie gerade.' };
};

export const stellenwert: Generator = level => {
    const h = level === 3 ? rnd(1, 4) : 0, z = level === 1 ? (Math.random() < 0.4 ? 1 : rnd(2, 5)) : rnd(1, 9), e = rnd(0, 9);
    const n = h * 100 + z * 10 + e;
    const swapped = h * 100 + e * 10 + z;
    if (Math.random() < 0.4) {
        const ask = pick(h ? ['Hunderter', 'Zehner', 'Einer'] : ['Zehner', 'Einer']);
        const answer = ask === 'Hunderter' ? h : ask === 'Zehner' ? z : e;
        return task(`Wie viele ${ask} hat die Zahl?`, String(n), answer, [h, z, e], { key: ask + n, hint: 'Ganz rechts stehen die Einer, links daneben die Zehner.' });
    }
    return { key: `p${n}`, q: 'Welche Zahl ist das?', visual: { kind: 'place', h, z, e }, answer: String(n), options: numOptions(n, [swapped, n + 10, n - 10]), hint: 'Eine Stange ist 10, ein Punkt ist 1' + (h ? ', eine Platte ist 100.' : '.') };
};

export const zahlenstrahl: Generator = level => {
    const from = rnd(2, 9) * 10;
    const [min, max, tick, label] = level === 1 ? pick([[0, 10, 1, 5], [0, 20, 1, 5], [10, 20, 1, 5], [0, 10, 1, 10], [0, 20, 1, 10], [10, 20, 1, 10]]) : level === 2 ? pick([[0, 100, 10, 50], [0, 100, 5, 20], [50, 100, 5, 10], [from, from + 10, 1, 5], [from, from + 10, 1, 10]]) : pick([[0, 1000, 100, 500], [0, 1000, 50, 200], [500, 1000, 50, 100], [from * 10, from * 10 + 100, 10, 50], [from * 10, from * 10 + 100, 10, 100]]);
    let at: number;
    do at = min + rnd(1, (max - min) / tick - 1) * tick; while ((at - min) % label === 0);
    if (level === 1 && Math.random() < 0.45) return { key: `${min}-${max}/${label}>${at}`, twin: `${at}`, q: `Wie viele Schritte sind es vom Pfeil bis ${max}?`, visual: { kind: 'line', min, max, tick, label, at }, answer: String(max - at), options: numOptions(max - at, [at - min]), hint: 'Von Strich zu Strich ist es ein Schritt.' };
    return { key: `${min}-${max}/${label}@${at}`, twin: `${at}`, q: 'Auf welche Zahl zeigt der Pfeil?', visual: { kind: 'line', min, max, tick, label, at }, answer: String(at), options: numOptions(at, [], tick), hint: `Von Strich zu Strich sind es immer ${tick}.` };
};

export const zahlwoerter: Generator = level => {
    // The wrong answers are up to 10 higher, and there are only words for numbers below 1000
    const n = level === 1 ? rnd(0, 20) : level === 2 ? rnd(21, 99) : rnd(101, 989);
    if (level === 1 && Math.random() < 0.6) {
        const a = rnd(1, 11), b = rnd(1, 12 - a), plus = Math.random() < 0.5, answer = plus ? a + b : a;
        return { key: `${a}${plus ? '+' : '-'}${b}`, q: 'Rechne mit Zahlwörtern!', big: plus ? `${inWords(a)} + ${inWords(b)} = ?` : `${inWords(a + b)} − ${inWords(b)} = ?`, answer: inWords(answer), options: numOptions(answer).map(o => inWords(Number(o))), hint: plus ? `Als Zahlen: ${a} + ${b}` : `Als Zahlen: ${a + b} − ${b}` };
    }
    const flip = Math.floor(n / 100) * 100 + (n % 10) * 10 + Math.floor((n % 100) / 10);
    const options = numOptions(n, level > 1 ? [flip, n + 10] : []);
    const hint = level > 1 ? 'Beim Sprechen kommen die Einer vor den Zehnern.' : undefined;
    if (Math.random() < 0.5) return { key: `w${n}`, q: 'Welche Zahl ist das?', big: inWords(n), answer: String(n), options, hint, say: inWords(n) };
    return { key: `z${n}`, q: 'Wie heißt die Zahl?', big: String(n), answer: inWords(n), options: options.map(o => inWords(Number(o))), hint };
};

export const zahlenOrdnen: Generator = level => {
    const max = level === 1 ? 20 : level === 2 ? 100 : 999;
    const set = new Set<number>();
    while (set.size < (level === 1 ? 4 : 5)) set.add(rnd(level === 3 ? 100 : 0, max));
    const up = level === 1 || Math.random() < 0.5;
    const order = [...set].sort((a, b) => (up ? a - b : b - a)).map(String);
    return { key: order.join(), q: up ? 'Tippe von klein nach groß!' : 'Tippe von groß nach klein!', order, hint: `Fange mit der ${up ? 'kleinsten' : 'größten'} Zahl an.` };
};

/* ---------- Muster ---------- */
const PATTERN_SETS = [['🔴', '🔵', '🟡', '🟢'], ['🍎', '🍌', '🍇', '🍓'], ['🐶', '🐱', '🐭', '🐰'], ['⭐', '🌙', '☀️', '☁️'], ['🟥', '🟦', '🟨', '🟩'], ['🚗', '🚌', '🚲', '🚂'], ['🌷', '🌻', '🌹', '🍀']];
const PATTERNS = [['AB', 'AAB', 'ABB'], ['ABC', 'AABB', 'ABAC', 'AABC'], ['ABCD', 'ABCB', 'AABBC', 'ABBCA', 'ABCCB']];
export const muster: Generator = level => {
    const set = shuffle(pick(PATTERN_SETS));
    const unit = [...pick(PATTERNS[level - 1])].map(c => set['ABCD'.indexOf(c)]);
    // Two full repeats must be visible before the gap, otherwise the rule is a guess
    const length = unit.length * 2 + rnd(0, unit.length - 1);
    const row = Array.from({ length }, (_, i) => unit[i % unit.length]);
    return { key: row.join(''), q: 'Wie geht das Muster weiter?', big: `${row.join(' ')} ?`, answer: unit[length % unit.length], options: shuffle(set), hint: `Das Muster ${unit.join(' ')} wiederholt sich.` };
};

/* ---------- Alltag ---------- */
const euro = (cent: number) => `${Math.floor(cent / 100)},${String(cent % 100).padStart(2, '0')} €`;
const GOODS: [string, string, number, number][] = [['ein Eis', '🍦', 80, 180], ['ein Heft', '📒', 60, 190], ['eine Brezel', '🥨', 70, 160], ['einen Apfel', '🍎', 30, 90], ['ein Buch', '📖', 450, 950], ['einen Ball', '⚽', 350, 900], ['einen Saft', '🧃', 90, 230], ['ein Brot', '🍞', 250, 480], ['einen Stift', '✏️', 50, 180], ['ein Spielzeugauto', '🚗', 250, 800]];
export const geld: Generator = level => {
    if (level === 3) {
        const [name, emoji, low, high] = pick(GOODS);
        const price = rnd(low / 10, high / 10) * 10;
        const paid = [100, 200, 500, 1000, 2000].find(x => x > price)!;
        const back = paid - price;
        const wrong = [back + 10, back - 10, back + 100, back + 50, back + 20].filter(x => x > 0).map(euro);
        return { key: name + price, q: 'Wie viel Geld bekommst du zurück?', text: `Du kaufst ${name} für ${euro(price)}. Du bezahlst mit ${paid / 100} €.`, emoji, answer: euro(back), options: withWrong(euro(back), wrong), hint: `Rechne von ${euro(price)} weiter bis ${paid / 100} €.` };
    }
    const cents = Math.random() < 0.5;
    const pool = level === 1 ? (cents ? [1, 2, 5, 10] : [1, 2, 5]) : cents ? [5, 10, 20, 50, 1, 2] : [1, 2, 5, 10, 20];
    const max = level === 1 ? 20 : 100;
    let coins: number[];
    do coins = Array.from({ length: rnd(2, 5) }, () => pick(pool)); while (coins.reduce((a, b) => a + b, 0) > max);
    coins.sort((a, b) => b - a);
    const sum = coins.reduce((a, b) => a + b, 0);
    const unit = cents ? 'ct' : '€';
    return { key: coins.join('+') + unit, q: 'Wie viel Geld ist das?', visual: { kind: 'coins', coins: coins.map(c => `${c} ${unit}`) }, answer: `${sum} ${unit}`, options: numOptions(sum, [sum + coins[0], coins.length], 1, 1).map(o => `${o} ${unit}`), hint: 'Beginne mit dem größten Geldstück und zähle dann weiter.' };
};

const HEAVY = 'Feder,Maus,Katze,Hund,Pferd,Elefant,Blauwal'.split(',');
const LONG = 'Ameise,Bleistift,Stuhl,Bett,Bus,Hochhaus,Berg'.split(',');
const MEASURE: [string, string, string][] = [
    ['Womit misst du, wie lang dein Heft ist?', 'Lineal', 'Waage,Uhr,Thermometer'], ['Womit misst du, wie schwer ein Apfel ist?', 'Waage', 'Lineal,Uhr,Thermometer'], ['Womit misst du, wie warm es ist?', 'Thermometer', 'Lineal,Waage,Uhr'], ['Womit misst du, wie lange du läufst?', 'Uhr', 'Lineal,Waage,Thermometer'],
    ['Wie lang ist ein neuer Bleistift ungefähr?', '18 cm', '2 cm,2 m,1 km'], ['Wie hoch ist eine Tür ungefähr?', '2 m', '20 cm,20 m,2 km'], ['Wie schwer ist eine Tafel Schokolade?', '100 g', '1 g,10 kg,100 kg'], ['Wie schwer ist ein Schulkind ungefähr?', '25 kg', '25 g,250 kg,2 kg'],
    ['Wie viel passt in eine große Wasserflasche?', '1 Liter', '10 Liter,1 Tropfen,100 Liter'], ['Wie lange dauert Zähneputzen?', '3 Minuten', '3 Sekunden,3 Stunden,3 Tage'], ['Wie lange dauert eine Schulstunde?', '45 Minuten', '45 Sekunden,4 Minuten,5 Stunden'], ['Wie lang ist ein Auto ungefähr?', '4 m', '40 cm,40 m,4 km'],
];
const UNITS: [string, string, number, number][][] = [
    [],
    [['m', 'cm', 100, 10], ['€', 'ct', 100, 10], ['cm', 'mm', 10, 20], ['Stunden', 'Minuten', 60, 3], ['Wochen', 'Tage', 7, 6]],
    [['km', 'm', 1000, 9], ['kg', 'g', 1000, 9], ['Liter', 'ml', 1000, 6], ['t', 'kg', 1000, 9], ['Minuten', 'Sekunden', 60, 6], ['Stunden', 'Minuten', 60, 8], ['Tage', 'Stunden', 24, 4], ['m', 'cm', 100, 20]],
];
export const masse: Generator = level => {
    if (level === 1 || (level === 2 && Math.random() < 0.3)) {
        if (level === 1 && Math.random() < 0.5) {
            const heavy = Math.random() < 0.5, list = heavy ? HEAVY : LONG, most = Math.random() < 0.6;
            const at = sample([0, 1, 2, 3, 4, 5, 6], 3).sort();
            const names = at.map(i => list[i]);
            return { key: heavy + names.join() + most, twin: `${heavy}${most}${names[most ? 2 : 0]}`, q: `Was ist am ${heavy ? (most ? 'schwersten' : 'leichtesten') : most ? 'größten' : 'kleinsten'}?`, answer: names[most ? 2 : 0], options: shuffle(names) };
        }
        const [q, answer, wrong] = pick(MEASURE);
        return { key: q, q, answer, options: withWrong(answer, wrong.split(',')) };
    }
    const [big, small, factor, max] = pick(UNITS[level - 1]);
    const n = rnd(1, max);
    const single: Record<string, string> = { Stunden: 'Stunde', Wochen: 'Woche', Minuten: 'Minute', Tage: 'Tag' };
    const show = (x: number) => `${x} ${x === 1 ? single[big] ?? big : big}`;
    const hint = `${show(1)} = ${factor} ${small}`;
    if (Math.random() < 0.6) return { key: `${n}${big}`, q: 'Rechne um!', big: `${show(n)} = ? ${small}`, answer: String(n * factor), options: numOptions(n * factor, factor % 10 ? [n * factor + factor, n * factor - factor] : [n * factor * 10, (n * factor) / 10], factor), hint };
    return { key: `${n}${big}<`, q: 'Rechne um!', big: `${n * factor} ${small} = ? ${big}`, answer: String(n), options: numOptions(n, [n * 10], 1, 1), hint };
};

const FLAT: Record<string, number> = { Kreis: 0, Dreieck: 3, Quadrat: 4, Rechteck: 4, Fünfeck: 5, Sechseck: 6 };
const MANY: Record<string, string> = { Kreis: 'Kreise', Dreieck: 'Dreiecke', Quadrat: 'Quadrate', Rechteck: 'Rechtecke', Fünfeck: 'Fünfecke', Sechseck: 'Sechsecke', Würfel: 'Würfel', Kugel: 'Kugeln', Zylinder: 'Zylinder', Kegel: 'Kegel', Pyramide: 'Pyramiden', Quader: 'Quader' };
/** A square is a rectangle too and a cube is a cuboid. So the two never lie next to each other when one of them is counted. */
const SAME: Record<string, string> = { Rechteck: 'Quadrat', Quader: 'Würfel' };
const countShapes = (names: string[], size: number): Question => {
    const name = pick(names), others = names.filter(n => n !== name && n !== SAME[name]), count = rnd(1, size - 2);
    const all = shuffle([...Array<string>(count).fill(name), ...Array.from({ length: size - count }, () => pick(others))]);
    return { key: `${name}:${all.map(n => n.slice(0, 2)).join('')}`, twin: `${name}${count}`, q: `Wie viele ${MANY[name]} siehst du?`, visual: { kind: 'shapes', names: all }, answer: String(count), options: numOptions(count, [], 1, 0), hint: 'Zeige beim Zählen mit dem Finger auf jede Form.' };
};
const SOLIDS = ['Würfel', 'Kugel', 'Zylinder', 'Kegel', 'Pyramide', 'Quader'];
const SOLID_FACTS: [string, string, string, string][] = [
    ['Würfel', 'Wie viele Ecken hat ein Würfel?', '8', '4,6,12'], ['Würfel', 'Wie viele Flächen hat ein Würfel?', '6', '4,8,12'], ['Würfel', 'Wie viele Kanten hat ein Würfel?', '12', '4,6,8'], ['Kugel', 'Wie viele Ecken hat eine Kugel?', '0', '1,2,4'],
    ['Quader', 'Wie viele Ecken hat ein Quader?', '8', '4,6,10'], ['Quader', 'Wie viele Flächen hat ein Quader?', '6', '4,8,12'], ['Pyramide', 'Wie viele Ecken hat diese Pyramide?', '5', '3,4,8'], ['Kegel', 'Wie viele Spitzen hat ein Kegel?', '1', '0,2,4'],
    ['Kugel', 'Was hat die Form einer Kugel?', 'Fußball', 'Buch,Dose,Schultüte'], ['Zylinder', 'Was hat die Form eines Zylinders?', 'Dose', 'Fußball,Buch,Schultüte'], ['Quader', 'Was hat die Form eines Quaders?', 'Buch', 'Fußball,Dose,Schultüte'], ['Kegel', 'Was hat die Form eines Kegels?', 'Schultüte', 'Buch,Dose,Fußball'],
    ['Kugel', 'Welcher Körper kann in alle Richtungen rollen?', 'Kugel', 'Würfel,Quader,Pyramide'], ['Zylinder', 'Wie viele Kreisflächen hat ein Zylinder?', '2', '0,1,4'], ['Würfel', 'Welche Form hat jede Seite eines Würfels?', 'Quadrat', 'Kreis,Dreieck,Rechteck'],
];
export const formen: Generator = level => {
    const chance = Math.random();
    if (level === 3) {
        if (chance < 0.35) {
            const names = Array.from({ length: rnd(2, 3) }, () => pick(Object.keys(FLAT))), sum = names.reduce((n, name) => n + FLAT[name], 0);
            return { key: `sum${[...names].sort()}`, q: 'Wie viele Ecken haben alle Formen zusammen?', visual: { kind: 'shapes', names }, answer: String(sum), options: numOptions(sum), hint: 'Zähle zuerst die Ecken von jeder Form. Ein Kreis hat keine Ecke.' };
        }
        if (chance < 0.6) return countShapes(SOLIDS, rnd(6, 9));
        if (Math.random() < 0.3) { const name = pick(SOLIDS); return { key: name, q: 'Wie heißt dieser Körper?', visual: { kind: 'shape', name }, answer: name, options: withWrong(name, SOLIDS) }; }
        const [name, q, answer, wrong] = pick(SOLID_FACTS);
        return { key: q, q, visual: { kind: 'shape', name }, answer, options: withWrong(answer, wrong.split(',')) };
    }
    const names = level === 1 ? ['Kreis', 'Dreieck', 'Quadrat', 'Rechteck'] : Object.keys(FLAT);
    if (chance < 0.5) return countShapes(names, level === 1 ? rnd(4, 6) : rnd(6, 9));
    const name = pick(names);
    if (Math.random() < 0.5) return { key: name, q: 'Wie heißt diese Form?', visual: { kind: 'shape', name }, answer: name, options: withWrong(name, names), hint: FLAT[name] ? `Zähle die Ecken: Es sind ${FLAT[name]}.` : 'Diese Form hat keine Ecke.' };
    const things: Record<string, string> = { Kreis: '🕐 Uhr,🍪 Keks,🪙 Münze,🎯 Zielscheibe', Dreieck: '🍕 Pizzastück,⚠️ Warnschild,⛺ Zelt von vorn', Quadrat: '🎲 Würfelseite,♟️ Schachbrett', Rechteck: '🚪 Tür,💶 Geldschein,📺 Fernseher,✉️ Briefumschlag', Fünfeck: '⚽ schwarzes Feld auf dem Fußball', Sechseck: '🐝 Bienenwabe' };
    if (Math.random() < 0.5) return { key: `${name}#`, q: 'Wie viele Ecken hat die Form?', visual: { kind: 'shape', name }, answer: String(FLAT[name]), options: numOptions(FLAT[name]) };
    const [emoji, ...thing] = pick(things[name].split(',')).split(' ');
    return { key: thing.join(), q: 'Welche Form hat das?', emoji, text: thing.join(' '), answer: name, options: withWrong(name, names.filter(n => !(name === 'Quadrat' && n === 'Rechteck'))) };
};

/* ---------- Kalender ---------- */
const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const LENGTHS = [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const CAL: [number, string, string, string][] = [
    [1, 'Wie viele Tage hat eine Woche?', '7', '5,6,10'], [1, 'Mit welchem Tag beginnt die Woche?', 'Montag', 'Sonntag,Freitag,Mittwoch'], [1, 'Welche Tage sind das Wochenende?', 'Samstag und Sonntag', 'Montag und Dienstag,Freitag und Montag'], [1, 'Welcher Tag ist genau in der Mitte zwischen Montag und Freitag?', 'Mittwoch', 'Dienstag,Donnerstag,Samstag'],
    [2, 'Wie viele Monate hat ein Jahr?', '12', '7,10,24'], [2, 'Welcher ist der erste Monat im Jahr?', 'Januar', 'März,Juni,Dezember'], [2, 'Welcher ist der letzte Monat im Jahr?', 'Dezember', 'Januar,Oktober,November'], [2, 'In welchem Monat ist Weihnachten?', 'Dezember', 'November,Januar,Oktober'], [2, 'In welcher Jahreszeit ist der Juli?', 'Sommer', 'Winter,Herbst,Frühling'], [2, 'In welcher Jahreszeit ist der Januar?', 'Winter', 'Sommer,Herbst,Frühling'], [2, 'In welcher Jahreszeit ist der Oktober?', 'Herbst', 'Sommer,Winter,Frühling'], [2, 'In welcher Jahreszeit ist der April?', 'Frühling', 'Sommer,Winter,Herbst'],
    [3, 'Wie viele Tage hat ein normales Jahr?', '365', '100,300,356'], [3, 'Wie viele Tage hat ein Schaltjahr?', '366', '360,364,365'], [3, 'Wie viele Wochen hat ein Jahr ungefähr?', '52', '12,30,100'], [3, 'Welcher Monat ist der kürzeste?', 'Februar', 'Januar,April,November'], [3, 'Wie viele Jahre sind ein Jahrhundert?', '100', '10,50,1000'], [3, 'Wie oft gibt es meistens ein Schaltjahr?', 'alle 4 Jahre', 'jedes Jahr,alle 2 Jahre,alle 10 Jahre'],
];
/** What comes before, between and after in the week or in the year. The names stand on the sheet, so that every question is always said in the same words. */
const calendarRow = (list: string[], i: number, level: number): Question => {
    const n = list.length, at = (k: number) => list[(i + k + n) % n];
    const ask = (q: string, big: string, step: number, hint?: string): Question => ({ key: q + big, twin: `${at(0)}${step}`, q, big, answer: at(step), options: withWrong(at(step), list.filter(x => !big.includes(x))), hint });
    const count = 'Zähle an den Fingern weiter.', back = 'Zähle an den Fingern zurück.';
    if (level === 1) return pick([
        () => ask('Welcher Tag kommt danach?', `${at(0)} → ?`, 1), () => ask('Welcher Tag kommt davor?', `? → ${at(0)}`, -1), () => ask('Welcher Tag liegt dazwischen?', `${at(-1)} → ? →\u00a0${at(1)}`, 0),
        () => ask('Welcher Tag ist heute?', `Morgen: ${at(1)}`, 0), () => ask('Welcher Tag ist heute?', `Gestern: ${at(-1)}`, 0), () => ask('Welcher Tag war vorgestern?', `Heute: ${at(0)}`, -2, back),
        () => ask('Welcher Tag ist in 3 Tagen?', `Heute: ${at(0)}`, 3, count), () => ask('Welcher Tag ist in 4 Tagen?', `Heute: ${at(0)}`, 4, count), () => ask('Welcher Tag ist in 5 Tagen?', `Heute: ${at(0)}`, 5, count), () => ask('Welcher Tag war vor 3 Tagen?', `Heute: ${at(0)}`, -3, back),
        () => { const day = i + 1; return { key: `day${day}`, q: 'Der wievielte Tag der Woche ist das?', big: at(0), answer: `${day}.`, options: numOptions(day, [], 1, 1).map(x => `${x}.`), hint: 'Die Woche beginnt mit dem Montag.' }; },
    ])();
    return pick([
        () => ask('Welcher Monat liegt dazwischen?', `${at(-1)} → ? →\u00a0${at(1)}`, 0), () => ask('Welcher Monat ist in 2 Monaten?', `Jetzt: ${at(0)}`, 2, count), () => ask('Welcher Monat ist in 3 Monaten?', `Jetzt: ${at(0)}`, 3, count), () => ask('Welcher Monat war vor 2 Monaten?', `Jetzt: ${at(0)}`, -2, back),
    ])();
};
const DAYS_IN = LENGTHS.map(days => days || 28);
/** Dates of one month. February always has 28 days here, so its end is left out. */
const dates = (level: number): Question => {
    const m = rnd(0, 11), long = DAYS_IN[m], date = (day: number, month = m) => `${day}. ${MONTHS[month % 12]}`;
    const hint = 'Eine Woche hat 7 Tage.';
    const ask = (q: string, day: number, step: number, tip?: string): Question => ({ key: `${q}${day}.${m}`, q, big: `Heute: ${date(day)}`, answer: date(day + step), options: withWrong(date(day + step), [day + step + 1, day + step - 1, day + step + 10, day + step - 10, day].filter(x => x > 0 && x <= long).map(x => date(x))), hint: tip });
    if (level === 2) return pick([() => ask('Welches Datum ist morgen?', rnd(1, long - 1), 1), () => ask('Welches Datum war gestern?', rnd(2, long), -1), () => ask('Welches Datum ist in einer Woche?', rnd(1, long - 7), 7, hint)])();
    const from = rnd(1, long - 5), to = rnd(from + 3, long), days = to - from;
    return pick([
        () => ask('Welches Datum ist in zwei Wochen?', rnd(1, long - 14), 14, hint), () => ask('Welches Datum war vor einer Woche?', rnd(8, long), -7, hint),
        () => ({ key: `span${from}-${to}.${m}`, q: 'Wie viele Tage sind es noch bis zum Geburtstag?', big: `Heute: ${date(from)}`, text: `Geburtstag: ${date(to)}`, answer: String(days), options: numOptions(days, [days + 10, days - 10]), hint: `Rechne ${to} − ${from}.` }),
    ])();
};
export const kalender: Generator = level => {
    if (Math.random() < 0.35) {
        const [, q, answer, wrong] = pick(CAL.filter(c => c[0] === level));
        return { key: q, q, answer, options: withWrong(answer, wrong.split(',')) };
    }
    if (level > 1 && Math.random() < 0.35) return dates(level);
    const list = level === 1 || (level === 3 && Math.random() < 0.4) ? DAYS : MONTHS;
    const n = list.length, i = rnd(0, n - 1);
    if (level < 3 && Math.random() < 0.7) return calendarRow(list, i, level);
    const make = (q: string, at: number, hint?: string): Question => { const answer = list[((at % n) + n) % n]; return { key: q, q, answer, options: withWrong(answer, list.filter(x => x !== list[i])), hint }; };
    if (level === 3) {
        if (list === MONTHS) {
            const m = pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
            if (Math.random() < 0.5) return { key: `len${m}`, q: `Wie viele Tage hat der ${MONTHS[m]}?`, answer: String(LENGTHS[m]), options: ['28', '30', '31'], hint: 'Zähle an deinen Knöcheln ab: Berg = 31, Tal = 30.' };
            return { key: `nr${m}`, q: `Der wievielte Monat ist der ${MONTHS[m]}?`, answer: `${m + 1}.`, options: numOptions(m + 1, [], 1, 1).map(x => `${x}.`) };
        }
        const plus = rnd(3, 6);
        return make(`Heute ist ${DAYS[i]}. Welcher Tag ist in ${plus} Tagen?`, i + plus, 'Zähle an den Fingern weiter.');
    }
    if (list === DAYS) return pick([
        () => make(`Heute ist ${DAYS[i]}. Welcher Tag ist morgen?`, i + 1), () => make(`Heute ist ${DAYS[i]}. Welcher Tag war gestern?`, i - 1), () => make(`Heute ist ${DAYS[i]}. Welcher Tag ist übermorgen?`, i + 2),
    ])();
    return pick([() => make(`Welcher Monat kommt nach ${MONTHS[i]}?`, i + 1), () => make(`Welcher Monat kommt vor ${MONTHS[i]}?`, i - 1)])();
};

/* ---------- Sachaufgaben ---------- */
interface Dice { rnd: (min: number, max: number) => number; pick: <T>(list: readonly T[]) => T; two: () => string[] }
type Story = [string, (dice: Dice) => [string, number, string?, number[]?]];
const KIDS = ['Mia', 'Ben', 'Lina', 'Emil', 'Zoe', 'Paul', 'Ella', 'Noah', 'Aylin', 'Tom', 'Mila', 'Leo'];
const STORIES: Story[][] = [
    [
        ['🍎', ({ rnd, two }) => { const [k] = two(), a = rnd(2, 9), b = rnd(2, 9); return [`${k} hat ${a} Äpfel. Von Oma kommen noch ${b} Äpfel dazu. Wie viele Äpfel sind es jetzt?`, a + b, `${a} + ${b}`]; }],
        ['🎈', ({ rnd, two }) => { const [k] = two(), a = rnd(6, 15), b = rnd(2, 5); return [`${k} hat ${a} Luftballons. ${b} Ballons platzen. Wie viele Ballons sind noch da?`, a - b, `${a} − ${b}`]; }],
        ['🚌', ({ rnd }) => { const a = rnd(5, 12), b = rnd(2, 7); return [`Im Bus sitzen ${a} Kinder. An der Haltestelle steigen ${b} Kinder ein. Wie viele Kinder sind jetzt im Bus?`, a + b, `${a} + ${b}`]; }],
        ['🐦', ({ rnd }) => { const a = rnd(6, 14), b = rnd(2, 5); return [`Auf dem Dach sitzen ${a} Vögel. ${b} fliegen weg. Wie viele Vögel bleiben sitzen?`, a - b, `${a} − ${b}`]; }],
        ['🍪', ({ rnd, two }) => { const [k, m] = two(), a = rnd(3, 9), b = rnd(2, 8); return [`${k} backt ${a} Kekse. ${m} backt ${b} Kekse. Wie viele Kekse sind es zusammen?`, a + b, `${a} + ${b}`]; }],
        ['🚗', ({ rnd }) => { const a = rnd(7, 16), b = rnd(2, 6); return [`Auf dem Parkplatz stehen ${a} Autos. ${b} Autos fahren los. Wie viele Autos stehen noch da?`, a - b, `${a} − ${b}`]; }],
        ['🌷', ({ rnd }) => { const a = rnd(2, 9), b = rnd(2, 9); return [`Im Beet blühen ${a} rote und ${b} gelbe Tulpen. Wie viele Tulpen blühen im Beet?`, a + b, `${a} + ${b}`]; }],
        ['📚', ({ rnd, two }) => { const [k] = two(), a = rnd(8, 18), b = rnd(3, 7); return [`Ein Buch hat ${a} Seiten. ${k} hat schon ${b} Seiten gelesen. Wie viele Seiten fehlen noch?`, a - b, `${a} − ${b}`]; }],
        ['🎂', ({ rnd, two }) => { const [k] = two(), a = rnd(5, 9), b = rnd(1, 5); return [`${k} wird heute ${a} Jahre alt. Wie alt ist ${k} in ${b} ${b === 1 ? 'Jahr' : 'Jahren'}?`, a + b, `${a} + ${b}`]; }],
        ['⚽', ({ rnd, two }) => { const [k, m] = two(), b = rnd(2, 8), d = rnd(1, 6); return [`${m} schießt ${b} Tore. ${k} schießt ${d} ${d === 1 ? 'Tor' : 'Tore'} mehr. Wie viele Tore schießt ${k}?`, b + d, `${b} + ${d}`, [Math.abs(b - d)]]; }],
        ['🐟', ({ rnd }) => { const a = rnd(3, 8), b = rnd(2, 7); return [`Im Aquarium schwimmen ${a} große und ${b} kleine Fische. Wie viele Fische sind es?`, a + b, `${a} + ${b}`]; }],
        ['🍬', ({ rnd, two }) => { const [k, m] = two(), a = rnd(8, 15), b = rnd(2, 6); return [`${k} hat ${a} Bonbons und gibt ${m} davon ${b}. Wie viele Bonbons behält ${k}?`, a - b, `${a} − ${b}`]; }],
    ],
    [
        ['🥚', ({ rnd, pick }) => { const n = rnd(2, 6), a = pick([6, 10]); return [`In einer Schachtel sind ${a} Eier. Mama kauft ${n} Schachteln. Wie viele Eier sind das?`, n * a, `${n} × ${a}`, [n + a]]; }],
        ['🍓', ({ rnd }) => { const n = rnd(2, 5), e = rnd(2, 9); return [`${n} Kinder teilen sich ${n * e} Erdbeeren gerecht. Wie viele Erdbeeren bekommt jedes Kind?`, e, `${n * e} : ${n}`]; }],
        ['🎫', ({ rnd }) => { const a = rnd(20, 60), b = rnd(11, 35); return [`Am Vormittag kommen ${a} Besucher in den Zoo, am Nachmittag ${b}. Wie viele Besucher sind es insgesamt?`, a + b, `${a} + ${b}`, [a + b + 10, a + b - 10]]; }],
        ['📖', ({ rnd, two }) => { const [k] = two(), a = rnd(50, 99), b = rnd(12, 40); return [`${k}s Buch hat ${a} Seiten. ${b} Seiten sind schon gelesen. Wie viele Seiten fehlen noch?`, a - b, `${a} − ${b}`, [a - b + 10, a - b - 10]]; }],
        ['🚲', ({ rnd }) => { const n = rnd(3, 10); return [`Im Hof stehen ${n} Fahrräder. Wie viele Räder haben sie zusammen?`, n * 2, `${n} × 2`, [n + 2, n * 4]]; }],
        ['🐴', ({ rnd }) => { const n = rnd(2, 9); return [`Auf der Weide stehen ${n} Pferde. Wie viele Beine haben sie zusammen?`, n * 4, `${n} × 4`, [n * 2, n + 4]]; }],
        ['💰', ({ rnd, two }) => { const [k] = two(), a = rnd(15, 50), b = rnd(5, 14); return [`${k} hat ${a} € gespart und kauft ein Spiel für ${b} €. Wie viel Euro sind noch da?`, a - b, `${a} − ${b}`, [a + b]]; }],
        ['🪑', ({ rnd }) => { const n = rnd(3, 6), a = rnd(4, 9); return [`Im Saal stehen ${n} Reihen mit je ${a} Stühlen. Wie viele Stühle sind das?`, n * a, `${n} × ${a}`, [n + a]]; }],
        ['✋', ({ rnd }) => { const n = rnd(2, 9); return [`${n} Kinder heben je eine Hand mit allen Fingern hoch. Wie viele Finger sind das?`, n * 5, `${n} × 5`, [n * 10, n + 5]]; }],
        ['🍕', ({ rnd }) => { const n = rnd(2, 4), rest = rnd(2, 5), all = n * 8; return [`Mama backt ${n} Pizzen. Jede hat 8 Stücke. ${rest} Stücke bleiben übrig. Wie viele Stücke wurden gegessen?`, all - rest, `Zuerst ${n} × 8 = ${all}, dann − ${rest}`, [all, all + rest]]; }],
        ['🌳', ({ rnd }) => { const a = rnd(2, 9) * 10, b = rnd(2, 9); return [`Eine Tanne ist ${a} cm hoch. In einem Jahr wächst sie ${b} cm. Wie hoch ist sie dann?`, a + b, `${a} + ${b}`, [a - b, a + b * 10]]; }],
        ['👟', ({ rnd }) => { const n = rnd(4, 12); return [`Vor der Tür stehen ${n * 2} Schuhe. Wie viele Paare sind das?`, n, `${n * 2} : 2`, [n * 2, n * 4]]; }],
    ],
    [
        ['🚆', ({ rnd }) => { const a = rnd(12, 40) * 10, b = rnd(5, 11) * 10; return [`Ein Zug fährt ${a} km. Nach ${b} km macht er eine Pause. Wie viele Kilometer sind es noch?`, a - b, `${a} − ${b}`, [a + b, a - b + 100]]; }],
        ['🏫', ({ rnd }) => { const n = rnd(4, 9), a = rnd(20, 28); return [`Eine Schule hat ${n} Klassen mit je ${a} Kindern. Wie viele Kinder sind das?`, n * a, `${n} × 20 und ${n} × ${a - 20}`, [n * a + 10, n * a - 10, n + a]]; }],
        ['🥛', ({ rnd }) => { const n = rnd(3, 9), p = rnd(2, 6), paid = 100; return [`${n} Eintrittskarten kosten je ${p} €. Papa bezahlt mit ${paid} €. Wie viel Euro bekommt er zurück?`, paid - n * p, `Zuerst ${n} × ${p} = ${n * p}`, [n * p, paid - n * p + 10]]; }],
        ['🎒', ({ rnd }) => { const n = rnd(3, 9), e = rnd(4, 9), r = rnd(1, n - 1); return [`${n * e + r} Sticker werden gerecht an ${n} Kinder verteilt. Wie viele Sticker bleiben übrig?`, r, `${n} × ${e} = ${n * e}`, [e, n]]; }],
        ['⏰', ({ rnd, pick }) => { const h = rnd(14, 17), d = pick([30, 45, 60, 90]), end = h * 60 + d; return [`Der Film beginnt um ${h}:00 Uhr und dauert ${d} Minuten. Wie viele Minuten nach 14:00 Uhr ist er zu Ende?`, end - 840, `Von 14:00 bis ${h}:00 sind es ${(h - 14) * 60} Minuten`, [d, end - 840 + 60, end - 840 + 30]]; }],
        ['🏊', ({ rnd, pick }) => { const b = pick([25, 50]), n = rnd(4, 12); return [`Eine Bahn im Schwimmbad ist ${b} m lang. Lina schwimmt ${n} Bahnen. Wie viele Meter sind das?`, b * n, `${n} × ${b}`, [b * n + b, b * n - b, b + n]]; }],
        ['📦', ({ rnd }) => { const n = rnd(3, 8), kg = rnd(4, 9), leer = rnd(10, 30); return [`Ein Wagen wiegt leer ${leer} kg. Es kommen ${n} Kisten mit je ${kg} kg darauf. Wie viel wiegt der volle Wagen?`, leer + n * kg, `Zuerst ${n} × ${kg} = ${n * kg}`, [n * kg, leer + n + kg]]; }],
        ['🎡', ({ rnd }) => { const n = rnd(12, 24), s = 4, all = n * s; return [`Ein Riesenrad hat ${n} Gondeln mit je ${s} Plätzen. ${n} Plätze sind frei. Wie viele Plätze sind besetzt?`, all - n, `Zuerst ${n} × 4 = ${all}`, [all, all + n]]; }],
        ['🐄', ({ rnd }) => { const n = rnd(5, 9), l = rnd(20, 30); return [`Eine Kuh gibt am Tag ${l} Liter Milch. Wie viele Liter geben ${n} Kühe?`, n * l, `${n} × ${l}`, [n * l + 10, n * l - 10, n + l]]; }],
        ['🧱', ({ rnd }) => { const a = rnd(20, 60) * 10, b = rnd(10, 19) * 10; return [`Für eine Mauer braucht man ${a} Steine. ${b} liegen schon da. Wie viele Steine fehlen?`, a - b, `${a} − ${b}`, [a + b, a - b + 100]]; }],
        ['🍫', ({ rnd }) => { const n = rnd(6, 12), p = rnd(2, 5); return [`Eine Schokolade kostet ${p} €. Wie viele Tafeln bekommst du für ${n * p} €?`, n, `${n * p} : ${p}`, [n * p, n + p]]; }],
        ['👵', ({ rnd }) => { const kind = rnd(8, 10), mal = rnd(6, 8); return [`Emil ist ${kind} Jahre alt. Sein Opa ist ${mal}-mal so alt. Wie viele Jahre ist Opa älter als Emil?`, kind * mal - kind, `Opa ist ${kind * mal} Jahre alt`, [kind * mal, kind + mal]]; }],
    ],
];
/** Every story comes with this many fixed sets of names and numbers, so that all of them could be recorded */
const VARIANTS = 60;
const diceFor = (seed: number): Dice => {
    let state = seed;
    const random = () => { // mulberry32
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const rnd = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;
    return {
        rnd, pick: list => list[rnd(0, list.length - 1)],
        two: () => { const a = rnd(0, KIDS.length - 1); return [KIDS[a], KIDS[(a + rnd(1, KIDS.length - 1)) % KIDS.length]]; },
    };
};
const tell = (level: number, story: number, variant: number) => STORIES[level][story][1](diceFor(level * 1e6 + story * 1e4 + variant));
/** For scripts/audio. Changing a story or its numbers means recording it again */
export const storyTexts = () => STORIES.flatMap((list, level) => list.flatMap((_, story) => Array.from({ length: VARIANTS }, (_, v) => tell(level, story, v)[0])));
export const sachaufgaben: Generator = level => {
    const story = rnd(0, STORIES[level - 1].length - 1);
    const emoji = STORIES[level - 1][story][0];
    const [text, answer, hint, mistakes] = tell(level - 1, story, rnd(0, VARIANTS - 1));
    return { key: text, q: 'Lies genau und rechne!', text, emoji, answer: String(answer), options: numOptions(answer, mistakes), hint: hint && `So geht es: ${hint}`, say: text };
};
