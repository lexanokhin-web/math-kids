import { inWords } from '../../../utils/numberWords';
import { pick, rnd, sample, shuffle } from '../../../quiz/core';
import { PEOPLE, THINGS, big, choice, coin, deBig, fill, gap, gapFill, inOrder, isTrue, number, ru3, ruBig, ruN, several, sortUp, sum, sumFill, sumPairs, sumTrue, t, unit, type Form, type Forms3 } from './tools';

const CONVERT = t('Rechne um', 'Переведи');
const convert = (de: string, ru: string, value: number) => fill(CONVERT, value, t(de, ru));
/** The row of numbers that a child has to continue */
const next = (list: number[], hint: ReturnType<typeof t>) => number(t(`Setze fort: ${list.slice(0, -1).join(', ')}, ?`, `Продолжи: ${list.slice(0, -1).join(', ')}, ?`), list[list.length - 1], { mistakes: [list[list.length - 2] + 1], hint });
const line = (from: number, step: number, count = 5) => Array.from({ length: count }, (_, i) => from + i * step);

/* ================= Class 2 ================= */
/** Two-digit numbers whose ones stay below ten, or go over it */
const easyPlus = () => { const a = rnd(1, 7), b = rnd(1, 8 - a), x = rnd(0, 9), y = rnd(0, 9 - x); return [10 * a + x, 10 * b + y] as const; };
const overPlus = () => { const x = rnd(2, 9), y = rnd(11 - x, 9), a = rnd(1, 7), b = rnd(0, 8 - a); return [10 * a + x, 10 * b + y] as const; };
const easyMinus = () => { const [a, b] = easyPlus(); return [a + b, b] as const; };
const tens = () => { const a = rnd(1, 8); return [10 * a, 10 * rnd(1, 9 - a)] as const; };
const TENS_OFF = [-10, -2, -1, 1, 2, 10];

const placeTens: Form = () => { const n = rnd(12, 99), z = coin(); return number(t(`Wie viele ${z ? 'Zehner' : 'Einer'} hat die Zahl ${n}?`, `Сколько ${z ? 'десятков' : 'единиц'} в числе ${n}?`), z ? Math.floor(n / 10) : n % 10, { mistakes: [z ? n % 10 : Math.floor(n / 10)] }); };
const D10: Forms3 = ['десяток', 'десятка', 'десятков'], ONES: Forms3 = ['единица', 'единицы', 'единиц'];
const build: Form = () => { const z = rnd(2, 9), e = rnd(2, 9); return number(t(`${z} Zehner und ${e} Einer – welche Zahl?`, `${ruN(z, D10)} и ${ruN(e, ONES)} — какое число?`), 10 * z + e, { mistakes: [10 * e + z, 10 * z, z + e] }); };

const products = (of: number[], most = 10) => () => { const a = pick(of), b = rnd(2, most); return coin() ? [a, b] as const : [b, a] as const; };
const small = products([2, 3]);
const again = (n: number, count: number) => Array<number>(count).fill(n).join(' + ');
const sameAs: Form = () => {
    const [a, b] = several(2, () => rnd(2, 6));
    return choice(t(`${a} × ${b} ist das Gleiche wie …`, `${a} × ${b} — это то же самое, что…`), t(again(b, a), again(a, b)), [`${a} + ${b}`, again(b, a + 1), again(a, b + 1)]);
};
const asTimes: Form = () => { const a = rnd(2, 9), n = rnd(3, 5); return fill(t('Schreibe als Malaufgabe', 'Запиши умножением'), a, `${again(a, n)} = ___ × ${n}`); };
const plates: Form = () => {
    const x = pick(THINGS), n = rnd(2, 5), m = rnd(2, 5);
    return number(t(`Auf jedem der ${n} Teller liegen ${m} ${x.de}. Wie viele ${x.de} sind es zusammen?`, `На каждой из ${n} тарелок лежит по ${ruN(m, x.ru)}. Сколько всего ${x.ru[2]}?`), n * m, { mistakes: [n + m, n * m + m], hint: `${n} × ${m} = ${n * m}` });
};

const longer: Form = () => {
    const list = shuffle([[rnd(20, 99), 'cm', 'см', 1], [rnd(2, 19), 'dm', 'дм', 10], [rnd(1, 3), 'm', 'м', 100]] as const).map(([n, de, ru, cm]) => ({ text: unit(n, de, ru), cm: n * cm }));
    const long = coin(), best = list.reduce((a, b) => (a.cm > b.cm === long ? a : b));
    // Two of the same length: take a clear case instead
    if (new Set(list.map(x => x.cm)).size < 3) return longer();
    return choice(t(`Was ist am ${long ? 'längsten' : 'kürzesten'}?`, `Что самое ${long ? 'длинное' : 'короткое'}?`), best.text, list.map(x => x.text), { byOptions: true, twin: `length ${best.text.de}` });
};
const ribbon: Form = () => { const n = rnd(1, 19) * 5; return number(t(`Ein Band ist 1 m lang. ${n} cm werden abgeschnitten. Wie viele cm bleiben?`, `Лента длиной 1 м. От неё отрезали ${n} см. Сколько см осталось?`), 100 - n, { mistakes: [110 - n, 90 - n], step: 5, min: 1, hint: t('1 m = 100 cm', '1 м = 100 см') }); };

