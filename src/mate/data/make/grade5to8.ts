import { pick, rnd, sample, shuffle } from '../../../quiz/core';
import { PEOPLE, choice, choose, coin, dec, fill, fraction, gcd, inOrder, isTrue, match, nonZero, number, par, plus, ruN, several, sum, sup, t, times, triple, unit, type Form, type Forms3 } from './tools';

/** Typed into the gap, with the task itself as the question */
const type = (task: string, answer: number | string, hint?: string | ReturnType<typeof t>) => fill(`${task} = ?`, answer, '___', hint ? { hint } : {});
const CM2 = (n: number) => unit(n, 'cm²', 'см²');

/* ================= Class 5 ================= */
/** A fraction below one that cannot be made shorter */
const proper = (most = 12) => { for (;;) { const b = rnd(2, most), a = rnd(1, b - 1); if (gcd(a, b) === 1) return [a, b] as const; } };
const differentFractions = (count: number, make: () => readonly [number, number]) => { const found = new Map<number, string>(); for (let i = 0; found.size < count && i < 300; i++) { const [a, b] = make(); found.set(a / b, `${a}/${b}`); } return [...found].sort((x, y) => x[0] - y[0]).map(x => x[1]); };
const whichFraction: Form = () => {
    const large = coin(), one = rnd(1, 5), b = rnd(7, 15);
    // Either the same number above or the same number below the line
    const list = coin() ? differentFractions(4, () => [one, rnd(one + 1, 12)]) : differentFractions(4, () => [rnd(1, b - 1), b]);
    return choice(large ? t('Welcher Bruch ist am größten?', 'Какая дробь самая большая?') : t('Welcher Bruch ist am kleinsten?', 'Какая дробь самая маленькая?'), large ? list[3] : list[0], list, { byOptions: true, twin: `fraction ${list.join()}` });
};
const realFraction: Form = () => {
    const real = coin(), small = () => { const b = rnd(3, 12); return `${rnd(1, b - 1)}/${b}`; }, large = () => { const b = rnd(2, 9); return `${b + rnd(0, 7)}/${b}`; };
    const [good, bad] = real ? [small, large] : [large, small], answer = good();
    return choice(real ? t('Welcher Bruch ist kleiner als 1 (echter Bruch)?', 'Какая дробь меньше 1 (правильная)?') : t('Welcher Bruch ist nicht kleiner als 1 (unechter Bruch)?', 'Какая дробь не меньше 1 (неправильная)?'), answer, [bad(), bad(), bad(), bad(), bad()], { byOptions: true, twin: `real ${answer}` });
};
const plusFraction = (least: number, most: number): Form => () => { const b = rnd(least, most), a = rnd(1, b - 2), c = rnd(1, b - a - 1); return fill(`${a}/${b} + ${c}/${b} = ?`, a + c, `___/${b}`); };
const minusFraction = (least: number, most: number): Form => () => { const b = rnd(least, most), a = rnd(2, b - 1), c = rnd(1, a - 1); return fill(`${a}/${b} - ${c}/${b} = ?`, a - c, `___/${b}`); };
const oneMinus: Form = () => { const b = rnd(3, 15), a = rnd(1, b - 1); return fill(`1 - ${a}/${b} = ?`, b - a, `___/${b}`, { hint: `1 = ${b}/${b}` }); };
const equalTo: Form = () => {
    const [a, b] = proper(8), k = rnd(2, 6), wrong = differentFractions(6, () => proper(8)).filter(f => f !== `${a}/${b}`);
    return choice(t(`Welcher Bruch ist gleich ${a * k}/${b * k}?`, `Какая дробь равна ${a * k}/${b * k}?`), `${a}/${b}`, wrong, { hint: t(`Zähler und Nenner durch ${k} teilen`, `Раздели числитель и знаменатель на ${k}`) });
};
const extend: Form = () => { const [a, b] = proper(9), k = rnd(2, 9); return fill(t(`Erweitere den Bruch: ${a}/${b} = ?`, `Приведи дробь к новому знаменателю: ${a}/${b} = ?`), a * k, `___/${b * k}`, { hint: `${b} × ${k} = ${b * k}` }); };
const partOf: Form = () => { const [a, b] = proper(8), k = rnd(2, 12); return fill(t(`Wie viel sind ${a}/${b} von ${b * k}?`, `Сколько будет ${a}/${b} от числа ${b * k}?`), a * k, '___', { hint: `${b * k} ÷ ${b} × ${a}` }); };
const fractionChoice: Form = () => {
    const b = rnd(7, 20), a = rnd(2, b - 1), c = rnd(1, a - 1), add = coin() && a + c < b, r = add ? a + c : a - c;
    return choice(`${a}/${b} ${add ? '+' : '-'} ${c}/${b} = ?`, `${r}/${b}`, [r + 1, r - 1, r + 2, r + 3].filter(n => n > 0).map(n => `${n}/${b}`));
};
const fractionGap: Form = () => { const b = rnd(5, 20), a = rnd(1, b - 2), c = rnd(1, b - a - 1); return coin() ? fill(t('Welche Zahl fehlt?', 'Какого числа не хватает?'), c, `${a}/${b} + ___/${b} = ${a + c}/${b}`) : fill(t('Welche Zahl fehlt?', 'Какого числа не хватает?'), a, `${a + c}/${b} - ___/${b} = ${c}/${b}`); };
const mixedNumber: Form = () => { const b = rnd(2, 9), n = rnd(1, 5), a = rnd(1, b - 1); return fill(t(`Schreibe als Bruch: ${n} Ganze und ${a}/${b}`, `Запиши одной дробью: ${n} цел. и ${a}/${b}`), n * b + a, `___/${b}`, { hint: `${n} × ${b} + ${a} = ${n * b + a}` }); };

const WHOLE: Forms3 = ['целая', 'целых', 'целых'], PARTS = [['Zehntel', ['десятая', 'десятых', 'десятых'], 10], ['Hundertstel', ['сотая', 'сотых', 'сотых'], 100], ['Tausendstel', ['тысячная', 'тысячных', 'тысячных'], 1000]] as const;
const decimals: Form[] = [
    () => { const a = rnd(1, 80), b = rnd(1, 99 - a); return choice(`${dec(a / 10)} + ${dec(b / 10)} = ?`, dec((a + b) / 10), [a + b, (a + b) / 100, (a + b + 10) / 10, (a + b + 1) / 10].map(dec)); },
    () => { const a = rnd(11, 99), b = rnd(1, a - 1); return type(`${dec(a / 10)} - ${dec(b / 10)}`, dec((a - b) / 10)); },
    () => { const a = rnd(101, 899), b = rnd(1, 99); return type(`${dec(a / 100)} + ${dec(b / 10)}`, dec((a + 10 * b) / 100), t('Komma unter Komma schreiben', 'Записывай запятую под запятой')); },
    () => { const n = rnd(2, 9), [de, ru, part] = pick(PARTS), a = rnd(2, 9); return fill(t(`Schreibe als Zahl mit Komma: ${n} Ganze und ${a} ${de}`, `Запиши десятичной дробью: ${ruN(n, WHOLE)} ${ruN(a, ru)}`), dec(n + a / part)); },
    () => {
        const n = rnd(0, 9), a = rnd(1, 9), b = rnd(1, 9), [x, y] = pick([[n + a / 10, n + b / 100], [n + a / 10 + b / 100, n + (a === 9 ? 1 : a + 1) / 10]]), more = coin();
        return choice(t(`Was ist ${more ? 'größer' : 'kleiner'}: ${dec(x)} oder ${dec(y)}?`, `Что ${more ? 'больше' : 'меньше'}: ${dec(x)} или ${dec(y)}?`), dec(more ? Math.max(x, y) : Math.min(x, y)), [dec(more ? Math.min(x, y) : Math.max(x, y)), t('Gleich', 'Равны')]);
    },
    () => { const a = rnd(11, 999), k = pick([10, 100]), x = a / 100; return type(`${dec(x)} × ${k}`, dec(x * k), t('Das Komma rückt nach rechts', 'Запятая сдвигается вправо')); },
    () => { const [n, a, b] = [rnd(0, 9), ...several(2, () => rnd(1, 9))]; return inOrder(t('Sortiere von klein nach groß', 'Расположи числа от меньшего к большему'), [n + a / 100, n + a / 10, n + b / 10, n + 1 + b / 100].sort((x, y) => x - y).map(dec)); },
];

const area: Form = () => { const [a, b] = several(2, () => rnd(2, 20)); return fill(t(`Fläche eines Rechtecks mit ${a} cm und ${b} cm?`, `Площадь прямоугольника со сторонами ${a} см и ${b} см?`), a * b, t('___ cm²', '___ см²'), { hint: `${a} × ${b} = ${a * b}` }); };
const squareArea: Form = () => { const a = rnd(2, 20); return number(t(`Fläche eines Quadrats mit ${a} cm Seite?`, `Площадь квадрата со стороной ${a} см?`), a * a, { mistakes: [4 * a, 2 * a, a * (a + 1)], as: CM2, min: 1 }); };
const around: Form = () => { const [a, b] = several(2, () => rnd(2, 40)); return fill(t(`Umfang eines Rechtecks mit ${a} cm und ${b} cm?`, `Периметр прямоугольника со сторонами ${a} см и ${b} см?`), 2 * (a + b), t('___ cm', '___ см'), { hint: `2 × (${a} + ${b}) = ${2 * (a + b)}` }); };
const cube: Form = () => { const a = rnd(2, 10); return number(t(`Volumen eines Würfels mit ${a} cm Kantenlänge?`, `Чему равен объём куба с ребром ${a} см?`), a ** 3, { mistakes: [a * a, 6 * a * a, 3 * a], as: n => unit(n, 'cm³', 'см³'), min: 1, hint: `${a} × ${a} × ${a} = ${a ** 3}` }); };
const box: Form = () => { const [a, b, c] = [rnd(2, 10), rnd(2, 10), rnd(2, 10)]; return fill(t(`Volumen eines Quaders mit ${a} cm, ${b} cm und ${c} cm?`, `Объём прямоугольного параллелепипеда со сторонами ${a} см, ${b} см и ${c} см?`), a * b * c, t('___ cm³', '___ см³'), { hint: `${a} × ${b} × ${c} = ${a * b * c}` }); };
const otherSide: Form = () => { const [a, b] = several(2, () => rnd(3, 15)); return fill(t(`Ein Rechteck hat ${a * b} cm² Fläche. Eine Seite ist ${a} cm lang. Wie lang ist die andere?`, `Площадь прямоугольника ${a * b} см². Одна сторона ${a} см. Какова другая?`), b, t('___ cm', '___ см'), { hint: `${a * b} ÷ ${a} = ${b}` }); };