const clock = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const clockChoice = (q: ReturnType<typeof t>, end: number, mistakes: number[]) => choice(q, clock(end), sample([...mistakes, end + 5, end - 5, end + 10, end - 10], 6).filter(m => m > 0 && m < 1440 && m !== end).map(clock));
const film: Form = () => { const from = rnd(9, 19) * 60 + rnd(0, 5) * 10, long = rnd(2, 10) * 5; return clockChoice(t(`Ein Film beginnt um ${clock(from)} und dauert ${long} Minuten. Wann endet er?`, `Мультфильм начался в ${clock(from)} и шёл ${long} минут. Когда он закончился?`), from + long, [from + long + 60]); };
const later: Form = () => { const from = rnd(7, 20) * 60 + rnd(0, 11) * 5, long = rnd(1, 9) * 5; return clockChoice(t(`Es ist ${clock(from)}. Wie spät ist es in ${long} Minuten?`, `Сейчас ${clock(from)}. Сколько времени будет через ${long} минут?`), from + long, [from + long + 60, from - long]); };
const earlier: Form = () => { const from = rnd(7, 20) * 60 + rnd(0, 11) * 5, long = rnd(1, 9) * 5; return clockChoice(t(`Es ist ${clock(from)}. Wie spät war es vor ${long} Minuten?`, `Сейчас ${clock(from)}. Сколько времени было ${long} минут назад?`), from - long, [from - long - 60, from + long]); };
const howLong: Form = () => { const from = rnd(7, 20) * 60 + rnd(0, 5) * 5, long = rnd(1, 7) * 5; return number(t(`Wie viele Minuten sind es von ${clock(from)} bis ${clock(from + long)}?`, `Сколько минут пройдёт с ${clock(from)} до ${clock(from + long)}?`), long, { step: 5, min: 5 }); };
const inHours: Form = () => { const h = rnd(1, 20), n = rnd(2, 23 - h > 9 ? 9 : 23 - h); return number(t(`Es ist ${h} Uhr. Wie viel Uhr ist es in ${n} Stunden?`, `Сейчас ${h} ч. Который час будет через ${n} ч?`), h + n, { mistakes: [Math.abs(h - n)], min: 1 }); };
const minutes: Form = () => { const h = rnd(1, 5), m = rnd(0, 11) * 5; return m ? convert(`${h} h ${m} min = ___ min`, `${h} ч ${m} мин = ___ мин`, 60 * h + m) : convert(`${h} h = ___ min`, `${h} ч = ___ мин`, 60 * h); };

const legs: Form = () => {
    const LEGS = [['Spinnen', 'пауков', 8], ['Käfer', 'жуков', 6], ['Hunde', 'собак', 4], ['Hühner', 'кур', 2], ['Pferde', 'лошадей', 4], ['Bienen', 'пчёл', 6]] as const;
    const [a, b] = sample(LEGS, 2), n = rnd(2, 4), m = rnd(2, 4);
    if (coin()) return number(t(`Wie viele Beine haben ${n} ${a[0]}?`, `Сколько ног у ${n} ${a[1]}?`), n * a[2], { mistakes: [n + a[2], (n + 1) * a[2]], hint: `${n} × ${a[2]} = ${n * a[2]}` });
    return number(t(`Wie viele Beine haben ${n} ${a[0]} und ${m} ${b[0]} zusammen?`, `Сколько всего ног у ${n} ${a[1]} и ${m} ${b[1]}?`), n * a[2] + m * b[2], { mistakes: [n * a[2], m * b[2]], hint: `${n} × ${a[2]} + ${m} × ${b[2]} = ${n * a[2] + m * b[2]}` });
};
const BROTHERS: Forms3 = ['брат', 'брата', 'братьев'], SISTERS: Forms3 = ['сестра', 'сестры', 'сестёр'];
const siblings: Form = () => {
    const n = rnd(2, 7), boys = coin();
    return number(boys ? t(`${n} Brüder haben jeweils eine Schwester. Wie viele Kinder hat die Familie?`, `В семье ${ruN(n, BROTHERS)}. У каждого брата есть одна сестра. Сколько всего детей в семье?`) : t(`${n} Schwestern haben jeweils einen Bruder. Wie viele Kinder hat die Familie?`, `В семье ${ruN(n, SISTERS)}. У каждой сестры есть один брат. Сколько всего детей в семье?`), n + 1, {
        mistakes: [2 * n, n], hint: boys ? t('Es ist dieselbe Schwester für alle Brüder', 'Сестра одна на всех братьев') : t('Es ist derselbe Bruder für alle Schwestern', 'Брат один на всех сестёр'),
    });
};
const queue: Form = () => {
    const p = pick(PEOPLE), a = rnd(2, 9), b = rnd(2, 9);
    return number(t(`${p.de} steht in einer Reihe: von vorn an ${a}. Stelle, von hinten an ${b}. Stelle. Wie viele Kinder stehen in der Reihe?`, `${p.ru} стоит в ряду: спереди ${p.she ? `${a}-я` : `${a}-й`}, а сзади ${p.she ? `${b}-я` : `${b}-й`}. Сколько детей в ряду?`), a + b - 1, { mistakes: [a + b, a + b + 1], hint: t(`${p.de} darf nur einmal gezählt werden!`, `${p.ru} считается только один раз!`) });
};
const YEARS: Forms3 = ['год', 'года', 'лет'];
const ages: Form = () => {
    const [a, b] = sample(PEOPLE, 2), n = rnd(5, 12), d = rnd(2, 5), later = rnd(2, 5);
    return number(t(`${a.de} ist ${n} Jahre alt, ${b.de} ist ${d} Jahre älter. Wie alt ist ${b.de} in ${later} Jahren?`, `${a.to} ${ruN(n, YEARS)}, ${b.ru} на ${ruN(d, YEARS)} старше. Сколько лет будет ${b.to} через ${ruN(later, YEARS)}?`), n + d + later, { mistakes: [n + d, n + later], hint: `${n} + ${d} + ${later} = ${n + d + later}` });
};
const orderRow: Form = () => {
    const d = pick([2, 3, 4, 5, 10, -2, -3, -5]), list = line(d < 0 ? rnd(-6 * d, 50) : rnd(0, 20), d, 6);
    return inOrder(t(`Setze die Zahlenreihe fort: ${list.slice(0, 3).join(', ')}…`, `Продолжи ряд чисел: ${list.slice(0, 3).join(', ')}…`), list.slice(3).map(String));
};
const stepRow: Form = () => { const d = pick([3, 4, 5, 6, 7, 8, -3, -4, -5]); return next(line(d < 0 ? rnd(-4 * d, 60) : rnd(0, 30), d), t(`Immer ${d < 0 ? '' : '+'}${d}`, `Каждый раз ${d < 0 ? '' : '+'}${d}`)); };
const doubling: Form = () => { const from = rnd(1, 6); return next([1, 2, 4, 8, 16].map(n => n * from), t('Jede Zahl ist doppelt so groß', 'Каждое число вдвое больше')); };

/* ================= Class 3 ================= */
const table = (of: number[]): Form[] => {
    const make = products(of);
    return [
        () => { const [a, b] = make(); return sum(`${a} × ${b}`, a * b, { mistakes: [a * (b + 1), a * (b - 1), (a + 1) * b] }); },
        () => { const [a, b] = make(); return sumFill(`${a} × ${b}`, a * b); },
        () => { const [a, b] = make(); return gap(`? × ${b} = ${a * b}`, a, { min: 1 }); },
        () => { const [a, b] = make(); return sum(`${a * b} ÷ ${a}`, b, { min: 1 }); },
        () => { const [a, b] = make(); return sumTrue(`${a} × ${b}`, a * b, [a, -a, b, -b, 1, -1]); },
        () => sumPairs(() => { const [a, b] = make(); return [`${a} × ${b}`, a * b]; }),
    ];
};
const HUNDREDS: Forms3 = ['сотни', 'сотен', 'сотен'], TENS: Forms3 = ['десятка', 'десятков', 'десятков'], UNITS: Forms3 = ['единицы', 'единиц', 'единиц'];
const hundreds: Form = () => {
    const [h, z, e] = several(3, () => rnd(2, 9));
    return number(t(`Welche Zahl hat ${h} Hunderter, ${z} Zehner und ${e} Einer?`, `Какое число состоит из ${ruN(h, HUNDREDS)}, ${ruN(z, TENS)} и ${ruN(e, UNITS)}?`), 100 * h + 10 * z + e, { mistakes: shuffle([100 * h + 10 * e + z, 100 * z + 10 * h + e, 100 * e + 10 * z + h]), step: 10 });
};
const allTens: Form = () => { const n = rnd(11, 99); return fill(t(`Wie viele Zehner stecken insgesamt in ${n * 10}?`, `Сколько всего десятков в числе ${n * 10}?`), n, t('___ Zehner', '___ дес.')); };
const digitOf: Form = () => {
    const [h, z, e] = several(3, () => rnd(1, 9)), [i, de, ru] = pick([[0, 'Hunderter', 'сотен'], [1, 'Zehner', 'десятков'], [2, 'Einer', 'единиц']] as const), all = [h, z, e];
    return choice(t(`Welche Ziffer steht an der ${de}-Stelle in ${h}${z}${e}?`, `Какая цифра стоит в разряде ${ru} в числе ${h}${z}${e}?`), String(all[i]), [...all, all[i] === 9 ? 8 : all[i] + 1].map(String));
};
const mixedUp: Form = () => { const [a, b, c] = several(3, () => rnd(1, 9)); return sortUp([[a, b, c], [a, c, b], [b, a, c], [c, b, a]].map(([x, y, z]) => 100 * x + 10 * y + z)); };
const neighbour: Form = () => { const n = rnd(1, 9) * 100 + pick([0, 9, 10, 90, 99, rnd(1, 98)]), up = coin(); return fill(up ? t(`Welche Zahl kommt nach ${n}?`, `Какое число идёт после ${n}?`) : t(`Welche Zahl steht vor ${n}?`, `Какое число стоит перед ${n}?`), up ? n + 1 : n - 1); };
const written = () => { const a = rnd(101, 700); return [a, rnd(101, 999 - a)] as const; };
const roundly = () => { const a = rnd(11, 80); return [a * 10, rnd(5, 99 - a) * 10] as const; };