const METRES: Forms3 = ['метр', 'метра', 'метров'];
const snailDay = (h: number, up: number, down: number) => { let at = 0; for (let day = 1; ; day++) { at += up; if (at >= h) return day; at -= down; } };
const snail: Form = () => {
    const down = rnd(1, 3), up = down + rnd(1, 3), h = up + rnd(3, 15), day = snailDay(h, up, down);
    return number(t(`Eine Schnecke kriecht einen ${h} m hohen Mast hinauf: am Tag ${up} m hoch, nachts ${down} m runter. Am wievielten Tag ist sie oben?`, `Улитка ползёт на столб высотой ${h} м. Днём поднимается на ${ruN(up, METRES)}, а ночью спускается на ${ruN(down, METRES)}. На какой день она доберётся до вершины?`), day, { mistakes: [Math.ceil(h / (up - down)), day + 1, day - 1], min: 1, hint: t('Überlege den letzten Tag', 'Подумай, что случится в последний день') });
};
const brick: Form = () => { const a = rnd(1, 15); return fill(t(`Ein Ziegel wiegt ${a} kg und noch einen halben Ziegel. Wie viel wiegt er?`, `Кирпич весит ${a} кг и ещё полкирпича. Сколько весит кирпич?`), 2 * a, t('___ kg', '___ кг'), { hint: t(`Der halbe Ziegel wiegt ${a} kg`, `Половина кирпича весит ${a} кг`) }); };
const older: Form = () => {
    const [a, b] = sample(PEOPLE, 2), x = rnd(4, 14), k = pick([2, 3]);
    return fill(t(`${a.de} und ${b.de} sind zusammen ${(k + 1) * x} Jahre alt. ${a.de} ist ${k}-mal so alt wie ${b.de}. Wie alt ist ${b.de}?`, `${a.to} и ${b.to} вместе ${ruN((k + 1) * x, ['год', 'года', 'лет'])}. ${a.ru} в ${k} раза старше, чем ${b.ru}. Сколько лет ${b.to}?`), x, '___', { hint: `${(k + 1) * x} ÷ ${k + 1} = ${x}` });
};
const sumDifference: Form = () => { const [a, b] = several(2, () => rnd(3, 40)).sort((x, y) => y - x); return fill(t(`Zwei Zahlen sind zusammen ${a + b}. Ihr Unterschied ist ${a - b}. Wie heißt die größere Zahl?`, `Сумма двух чисел ${a + b}, а разность ${a - b}. Чему равно большее число?`), a, '___', { hint: `(${a + b} + ${a - b}) ÷ 2` }); };
const pages: Form = () => { const n = rnd(12, 60); return number(t(`Ein Buch hat ${n} Seiten. Wie viele Ziffern braucht man, um alle Seiten ab 1 zu nummerieren?`, `В книге ${n} стр. Сколько цифр нужно, чтобы пронумеровать все страницы, начиная с 1?`), 9 + 2 * (n - 9), { mistakes: [n, 2 * n], hint: t('Die Seiten 1 bis 9 haben eine Ziffer, alle anderen zwei', 'У страниц с 1 по 9 одна цифра, у остальных две') }); };
const coins: Form = () => { const a = rnd(2, 9), b = rnd(2, 9); return fill(t(`${a + b} Münzen, nur 2-Euro- und 1-Euro-Stücke, sind zusammen ${2 * a + b} Euro. Wie viele 2-Euro-Stücke sind es?`, `${ruN(a + b, ['монета', 'монеты', 'монет'])} по 2 евро и по 1 евро — всего ${2 * a + b} евро. Сколько монет по 2 евро?`), a, '___', { hint: t(`Nur 1-Euro-Stücke wären ${a + b} Euro`, `Если бы все были по 1 евро, вышло бы ${a + b} евро`) }); };

/* ================= Class 6 ================= */
const signed: Form[] = [
    () => { const a = nonZero(-20, 20), b = -rnd(1, 20); return type(`${a} + (${b})`, a + b); },
    () => { const a = nonZero(-20, 20), b = -rnd(1, 20); return type(`${a} - (${b})`, a - b, `${a} - (${b}) = ${a} + ${-b}`); },
    () => { const a = -rnd(1, 30), b = rnd(1, 40); return type(`${a} + ${b}`, a + b); },
    () => { const a = rnd(-15, 15), b = rnd(Math.max(1, a + 1), 30); return sum(`${a} - ${b}`, a - b, { mistakes: [b - a, a + b], min: -99 }); },
    () => { const [a, b] = several(2, () => rnd(-30, 5)), more = coin(); return choice(t(`Was ist ${more ? 'größer' : 'kleiner'}: ${a} oder ${b}?`, `Что ${more ? 'больше' : 'меньше'}: ${a} или ${b}?`), String(more ? Math.max(a, b) : Math.min(a, b)), [String(more ? Math.min(a, b) : Math.max(a, b)), t('Gleich', 'Равны')]); },
    () => { const a = rnd(-15, 5), d = rnd(2, 15), up = coin(); return number(up ? t(`Es sind ${a} °C. Es wird ${d} Grad wärmer. Wie viel °C sind es dann?`, `На улице ${a} °C. Потеплело на ${d}°. Сколько °C стало?`) : t(`Es sind ${a} °C. Es wird ${d} Grad kälter. Wie viel °C sind es dann?`, `На улице ${a} °C. Похолодало на ${d}°. Сколько °C стало?`), up ? a + d : a - d, { mistakes: [up ? a - d : a + d, -(a + d)], min: -99 }); },
    () => inOrder(t('Sortiere von klein nach groß', 'Расположи числа от меньшего к большему'), several(4, () => rnd(-20, 10)).sort((a, b) => a - b).map(String)),
];
const signedTimes: Form[] = [
    () => { const a = nonZero(-12, 12), b = -rnd(2, 12); return type(`${a} × (${b})`, a * b); },
    () => { const a = -rnd(2, 12), b = rnd(2, 12); return type(`${a} × ${b}`, a * b); },
    () => { const q = nonZero(-12, 12), b = -rnd(2, 12); return type(`${q * b} ÷ (${b})`, q); },
    () => { const q = -rnd(2, 12), b = rnd(2, 12); return sum(`${q * b} ÷ ${b}`, q, { mistakes: [-q], min: -99 }); },
    () => { const a = nonZero(-9, 9), b = -rnd(2, 9), right = coin(); return isTrue(`${a} × (${b}) = ${right ? a * b : -a * b}`, right, { hint: t('Gleiche Vorzeichen: plus. Verschiedene: minus.', 'Одинаковые знаки — плюс, разные — минус.') }); },
    () => { const [a, b, c] = [-rnd(2, 5), nonZero(-5, 5), -rnd(1, 5)]; return type(`${a} × ${par(b)} × (${c})`, a * b * c); },
];