const CM = 'cm', SM = 'см';
const cm = (n: number) => unit(n, CM, SM);
const square: Form = () => { const a = rnd(2, 30); return number(t(`Der Umfang eines Quadrats mit ${a} cm Seite ist …`, `Периметр квадрата со стороной ${a} см равен…`), 4 * a, { mistakes: [2 * a, a * a, 3 * a], as: cm, min: 1, hint: `4 × ${a} = ${4 * a}` }); };
const rectangle: Form = () => { const [a, b] = several(2, () => rnd(2, 25)); return fill(t(`Wie groß ist der Umfang eines Rechtecks mit ${a} cm und ${b} cm?`, `Чему равен периметр прямоугольника со сторонами ${a} см и ${b} см?`), 2 * (a + b), t('___ cm', '___ см'), { hint: `2 × (${a} + ${b}) = ${2 * (a + b)}` }); };
const threeSides = () => { for (;;) { const a = rnd(3, 15), b = rnd(3, 15), c = rnd(3, 15); if (a + b > c && a + c > b && b + c > a) return [a, b, c]; } };
const triangle: Form = () => { const [a, b, c] = threeSides(); return number(t(`Ein Dreieck hat die Seiten ${a} cm, ${b} cm und ${c} cm. Wie groß ist der Umfang?`, `Стороны треугольника ${a} см, ${b} см и ${c} см. Чему равен периметр?`), a + b + c, { mistakes: [a + b, b + c], as: cm, min: 1 }); };
const sideOf: Form = () => {
    const [n, de, ru] = pick([[4, 'Ein Quadrat', 'квадрата'], [3, 'Ein Dreieck mit gleich langen Seiten', 'треугольника с равными сторонами']] as const), a = rnd(2, 20);
    return fill(t(`${de} hat ${n * a} cm Umfang. Wie lang ist eine Seite?`, `Периметр ${ru} равен ${n * a} см. Какова длина одной стороны?`), a, t('___ cm', '___ см'), { hint: `${n * a} ÷ ${n} = ${a}` });
};
const squareTrue: Form = () => { const a = rnd(2, 20), right = coin(), says = right ? 4 * a : pick([2 * a, 3 * a, 4 * a + 2]); return isTrue(t(`Ein Quadrat mit ${a} cm Seite hat ${says} cm Umfang`, `У квадрата со стороной ${a} см периметр ${says} см`), right, right ? {} : { hint: `4 × ${a} = ${4 * a}` }); };

const sawCorner: Form = () => {
    const n = rnd(3, 9), CORNERS: Forms3 = ['угол', 'угла', 'углов'];
    return number(t(`Eine Tischplatte hat ${n} Ecken. Eine Ecke wird gerade abgesägt. Wie viele Ecken hat sie jetzt?`, `У крышки стола ${ruN(n, CORNERS)}. Один угол отпилили по прямой. Сколько углов стало?`), n + 1, { mistakes: [n - 1, n], hint: t('Versuch es zu malen!', 'Попробуй нарисовать!') });
};
const horses: Form = () => { const n = rnd(2, 4), km = n * rnd(2, 9); return number(t(`${n} Pferde ziehen zusammen einen Wagen ${km} km weit. Wie viele km läuft jedes Pferd?`, `${n} лошади вместе везут повозку ${km} км. Сколько км пробежит каждая лошадь?`), km, { mistakes: [km / n, km * n], min: 1, hint: t('Alle Pferde laufen den ganzen Weg', 'Все лошади проходят весь путь') }); };
const eggs: Form = () => {
    const n = rnd(2, 9), min = rnd(4, 10), EGGS: Forms3 = ['яйцо', 'яйца', 'яиц'];
    return number(t(`Ein Ei kocht ${min} Minuten. Wie viele Minuten kochen ${n} Eier zusammen in einem Topf?`, `Одно яйцо варится ${min} мин. Сколько минут варятся ${ruN(n, EGGS)} вместе в одной кастрюле?`), min, { mistakes: [n * min, n + min], min: 1, hint: t('Alle Eier kochen gleichzeitig', 'Все яйца варятся одновременно') });
};
const PIECES: Forms3 = ['кусок', 'куска', 'кусков'];
const saw: Form = () => { const n = rnd(3, 12); return number(t(`Ein Baumstamm soll in ${n} Stücke zersägt werden. Wie oft muss man sägen?`, `Бревно надо распилить на ${ruN(n, PIECES)}. Сколько распилов нужно сделать?`), n - 1, { mistakes: [n, n + 1], hint: t('Zwei Stücke: ein Schnitt', 'Два куска — один распил') }); };
const sawTime: Form = () => {
    const n = rnd(3, 8), min = rnd(2, 6);
    return number(t(`Ein Schnitt durch einen Baumstamm dauert ${min} Minuten. Wie viele Minuten dauert es, ihn in ${n} Stücke zu zersägen?`, `Один распил бревна занимает ${min} мин. За сколько минут его распилят на ${ruN(n, PIECES)}?`), (n - 1) * min, { mistakes: [n * min, (n + 1) * min], hint: `${n - 1} × ${min} = ${(n - 1) * min}` });
};
const TREES: Forms3 = ['дерево', 'дерева', 'деревьев'];
const trees: Form = () => {
    const n = rnd(3, 12), m = rnd(2, 6);
    return number(t(`${n} Bäume stehen in einer Reihe, immer ${m} m auseinander. Wie viele Meter sind es vom ersten bis zum letzten Baum?`, `В ряд растут ${ruN(n, TREES)}, между соседними ${m} м. Сколько метров от первого дерева до последнего?`), (n - 1) * m, { mistakes: [n * m, (n + 1) * m], hint: t(`Zwischen ${n} Bäumen gibt es ${n - 1} Lücken`, `Между ${n} деревьями промежутков: ${n - 1}`) });
};
const farm: Form = () => {
    const a = rnd(2, 8), b = rnd(2, 8), HEADS: Forms3 = ['голова', 'головы', 'голов'], LEGS: Forms3 = ['нога', 'ноги', 'ног'];
    return number(t(`Auf der Wiese sind Hühner und Hasen. Zusammen haben sie ${a + b} Köpfe und ${4 * a + 2 * b} Beine. Wie viele Hasen sind es?`, `На лугу куры и кролики. Всего у них ${ruN(a + b, HEADS)} и ${ruN(4 * a + 2 * b, LEGS)}. Сколько там кроликов?`), a, {
        mistakes: [b], min: 1, hint: t(`Mit 2 Beinen pro Tier wären es ${2 * (a + b)} Beine. Der Rest gehört den Hasen.`, `Если у всех по 2 ноги, будет ${2 * (a + b)}. Остальные ноги — у кроликов.`),
    });
};

/* ================= Class 4 ================= */
const deWords = (n: number) => { const th = Math.floor(n / 1000), rest = n % 1000; return (th ? inWords(th).replace(/eins$/, 'ein') + 'tausend' : '') + (rest ? inWords(rest) : ''); };
const RU1 = ' один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'.split(' ');
const RU10 = '  двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто'.split(' '), RU100 = ' сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот'.split(' ');
const ruSmall = (n: number, she = false): string => {
    const rest = n % 100, one = (k: number) => (she && k === 1 ? 'одна' : she && k === 2 ? 'две' : RU1[k]);
    return [RU100[Math.floor(n / 100)], ...(rest < 20 ? [one(rest)] : [RU10[Math.floor(rest / 10)], one(rest % 10)])].filter(Boolean).join(' ');
};
const ruWords = (n: number) => { const th = Math.floor(n / 1000), rest = n % 1000; return [th && `${ruSmall(th, true)} ${ru3(th, ['тысяча', 'тысячи', 'тысяч'])}`, rest && ruSmall(rest)].filter(Boolean).join(' '); };
const first = (text: string) => text[0].toUpperCase() + text.slice(1);
const words: Form = () => {
    const th = rnd(2, 9) * 100 + pick([0, rnd(2, 9), rnd(2, 9) * 10]), rest = pick([rnd(2, 9), rnd(2, 9) * 10, rnd(2, 9) * 100]), n = th * 1000 + rest;
    const others = [th * 1000 + rest * 10, th * 1000 + Math.floor(rest / 10), th * 100 + rest, Math.floor(th / 10) * 1000 + rest, n + 10000].filter(x => x !== n && Number.isInteger(x));
    return choice(t(`Wie schreibt man „${first(deWords(n))}“?`, `Как записывается число «${first(ruWords(n))}»?`), big(n), others.map(big));
};
const allThousands: Form = () => { const n = rnd(11, 999) * 1000 + rnd(0, 999); return fill(t(`Wie viele Tausender stecken insgesamt in ${deBig(n)}?`, `Сколько всего тысяч в числе ${ruBig(n)}?`), Math.floor(n / 1000), t('___ Tausend', '___ тыс.')); };
const PLACES = [['Zehner', 'десятков'], ['Hunderter', 'сотен'], ['Tausender', 'тысяч'], ['Zehntausender', 'десятков тысяч'], ['Hunderttausender', 'сотен тысяч'], ['Millionen', 'миллионов']] as const;
const placeOf: Form = () => {
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 7), n = Number(digits.join('')), i = rnd(0, 5);
    return fill(t(`Welche Ziffer steht an der ${PLACES[i][0]}-Stelle in ${deBig(n)}?`, `Какая цифра стоит в разряде ${PLACES[i][1]} в числе ${ruBig(n)}?`), digits[5 - i]);
};
const largeNumbers: Form = () => {
    const th = rnd(1, 9), a = th * 1000000 + rnd(1, 9) * 1000, b = th * 1000000 + rnd(1, 9) * 10000, more = coin();
    return choice(t(`Welche Zahl ist ${more ? 'größer' : 'kleiner'}: ${deBig(a)} oder ${deBig(b)}?`, `Какое число ${more ? 'больше' : 'меньше'}: ${ruBig(a)} или ${ruBig(b)}?`), big(more ? Math.max(a, b) : Math.min(a, b)), [big(more ? Math.min(a, b) : Math.max(a, b)), t('Gleich', 'Они равны')]);
};
const TO = [[10, 'Zehner', 'десятков'], [100, 'Hunderter', 'сотен'], [1000, 'Tausender', 'тысяч']] as const;
const rounded = (least: number): Form => () => {
    const [to, de, ru] = pick(TO.slice(least)), n = rnd(1200, 98000), r = Math.round(n / to) * to;
    if (n % to === 0) return rounded(least)();
    return choice(t(`Runde ${deBig(n)} auf ${de}`, `Округли ${ruBig(n)} до ${ru}`), big(r), [r < n ? r + to : r - to, r + 2 * to, Math.round(n / to / 10) * to * 10, r - 2 * to].filter(x => x !== r).map(big), { hint: t('Bei 0 bis 4 wird abgerundet, bei 5 bis 9 aufgerundet', 'От 0 до 4 округляем вниз, от 5 до 9 — вверх') });
};
const roundTrue: Form = () => {
    const [to, de, ru] = pick(TO), n = rnd(1200, 98000), low = Math.floor(n / to) * to, says = coin() ? low : low + to;
    return isTrue(t(`${deBig(n)} auf ${de} gerundet ist ${deBig(says)}`, `${ruBig(n)}, если округлить до ${ru}, — это ${ruBig(says)}`), says === Math.round(n / to) * to);
};
const ROOT = ['', '', 'zweistellige двузначное', 'dreistellige трёхзначное', 'vierstellige четырёхзначное', 'fünfstellige пятизначное', 'sechsstellige шестизначное'];
const extreme: Form = () => { const n = rnd(2, 6), high = coin(), [de, ru] = ROOT[n].split(' '); return fill(t(`Die ${high ? 'größte' : 'kleinste'} ${de} Zahl?`, `${high ? 'Наибольшее' : 'Наименьшее'} ${ru} число?`), high ? 10 ** n - 1 : 10 ** (n - 1)); };
const nextBig: Form = () => { const n = rnd(2, 99) * pick([100, 1000]), up = coin(), m = up ? n - 1 : n; return fill(up ? t(`Welche Zahl kommt nach ${deBig(m)}?`, `Какое число идёт после ${ruBig(m)}?`) : t(`Welche Zahl steht vor ${deBig(m)}?`, `Какое число стоит перед ${ruBig(m)}?`), up ? m + 1 : m - 1); };
const sortBig: Form = () => { const [a, b, c] = several(3, () => rnd(1, 9)); return sortUp([a * 10000 + b * 100, a * 10000 + b * 1000, a * 1000 + b * 100 + c, a * 10000 + b * 1000 + c], big); };