const proportion: Form = () => { const [a, b] = proper(9), k = rnd(2, 8), up = coin(); return up ? fill(`x/${b * k} = ${a}/${b}. x = ?`, a * k, '___', { hint: `x = ${b * k} × ${a} ÷ ${b}` }) : fill(`x/${b} = ${a * k}/${b * k}. x = ?`, a, '___', { hint: `x = ${b} × ${a * k} ÷ ${b * k}` }); };
const below: Form = () => { const [a, b] = proper(9), k = rnd(2, 8); return fill(`${a}/${b} = ${a * k}/x. x = ?`, b * k, '___', { hint: `x = ${b} × ${a * k} ÷ ${a}` }); };
const scale: Form = () => { const m = pick([1, 2, 5, 10, 20, 50, 100, 250, 500]), cm = rnd(2, 9); return number(t(`Maßstab 1:${m * 100}. Wie viele Meter sind ${cm} cm auf der Karte in Wirklichkeit?`, `Масштаб 1:${m * 100}. Сколько метров на местности в ${cm} см на карте?`), cm * m, { mistakes: [cm * m * 10, cm * m * 100, m], step: m, min: 1, hint: t(`1 cm sind ${m * 100} cm, also ${m} m`, `1 см — это ${m * 100} см, то есть ${m} м`) }); };
const PRICED: [string, Forms3][] = [['Hefte', ['тетрадь', 'тетради', 'тетрадей']], ['Brötchen', ['булочка', 'булочки', 'булочек']], ['Eintrittskarten', ['билет', 'билета', 'билетов']], ['Kugeln Eis', ['шарик мороженого', 'шарика мороженого', 'шариков мороженого']]];
const cost: Form = () => { const [de, ru] = pick(PRICED), [n, m] = several(2, () => rnd(2, 9)), p = rnd(2, 9); return fill(t(`${n} ${de} kosten ${n * p} Euro. Wie viel kosten ${m} ${de}?`, `${ruN(n, ru)} — ${n * p} евро. Сколько стоят ${ruN(m, ru)}?`), m * p, t('___ Euro', '___ евро'), { hint: `${n * p} ÷ ${n} × ${m}` }); };
const painters: Form = () => { const [n, m] = pick([[2, 3], [2, 4], [3, 6], [4, 6], [3, 4], [2, 6], [4, 8], [5, 10], [3, 5], [6, 8]]), k = rnd(1, 4), h = m * k / gcd(n, m); return number(t(`${n} Pumpen füllen ein Becken in ${h} Stunden. Wie viele Stunden brauchen ${m} solche Pumpen?`, `${n} насос${n < 5 ? 'а' : 'ов'} наполняют бассейн за ${h} ч. За сколько часов его наполнят ${m} таких насос${m < 5 ? 'а' : 'ов'}?`), n * h / m, { mistakes: [h * m / n], min: 1, hint: `${n} × ${h} ÷ ${m}` }); };
const ratio: Form = () => { const [a, b] = proper(7), k = rnd(2, 9); return fill(t(`Teile ${(a + b) * k} im Verhältnis ${a}:${b}. Wie groß ist der kleinere Teil?`, `Раздели ${(a + b) * k} в отношении ${a}:${b}. Чему равна меньшая часть?`), a * k, '___', { hint: `${(a + b) * k} ÷ ${a + b} = ${k}` }); };

const linear = (a: number, b: number) => `${times(a)}${b ? ` ${plus(b)}` : ''}`;
const equations: Form[] = [
    () => { const a = rnd(2, 9), x = rnd(1, 12), b = nonZero(-20, 20); return fill(`${linear(a, b)} = ${a * x + b}. x = ?`, x, '___', { hint: `${a}x = ${a * x}` }); },
    () => { const a = rnd(3, 9), c = rnd(1, a - 1), x = rnd(1, 12), b = nonZero(-20, 20), d = (a - c) * x + b; return fill(`${linear(a, b)} = ${linear(c, d)}. x = ?`, x, '___', { hint: `${times(a - c)} = ${(a - c) * x}` }); },
    () => { const a = rnd(2, 9), x = rnd(1, 12), b = nonZero(-9, 9); return fill(`${a}(x ${plus(b)}) = ${a * (x + b)}. x = ?`, x, '___', { hint: `x ${plus(b)} = ${x + b}` }); },
    () => { const a = rnd(2, 9), x = rnd(2, 12), b = nonZero(-15, 15); return number(`x/${a} ${plus(b)} = ${x + b}. x = ?`, a * x, { mistakes: [x, a * (x + 2 * b)], min: 1 }); },
    () => { const a = rnd(2, 6), x = nonZero(-9, 9), b = rnd(1, 20); return number(`${b} - ${times(a)} = ${b - a * x}. x = ?`, x, { mistakes: [-x], min: -40 }); },
    () => { const a = rnd(2, 5), x = rnd(2, 20), b = rnd(2, 20); return fill(t(`Das ${a}-Fache einer Zahl, vermindert um ${b}, ist ${a * x - b}. Wie heißt die Zahl?`, `Если число умножить на ${a} и вычесть ${b}, получится ${a * x - b}. Какое это число?`), x, '___', { hint: `${a}x - ${b} = ${a * x - b}` }); },
];