const long: Form[] = [
    () => { const a = rnd(112, 999), b = rnd(3, 9); return fill(`${a} × ${b} = ?`, a * b); },
    () => { const a = rnd(101, 399), b = rnd(11, 25); return fill(`${a} × ${b} = ?`, a * b); },
    () => { const a = rnd(11, 99) * 10, b = rnd(2, 9) * 10; return fill(`${a} × ${b} = ?`, a * b); },
    () => { const b = rnd(3, 9), q = rnd(102, 199); return sum(`${b * q} ÷ ${b}`, q, { mistakes: [q + 10, q - 10, q + 1] }); },
    () => { const b = rnd(2, 9), q = rnd(12, 99); return fill(`${b * q} ÷ ${b} = ?`, q); },
    () => { const a = rnd(21, 99), b = rnd(12, 39), r = a * b; return sum(`${a} × ${b}`, r, { mistakes: [r + 10, r - 10, r + a, r - b], step: 10 }); },
];
const priority: Form[] = [
    () => { const b = rnd(3, 30), c = rnd(2, 9), a = b * c + rnd(2, 90); return fill(`${a} - ${b} × ${c} = ?`, a - b * c, '___', { hint: `${b} × ${c} = ${b * c}` }); },
    () => { const c = rnd(2, 9), q = rnd(5, 50), a = rnd(1, c * q - 1); return fill(`(${a} + ${c * q - a}) ÷ ${c} = ?`, q, '___', { hint: `${a} + ${c * q - a} = ${c * q}` }); },
    () => { const a = rnd(2, 40), b = rnd(2, 9), c = rnd(6, 15), d = rnd(1, 5); return sum(`${a} + ${b} × (${c} - ${d})`, a + b * (c - d), { mistakes: [(a + b) * (c - d), a + b * c - d] }); },
    () => { const c = rnd(2, 9), q = rnd(3, 20), a = rnd(5, 80); return fill(`${a} + ${c * q} ÷ ${c} = ?`, a + q, '___', { hint: `${c * q} ÷ ${c} = ${q}` }); },
    () => { const [a, b, c, d] = [rnd(3, 9), rnd(3, 9), rnd(2, 9), rnd(2, 5)], r = a * b - c; return r > 0 ? sum(`${a} × ${b} - ${c} + ${d}`, r + d, { mistakes: [a * b - c - d, a * (b - c > 0 ? b - c : b + c) + d] }) : fill(`${a} × (${b} + ${c}) = ?`, a * (b + c)); },
    () => { const a = rnd(2, 9), b = rnd(3, 20), c = rnd(2, 20); return fill(`${a} × (${b} + ${c}) = ?`, a * (b + c)); },
];

const MOVERS = [['Ein Auto', 'Автомобиль', 50, 120], ['Ein Zug', 'Поезд', 60, 200], ['Ein Bus', 'Автобус', 40, 90], ['Ein Motorrad', 'Мотоцикл', 50, 120], ['Ein Schiff', 'Корабль', 20, 45], ['Ein Radfahrer', 'Велосипедист', 10, 25]] as const;
const speedOf = (min: number, max: number) => (min >= 40 ? rnd(min / 10, max / 10) * 10 : rnd(min, max));
const km = (n: number) => unit(n, 'km', 'км');
const way: Form = () => { const [de, ru, a, b] = pick(MOVERS), v = speedOf(a, b), h = rnd(2, 6); return number(t(`${de} fährt ${h} Stunden mit ${v} km/h. Wie weit kommt man damit?`, `${ru} движется ${h} ч со скоростью ${v} км/ч. Какой путь он пройдёт?`), v * h, { mistakes: [v * (h + 1), v * (h - 1), v + h], as: km, step: 10, min: 1, hint: `${v} × ${h} = ${v * h}` }); };
const speed: Form = () => { const [de, ru, a, b] = pick(MOVERS), v = speedOf(a, b), h = rnd(2, 6); return fill(t(`${de} schafft ${v * h} km in ${h} Stunden. Wie hoch ist die Geschwindigkeit?`, `${ru} проходит ${v * h} км за ${h} ч. Какова скорость?`), v, t('___ km/h', '___ км/ч'), { hint: `${v * h} ÷ ${h} = ${v}` }); };
const duration: Form = () => { const [de, ru, a, b] = pick(MOVERS), v = speedOf(a, b), h = rnd(2, 9); return number(t(`${de} fährt mit ${v} km/h. Wie lange dauern ${v * h} km?`, `${ru} движется со скоростью ${v} км/ч. За какое время он пройдёт ${v * h} км?`), h, { as: n => unit(n, 'h', 'ч'), min: 1, hint: `${v * h} ÷ ${v} = ${h}` }); };
const towards: Form = () => { const [v, w] = several(2, () => rnd(4, 12) * 10); return number(t(`Zwei Züge fahren mit ${v} km/h und ${w} km/h aufeinander zu. Um wie viel km kommen sie sich in einer Stunde näher?`, `Два поезда едут навстречу друг другу со скоростями ${v} км/ч и ${w} км/ч. На сколько км они сближаются за час?`), v + w, { mistakes: [Math.abs(v - w), 2 * v], as: km, step: 10, min: 10 }); };
const meet: Form = () => { const v = rnd(4, 9) * 10, w = rnd(4, 9) * 10, h = rnd(2, 5); return number(t(`Zwei Autos sind ${(v + w) * h} km voneinander entfernt und fahren mit ${v} km/h und ${w} km/h aufeinander zu. Nach wie vielen Stunden treffen sie sich?`, `Между двумя машинами ${(v + w) * h} км. Они едут навстречу друг другу со скоростями ${v} км/ч и ${w} км/ч. Через сколько часов они встретятся?`), h, { min: 1, hint: `(${v} + ${w}) × ? = ${(v + w) * h}` }); };
const faster: Form = () => { const h = rnd(2, 6), v = rnd(4, 9) * 10, w = v + rnd(1, 4) * 10; return number(t(`Ein Bus fährt mit ${v} km/h, ein Auto mit ${w} km/h. Beide starten zusammen in dieselbe Richtung. Wie viele km liegt das Auto nach ${h} Stunden vorn?`, `Автобус едет со скоростью ${v} км/ч, машина — ${w} км/ч. Они выехали вместе в одну сторону. На сколько км машина впереди через ${h} ч?`), (w - v) * h, { mistakes: [w - v, (w + v) * h], as: km, step: 10, min: 1 }); };