const BALLS = [['rote', 'красных', 'Rot', 'красный'], ['blaue', 'синих', 'Blau', 'синий'], ['grüne', 'зелёных', 'Grün', 'зелёный']] as const;
/** Wrong chances that are really different numbers */
const chances = (a: number, all: number, more: string[] = []) => [...more, fraction(all - a, all), fraction(a, all + 1), fraction(a + 1, all), fraction(a, all + a), fraction(a + 1, all + 1)].filter(f => f !== fraction(a, all) && f !== '1' && f !== '0');
const draw: Form = () => {
    const [x, y] = sample(BALLS, 2), a = rnd(2, 9), b = rnd(2, 9);
    return choice(t(`In einem Beutel sind ${a} ${x[0]} und ${b} ${y[0]} Kugeln. Wie groß ist die Wahrscheinlichkeit für ${x[2]}?`, `В мешке ${x[1]} шаров ${a}, ${y[1]} — ${b}. Какова вероятность достать ${x[3]}?`), fraction(a, a + b), chances(a, a + b, a === b ? [] : [fraction(a, b)].filter(f => f.includes('/'))), { hint: t(`${a} von ${a + b} Kugeln passen`, `Подходят ${a} из ${a + b}`) });
};
const dice: Form = () => {
    const n = pick([6, 8, 10, 12, 20]), k = rnd(2, n - 1), less = coin(), a = less ? k - 1 : n - k + 1;
    return choice(less ? t(`Ein Würfel hat die Zahlen 1 bis ${n}. Wie groß ist die Wahrscheinlichkeit für eine Zahl unter ${k}?`, `На гранях кубика числа от 1 до ${n}. Какова вероятность, что выпадет число меньше ${k}?`) : t(`Ein Würfel hat die Zahlen 1 bis ${n}. Wie groß ist die Wahrscheinlichkeit für ${k} oder mehr?`, `На гранях кубика числа от 1 до ${n}. Какова вероятность, что выпадет ${k} или больше?`), fraction(a, n), chances(a, n), { hint: t(`${a} von ${n} Zahlen passen`, `Подходят ${a} из ${n} чисел`) });
};
const teams: Form = () => { const n = rnd(3, 12); return number(t(`${n} Mannschaften spielen jede einmal gegen jede. Wie viele Spiele gibt es?`, `В турнире ${ruN(n, ['команда', 'команды', 'команд'])}, каждая играет с каждой один раз. Сколько всего игр?`), choose(n, 2), { mistakes: [n * (n - 1), n, 2 * n], min: 1, hint: `${n} × ${n - 1} ÷ 2` }); };
const roads: Form = () => { const a = rnd(2, 7), b = rnd(2, 7); return number(t(`Von A nach B führen ${a} Wege, von B nach C ${b} Wege. Wie viele Wege gibt es von A über B nach C?`, `Из A в B ведут ${a} дорог, из B в C — ${b}. Сколько путей из A в C через B?`.replace(/ведут ([234]) дорог/, 'ведут $1 дороги')), a * b, { mistakes: [a + b], hint: `${a} × ${b}` }); };
const flips: Form = () => { const n = rnd(2, 6); return number(t(`Eine Münze wird ${n}-mal geworfen. Wie viele verschiedene Ergebnisfolgen gibt es?`, `Монету бросают ${ruN(n, ['раз', 'раза', 'раз'])}. Сколько разных последовательностей может выпасть?`), 2 ** n, { mistakes: [2 * n, n * n], min: 1, hint: t('Bei jedem Wurf verdoppelt sich die Zahl', 'С каждым броском число удваивается') }); };
const never: Form = () => { const a = rnd(1, 9), b = rnd(a + 1, 10); return choice(t(`Etwas passiert mit der Wahrscheinlichkeit ${a}/${b}. Wie wahrscheinlich ist es, dass es nicht passiert?`, `Вероятность события ${a}/${b}. Какова вероятность, что оно не произойдёт?`), fraction(b - a, b), [fraction(a, b), fraction(b - a, b + 1), fraction(b - a, b + 2), fraction(b - a + 1, b + 3)].filter(f => f !== fraction(b - a, b)), { hint: `1 - ${a}/${b}` }); };