const outfits: Form = () => {
    const p = pick(PEOPLE), a = rnd(2, 6), b = rnd(2, 6), SHIRTS: Forms3 = ['кофта', 'кофты', 'кофт'], HATS: Forms3 = ['шапка', 'шапки', 'шапок'];
    return number(t(`${p.de} hat ${a} Mützen und ${b} Pullover. Wie viele Outfits aus einer Mütze und einem Pullover sind möglich?`, `У ${p.of} ${ruN(a, HATS)} и ${ruN(b, SHIRTS)}. Сколько разных нарядов из одной шапки и одной кофты можно составить?`), a * b, { mistakes: [a + b, a * b + 1], hint: `${a} × ${b} = ${a * b}` });
};
const lift: Form = () => {
    const from = rnd(3, 6), to = rnd(from + 1, 12), s = rnd(2, 5);
    return number(t(`Ein Aufzug braucht von Etage 1 bis Etage ${from} genau ${(from - 1) * s} Sekunden. Wie viele Sekunden braucht er von Etage 1 bis Etage ${to}?`, `Лифт поднимается с 1-го этажа на ${from}-й за ${(from - 1) * s} сек. За сколько секунд он поднимется с 1-го на ${to}-й этаж?`), (to - 1) * s, { mistakes: [to * s, (to - 1) * s + s], hint: t(`Bis Etage ${from} sind es ${from - 1} Stockwerke, also ${s} Sekunden für jedes`, `До ${from}-го этажа промежутков ${from - 1}, значит, по ${s} сек. на каждый`) });
};
const tall: Form = () => {
    const [a, b, c] = sample(PEOPLE, 3), low = coin(), swap = coin();
    const de = [`${a.de} ist größer als ${b.de}`, `${b.de} ist größer als ${c.de}`], ru = [`${a.ru} выше ${b.of}`, `${b.ru} выше ${c.of}`];
    if (swap) { de.reverse(); ru.reverse(); }
    return choice(t(`${de.join(', ')}. Wer ist am ${low ? 'kleinsten' : 'größten'}?`, `${ru.join(', ')}. Кто самый ${low ? 'низкий' : 'высокий'}?`), low ? t(c.de, c.ru) : t(a.de, a.ru), [a, b, c].map(p => t(p.de, p.ru)));
};
const CUTS: Forms3 = ['разрез', 'разреза', 'разрезов'];
const bread: Form = () => { const n = rnd(2, 15); return fill(t(`Ein langes Brot bekommt ${n} Schnitte quer durch. Wie viele Stücke entstehen?`, `На длинном батоне сделали поперёк ${ruN(n, CUTS)}. Сколько кусков получилось?`), n + 1); };
const hands: Form = () => { const n = rnd(3, 9); return number(t(`${n} Kinder geben sich alle einmal die Hand. Wie oft werden Hände geschüttelt?`, `Встретились ${n} ${n < 5 ? 'друга' : 'друзей'}, и каждый пожал руку каждому по одному разу. Сколько было рукопожатий?`), n * (n - 1) / 2, { mistakes: [n * (n - 1), n, 2 * n], hint: t('Jedes Händeschütteln gehört zu zwei Kindern', 'В каждом рукопожатии участвуют двое') }); };
const codes: Form = () => { const digits = several(3, () => rnd(1, 9)).sort((a, b) => a - b); return number(t(`Wie viele verschiedene dreistellige Zahlen kann man aus den Ziffern ${digits.join(', ')} bilden, wenn jede einmal vorkommt?`, `Сколько разных трёхзначных чисел можно составить из цифр ${digits.join(', ')}, если каждую взять один раз?`), 6, { mistakes: [3, 9, 27], min: 1 }); };
const secret: Form = () => {
    const x = rnd(3, 20), a = rnd(2, 5), b = rnd(3, 20), r = x * a + b;
    return fill(t(`Ich denke mir eine Zahl. Ich nehme sie mal ${a} und addiere ${b}. Das ergibt ${r}. Wie heißt die Zahl?`, `Я задумал число. Умножил его на ${a} и прибавил ${b}. Получилось ${r}. Какое это число?`), x, '___', { hint: t(`Rechne rückwärts: (${r} - ${b}) ÷ ${a}`, `Считай в обратном порядке: (${r} - ${b}) ÷ ${a}`) });
};