/* ================= Class 7 ================= */
const powers: Form[] = [
    () => { const a = rnd(2, 12), b = rnd(2, 12); return fill(`x${sup(a)} × x${sup(b)} = ?`, a + b, 'x^___', { hint: `${a} + ${b}` }); },
    () => { const b = rnd(2, 9), a = b + rnd(2, 9); return fill(`x${sup(a)} ÷ x${sup(b)} = ?`, a - b, 'x^___', { hint: `${a} - ${b}` }); },
    () => { const a = rnd(2, 9), b = rnd(2, 6); return fill(`(x${sup(a)})${sup(b)} = ?`, a * b, 'x^___', { hint: `${a} × ${b}` }); },
    () => { const a = -rnd(2, 10), b = Math.abs(a) < 5 ? rnd(2, 4) : 2; return number(`(${a})${sup(b)} = ?`, a ** b, { mistakes: [-(a ** b), a * b, -a * b], min: -1000 }); },
    () => { const a = rnd(2, 5), b = rnd(2, a === 2 ? 8 : a === 3 ? 5 : 4); return fill(`${a}${sup(b)} = ?`, a ** b); },
    () => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 6), d = rnd(2, 6); return choice(`${a}x${sup(c)} × ${b}x${sup(d)} = ?`, `${a * b}x${sup(c + d)}`, [`${a * b}x${sup(c * d === c + d ? c + d + 1 : c * d)}`, `${a + b}x${sup(c + d)}`, `${a * b + 1}x${sup(c + d)}`, `${a + b + 1}x${sup(c * d + 1)}`]); },
];
const square = (x: string, b: number, c: string | number) => `${x} ${plus(b)}x + ${c}`;
const binomials: Form[] = [
    () => { const a = nonZero(-15, 15); return a > 0 ? fill(t(`Berechne: (x + ${a})²`, `Раскрой: (x + ${a})²`), 2 * a, `x² + ___x + ${a * a}`, { hint: `2 × ${a}` }) : fill(t(`Berechne: (x - ${-a})²`, `Раскрой: (x - ${-a})²`), -2 * a, `x² - ___x + ${a * a}`, { hint: `2 × ${-a}` }); },
    () => { const a = nonZero(-12, 12); return choice(`(x ${plus(a)})² = ?`, square('x²', 2 * a, a * a), [`x² + ${a * a}`, square('x²', a, a * a), `x² ${plus(2 * a)}x - ${a * a}`, square('x²', -2 * a, a * a)]); },
    () => { const a = rnd(2, 15); return choice(`(x - ${a})(x + ${a}) = ?`, `x² - ${a * a}`, [`x² + ${a * a}`, square('x²', 2 * a, a * a), square('x²', -2 * a, a * a), `x² - ${2 * a}`].filter(w => a !== 2 || w !== 'x² - 4')); },
    () => { const k = rnd(2, 6), a = rnd(1, 9); return choice(`(${k}x + ${a})² = ?`, `${k * k}x² + ${2 * k * a}x + ${a * a}`, [`${k * k}x² + ${a * a}`, `${k * k}x² + ${k * a}x + ${a * a}`, `${2 * k}x² + ${2 * k * a}x + ${a * a}`, `${k}x² + ${2 * k * a}x + ${a * a}`].filter(w => k !== 2 || !w.startsWith('4x² + ' + 4 * a + 'x'))); },
    () => { const a = rnd(3, 15); return fill(t('Was gehört in die Lücke?', 'Что должно стоять на месте пропуска?'), a, `x² - ${a * a} = (x - ___)(x + ${a})`); },
    () => { const z = rnd(2, 9) * 10, d = rnd(1, 3); return coin() ? fill(`${z + d}² = ?`, (z + d) ** 2, '___', { hint: `(${z} + ${d})²` }) : fill(`${z - d} × ${z + d} = ?`, z * z - d * d, '___', { hint: `${z}² - ${d}²` }); },
];
const DEG = (n: number) => `${n}°`;
const angles: Form[] = [
    () => { const a = rnd(20, 110), b = rnd(15, 165 - a); return fill(t(`Ein Dreieck hat die Winkel ${a}° und ${b}°. Wie groß ist der dritte Winkel?`, `В треугольнике углы ${a}° и ${b}°. Чему равен третий угол?`), 180 - a - b, '___°', { hint: `180 - ${a} - ${b}` }); },
    () => { const a = rnd(11, 169); return number(t(`Ein Winkel ist ${a}° groß. Wie groß ist sein Nebenwinkel?`, `Угол равен ${a}°. Чему равен смежный с ним угол?`), 180 - a, { mistakes: [a, Math.abs(90 - a), 360 - a], step: 10, as: DEG, min: 1, hint: `180 - ${a}` }); },
    () => { const a = rnd(20, 85); return fill(t(`Ein gleichschenkliges Dreieck hat zwei Basiswinkel von je ${a}°. Wie groß ist der Winkel an der Spitze?`, `В равнобедренном треугольнике углы при основании по ${a}°. Чему равен угол при вершине?`), 180 - 2 * a, '___°', { hint: `180 - 2 × ${a}` }); },
    () => { const a = rnd(10, 80) * 2; return fill(t(`Ein gleichschenkliges Dreieck hat an der Spitze ${a}°. Wie groß ist jeder Basiswinkel?`, `В равнобедренном треугольнике угол при вершине ${a}°. Чему равен каждый угол при основании?`), (180 - a) / 2, '___°', { hint: `(180 - ${a}) ÷ 2` }); },
    () => { const [a, b, c] = [rnd(50, 110), rnd(50, 110), rnd(50, 110)]; return fill(t(`Ein Viereck hat die Winkel ${a}°, ${b}° und ${c}°. Wie groß ist der vierte Winkel?`, `В четырёхугольнике углы ${a}°, ${b}° и ${c}°. Чему равен четвёртый угол?`), 360 - a - b - c, '___°', { hint: `360 - ${a} - ${b} - ${c}` }); },
    () => { const n = rnd(3, 12); return number(t(`Wie groß ist die Winkelsumme in einem Vieleck mit ${n} Ecken?`, `Чему равна сумма углов многоугольника, у которого ${ruN(n, ['угол', 'угла', 'углов'])}?`), (n - 2) * 180, { mistakes: [n * 180, (n - 1) * 180], step: 180, min: 180, as: DEG, hint: `(${n} - 2) × 180` }); },
    () => { const a = rnd(10, 80); return number(t(`Ein rechtwinkliges Dreieck hat einen Winkel von ${a}°. Wie groß ist der andere spitze Winkel?`, `В прямоугольном треугольнике один острый угол ${a}°. Чему равен другой?`), 90 - a, { mistakes: [180 - a, a], step: 5, as: DEG, min: 1, hint: `90 - ${a}` }); },
];
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
const wholeMean = (count: number) => { for (;;) { const list = Array.from({ length: count }, () => rnd(1, 20)); if (Number.isInteger(mean(list)) && new Set(list).size > 1) return list; } };
const statistics: Form[] = [
    () => { const list = wholeMean(rnd(3, 5)); return fill(t(`Wie groß ist der Mittelwert von ${list.join(', ')}?`, `Чему равно среднее арифметическое чисел ${list.join(', ')}?`), mean(list), '___', { hint: `(${list.join(' + ')}) ÷ ${list.length}` }); },
    () => { const list = several(pick([5, 7]), () => rnd(1, 30)), sorted = [...list].sort((a, b) => a - b), m = sorted[(list.length - 1) / 2]; return choice(t(`Was ist der Median von ${list.join(', ')}?`, `Чему равна медиана чисел ${list.join(', ')}?`), String(m), list.map(String), { hint: t(`Sortiert: ${sorted.join(', ')}`, `По порядку: ${sorted.join(', ')}`) }); },
    () => { const n = rnd(3, 12), m = rnd(4, 40); return fill(t(`Die Summe von ${n} Zahlen ist ${n * m}. Wie groß ist der Mittelwert?`, `Сумма ${n} чисел равна ${n * m}. Чему равно среднее арифметическое?`), m, '___', { hint: `${n * m} ÷ ${n}` }); },
    () => { const list = several(rnd(4, 6), () => rnd(1, 40)); return number(t(`Wie groß ist die Spannweite von ${list.join(', ')}?`, `Чему равен размах чисел ${list.join(', ')}?`), Math.max(...list) - Math.min(...list), { mistakes: [Math.max(...list)], hint: t('Größter Wert minus kleinster Wert', 'Наибольшее число минус наименьшее') }); },
    () => { const list = wholeMean(4), last = list[3]; return fill(t(`Der Mittelwert von vier Zahlen ist ${mean(list)}. Drei davon sind ${list.slice(0, 3).join(', ')}. Wie heißt die vierte?`, `Среднее четырёх чисел равно ${mean(list)}. Три из них: ${list.slice(0, 3).join(', ')}. Чему равно четвёртое?`), last, '___', { hint: `4 × ${mean(list)} = ${4 * mean(list)}` }); },
    () => { const [a, b, c] = several(3, () => rnd(1, 20)), list = shuffle([a, a, a, b, b, c]); return choice(t(`Welcher Wert kommt am häufigsten vor: ${list.join(', ')}?`, `Какое число встречается чаще всего: ${list.join(', ')}?`), String(a), [b, c].map(String)); },
];

/* ================= Class 8 ================= */
const roots: Form[] = [
    () => { const a = rnd(2, 30); return fill(`√${a * a} = ?`, a); },
    () => { const a = rnd(2, 12), b = rnd(2, 9); return fill(`√(${a}² × ${b}²) = ?`, a * b, '___', { hint: `${a} × ${b}` }); },
    () => { const k = rnd(2, 15), n = rnd(k * k + 1, (k + 1) ** 2 - 1), both = (m: number) => t(`${m} und ${m + 1}`, `${m} и ${m + 1}`); return choice(t(`Zwischen welchen ganzen Zahlen liegt √${n}?`, `Между какими целыми числами находится √${n}?`), both(k), [both(k - 1), both(k + 1), both(k + 2)], { hint: `${k}² = ${k * k}, ${k + 1}² = ${(k + 1) ** 2}` }); },
    () => { const a = rnd(2, 12), b = rnd(2, 12), minus = coin() && a > b; return number(`√${a * a} ${minus ? '-' : '+'} √${b * b} = ?`, minus ? a - b : a + b, { mistakes: [a + b, Math.abs(a - b), a * b] }); },
    () => { const a = rnd(1, 15), b = rnd(2, 10); return choice(`√(${a * a}/${b * b}) = ?`, fraction(a, b), [fraction(a, b * b), fraction(a * a, b), fraction(a + 1, b), fraction(a, b + 1), fraction(a + b, b)].filter(f => f !== fraction(a, b))); },
    () => { const a = rnd(1, 20); return fill(`√${dec(a * a / 100)} = ?`, dec(a / 10), '___', { hint: `${dec(a / 10)} × ${dec(a / 10)} = ${dec(a * a / 100)}` }); },
];
const BARE = [2, 3, 5, 6, 7, 10, 11, 13];
const surds: Form[] = [
    () => { const m = pick(BARE), [a, b] = several(2, () => rnd(1, 6)); return fill(`√${m * a * a} × √${m * b * b} = ?`, m * a * b, '___', { hint: `√${m * m * a * a * b * b}` }); },
    () => { const m = pick(BARE), k = rnd(2, 9); return fill(t(`Ziehe die Wurzel teilweise: √${m * k * k}`, `Вынеси множитель из-под корня: √${m * k * k}`), k, `___√${m}`, { hint: `${m * k * k} = ${k * k} × ${m}` }); },
    () => { const m = pick(BARE), a = rnd(2, 9), b = rnd(1, 6); return fill(`√${m * b * b * a * a} ÷ √${m * b * b} = ?`, a, '___', { hint: `√${a * a}` }); },
    () => { const n = rnd(2, 99); return coin() ? fill(`(√${n})² = ?`, n) : (() => { const a = rnd(2, 6), m = pick(BARE); return fill(`(${a}√${m})² = ?`, a * a * m, '___', { hint: `${a * a} × ${m}` }); })(); },
    () => { const m = pick(BARE), a = rnd(2, 9), b = rnd(2, 9); return choice(`${a}√${m} + ${b}√${m} = ?`, `${a + b}√${m}`, [`${a + b}√${2 * m}`, `${a * b === a + b ? a * b + 1 : a * b}√${m}`, `${a + b + 1}√${m}`]); },
    () => { const m = pick(BARE), k = rnd(1, 6); return choice(t(`Mache den Nenner rational: ${k * m}/√${m}`, `Избавься от корня в знаменателе: ${k * m}/√${m}`), k === 1 ? `√${m}` : `${k}√${m}`, [`${k * m}√${m}`, `${k + 1}√${m}`, String(k), `√${m}/${k + 1}`], { hint: t(`Mit √${m} erweitern`, `Умножь числитель и знаменатель на √${m}`) }); },
];
const quadratic = (r: number, s: number) => { const p = -(r + s), q = r * s; return `x²${p ? ` ${p < 0 ? '-' : '+'} ${times(Math.abs(p))}` : ''}${q ? ` ${plus(q)}` : ''} = 0`; };
const solutions = () => { const r = nonZero(-9, 9); let s = nonZero(-9, 9); while (s === r || s === -r) s = nonZero(-9, 9); return [r, s] as const; };
const quadratics: Form[] = [
    () => { const [r, s] = solutions(); return fill(t(`${quadratic(r, s)}. Summe der Lösungen?`, `${quadratic(r, s)}. Сумма корней?`), r + s, '___', { hint: t('Satz von Vieta: Zahl vor x mit anderem Vorzeichen', 'Теорема Виета: число перед x с обратным знаком') }); },
    () => { const [r, s] = solutions(); return fill(t(`${quadratic(r, s)}. Produkt der Lösungen?`, `${quadratic(r, s)}. Произведение корней?`), r * s, '___', { hint: t('Satz von Vieta: die Zahl ohne x', 'Теорема Виета: свободный член') }); },
    () => { const [r, s] = solutions(), hi = Math.max(r, s); return number(t(`${quadratic(r, s)}. Wie heißt die größere Lösung?`, `${quadratic(r, s)}. Чему равен больший корень?`), hi, { mistakes: [-hi, Math.min(r, s), -Math.min(r, s)].filter(x => x !== hi), min: -30 }); },
    () => { const p = nonZero(-9, 9), q = nonZero(-9, 9), d = p * p - 4 * q; return number(t(`Diskriminante der Gleichung x² ${p < 0 ? '-' : '+'} ${times(Math.abs(p))} ${plus(q)} = 0?`, `Чему равен дискриминант уравнения x² ${p < 0 ? '-' : '+'} ${times(Math.abs(p))} ${plus(q)} = 0?`), d, { mistakes: [p * p + 4 * q, p * p - q], min: -99, hint: `${par(p)}² - 4 × ${par(q)}` }); },
    () => { const p = nonZero(-8, 8), q = coin() && p % 2 === 0 ? p * p / 4 : rnd(1, 16), d = p * p - 4 * q; return number(t(`Wie viele reelle Lösungen hat x² ${p < 0 ? '-' : '+'} ${times(Math.abs(p))} ${plus(q)} = 0?`, `Сколько действительных корней у уравнения x² ${p < 0 ? '-' : '+'} ${times(Math.abs(p))} ${plus(q)} = 0?`), d > 0 ? 2 : d === 0 ? 1 : 0, { mistakes: [0, 1, 2, 3], hint: `D = ${d}` }); },
    () => { const a = rnd(2, 15); return fill(t(`x² = ${a * a}. Wie heißt die positive Lösung?`, `x² = ${a * a}. Чему равен положительный корень?`), a); },
];
const rightAngled: Form[] = [
    () => { const [a, b, c] = triple(); return fill(t(`Katheten ${a} und ${b}. Hypotenuse = ?`, `Катеты ${a} и ${b}. Гипотенуза = ?`), c, '___', { hint: `${a}² + ${b}² = ${c * c}` }); },
    () => { const [a, b, c] = triple(); return fill(t(`Kathete ${a}, Hypotenuse ${c}. Zweite Kathete = ?`, `Катет ${a}, гипотенуза ${c}. Второй катет = ?`), b, '___', { hint: `${c}² - ${a}² = ${b * b}` }); },
    () => { const a = rnd(2, 40); return coin() ? number(t(`In einem rechtwinkligen Dreieck ist die Hypotenuse ${2 * a} lang. Wie lang ist die Kathete gegenüber von 30°?`, `В прямоугольном треугольнике гипотенуза ${2 * a}. Чему равен катет напротив угла 30°?`), a, { mistakes: [2 * a, a + 2], min: 1, hint: t('Sie ist halb so lang wie die Hypotenuse', 'Он вдвое меньше гипотенузы') }) : number(t(`In einem rechtwinkligen Dreieck liegt eine Kathete der Länge ${a} gegenüber von 30°. Wie lang ist die Hypotenuse?`, `В прямоугольном треугольнике катет напротив угла 30° равен ${a}. Чему равна гипотенуза?`), 2 * a, { mistakes: [a, 3 * a], min: 1 }); },
    () => { const [a, b, c] = triple(), right = coin(), z = right ? c : c + pick([-1, 1]); return isTrue(t(`Ein Dreieck mit den Seiten ${a}, ${b} und ${z} ist rechtwinklig`, `Треугольник со сторонами ${a}, ${b} и ${z} — прямоугольный`), right, { hint: `${a}² + ${b}² = ${a * a + b * b}, ${z}² = ${z * z}` }); },
    () => { const [a, b, c] = triple(); return fill(t(`Eine ${c} m lange Leiter lehnt an einer Hauswand. Unten steht sie ${a} m von der Wand weg. Wie hoch reicht sie?`, `Лестница длиной ${c} м прислонена к стене. Её низ в ${a} м от стены. На какой высоте верх лестницы?`), b, t('___ m', '___ м'), { hint: `${c}² - ${a}² = ${b * b}` }); },
    () => { const [a, b, c] = triple(); return number(t(`Ein Rechteck ist ${a} cm breit und ${b} cm lang. Wie lang ist die Diagonale?`, `Стороны прямоугольника ${a} см и ${b} см. Чему равна диагональ?`), c, { mistakes: [a + b, c + 2], min: 1, as: n => unit(n, 'cm', 'см') }); },
];