export const grade2to4: Record<string, Form[]> = {
    'g2-add-1': [placeTens, build, () => { const [a, b] = tens(); return sumFill(`${a} + ${b}`, a + b); }, () => { const [a, b] = easyPlus(); return gap(`${a} + ? = ${a + b}`, b); }, () => { const [a, b] = easyPlus(); return sumTrue(`${a} + ${b}`, a + b, TENS_OFF); }, () => { const [a, b] = easyPlus(); return sum(`${a} + ${b}`, a + b, { mistakes: [a + b + 10, a + b - 10] }); }, () => sumPairs(() => { const [a, b] = easyPlus(); return [`${a} + ${b}`, a + b]; })],
    'g2-add-2': [() => { const [a, b] = overPlus(); return sum(`${a} + ${b}`, a + b, { mistakes: [a + b - 10, a + b + 10] }); }, () => { const [a, b] = overPlus(); return sumFill(`${a} + ${b}`, a + b); }, () => { const [a, b] = overPlus(); return gap(`? + ${b} = ${a + b}`, a, { mistakes: [a + 10] }); }, () => { const [a, b] = overPlus(); return sumTrue(`${a} + ${b}`, a + b, TENS_OFF); }, () => { const [a, b] = overPlus(); return gapFill(`${a} + ? = ${a + b}`, b); }],
    'g2-sub-1': [() => { const [a, b] = easyMinus(); return sum(`${a} - ${b}`, a - b, { mistakes: [a - b + 10, a - b - 10] }); }, () => { const [a, b] = easyMinus(); return sumFill(`${a} - ${b}`, a - b); }, () => { const [a, b] = easyMinus(); return sumTrue(`${a} - ${b}`, a - b, TENS_OFF); }, () => { const [a, b] = easyMinus(); return gap(`${a} - ? = ${a - b}`, b); }, () => { const [a, b] = easyMinus(); return gapFill(`? - ${b} = ${a - b}`, a); }],
    'g2-mul-1': [sameAs, asTimes, plates, () => { const [a, b] = small(); return sum(`${a} × ${b}`, a * b, { mistakes: [a + b] }); }, () => { const [a, b] = small(); return sumFill(`${a} × ${b}`, a * b); }, () => { const [a, b] = small(); return sumTrue(`${a} × ${b}`, a * b); }, () => sumPairs(() => { const [a, b] = small(); return [`${a} × ${b}`, a * b]; })],
    'g2-meas-1': [
        longer, ribbon,
        () => { const n = rnd(1, 10); return coin() ? convert(`${n} m = ___ cm`, `${n} м = ___ см`, 100 * n) : convert(`${100 * n} cm = ___ m`, `${100 * n} см = ___ м`, n); },
        () => { const n = rnd(1, 20); return coin() ? convert(`${n} dm = ___ cm`, `${n} дм = ___ см`, 10 * n) : convert(`${10 * n} cm = ___ dm`, `${10 * n} см = ___ дм`, n); },
        () => { const n = rnd(1, 5), m = rnd(1, 99); return convert(`${n} m ${m} cm = ___ cm`, `${n} м ${m} см = ___ см`, 100 * n + m); },
        () => { const n = rnd(1, 9), m = rnd(1, 9); return convert(`${n} cm ${m} mm = ___ mm`, `${n} см ${m} мм = ___ мм`, 10 * n + m); },
    ],
    'g2-meas-2': [film, later, earlier, howLong, inHours, minutes],
    'g2-log-1': [orderRow, legs, siblings, queue, ages, stepRow, doubling],
    'g3-mul-1': table([2, 3, 4]),
    'g3-mul-2': table([5, 6, 7, 8, 9]),
    'g3-num-1': [hundreds, allTens, digitOf, mixedUp, neighbour],
    'g3-num-2': [
        () => { const [a, b] = roundly(); return fill(`${a} + ${b} = ?`, a + b); }, () => { const [a, b] = roundly(); return sum(`${a + b} - ${b}`, a, { mistakes: [a + 100, a - 100], step: 10 }); },
        () => { const [a, b] = written(); return sum(`${a} + ${b}`, a + b, { mistakes: [a + b - 10, a + b + 10, a + b - 100], step: 10 }); }, () => { const [a, b] = written(); return fill(`${a + b} - ${b} = ?`, a); },
        () => { const [a, b] = roundly(); return gapFill(`${a} + ? = ${a + b}`, b); }, () => { const [a, b] = written(); return sumTrue(`${a} + ${b}`, a + b, [-100, -10, 10, 100]); },
    ],
    'g3-geo-1': [square, rectangle, triangle, sideOf, squareTrue],
    'g3-log-1': [sawCorner, horses, eggs, saw, sawTime, trees, farm, queue],
    'g4-num-1': [words, allThousands, placeOf, largeNumbers, rounded(2), sortBig],
    'g4-num-2': [rounded(0), rounded(0), roundTrue, extreme, nextBig, largeNumbers, sortBig],
    'g4-ar-1': long,
    'g4-ar-2': priority,
    'g4-mot-1': [way, speed, duration, towards, meet, faster],
    'g4-log-1': [outfits, lift, tall, bread, hands, codes, secret, farm],
};