const fractionPairs: Form = () => match(t('Verbinde gleich große Zahlen', 'Соедини равные числа'), sample([['1/2', '0,5'], ['1/4', '0,25'], ['3/4', '0,75'], ['1/5', '0,2'], ['1/10', '0,1'], ['2/5', '0,4'], ['3/10', '0,3'], ['3/5', '0,6']] as const, 3));

export const grade5to8: Record<string, Form[]> = {
    'g5-fr-1': [whichFraction, whichFraction, realFraction, plusFraction(5, 9), oneMinus, equalTo, extend, partOf],
    'g5-fr-2': [plusFraction(9, 20), minusFraction(9, 20), fractionChoice, fractionGap, oneMinus, mixedNumber],
    'g5-dec-1': [...decimals, fractionPairs],
    'g5-geo-1': [area, squareArea, around, cube, box, otherSide],
    'g5-log-1': [snail, brick, older, sumDifference, pages, coins],
    'g6-neg-1': signed,
    'g6-neg-2': signedTimes,
    'g6-prop-1': [proportion, below, scale, cost, painters, ratio],
    'g6-eq-1': equations,
    'g6-log-1': [draw, draw, dice, teams, roads, flips, never],
    'g7-alg-1': powers,
    'g7-alg-2': binomials,
    'g7-geo-1': angles,
    'g7-st-1': statistics,
    'g8-root-1': roots,
    'g8-root-2': surds,
    'g8-qu-1': quadratics,
    'g8-pyth-1': rightAngled,
};
