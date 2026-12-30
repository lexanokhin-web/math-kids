import { mixed, pick, rnd, sample, shuffle } from '../../../quiz/core';
import { PEOPLE, PICTURES, THINGS, choice, coin, gap, gapFill, isTrue, match, number, ruN, several, sortUp, sum, sumFill, sumTrue, t, type Form, type Forms3, type Made } from './tools';

/* ---------- Counting ---------- */
const look = (min: number, max: number): Form => () => {
    const { icon, de, ru } = pick(PICTURES), n = rnd(min, max);
    return number(t(`Wie viele ${de}? ${icon.repeat(n)}`, `Сколько ${ru[2]}? ${icon.repeat(n)}`), n, { min: 1 });
};
const lookTrue = (min: number, max: number): Form => () => {
    const { icon, de, ru } = pick(PICTURES), n = rnd(min, max), right = coin(), says = right ? n : n === min ? n + 1 : n - 1;
    return isTrue(t(`Das sind ${says} ${de}: ${icon.repeat(n)}`, `Здесь ${ruN(says, ru)}: ${icon.repeat(n)}`), right);
};
/** Two kinds of things, only one of them is asked for */
const lookFor = (max: number): Form => () => {
    const [a, b] = sample(PICTURES, 2), n = rnd(1, max), row = mixed([...Array<string>(n).fill(a.icon), ...Array<string>(rnd(1, max)).fill(b.icon)]).join('');
    return number(t(`Wie viele ${a.de} siehst du hier? ${row}`, `Сколько здесь ${a.ru[2]}? ${row}`), n, { min: 1 });
};
const after = (min: number, max: number): Form => () => { const n = rnd(min, max - 1); return number(t(`Welche Zahl kommt nach ${n}?`, `Какое число идёт после ${n}?`), n + 1, { mistakes: [n - 1, n], min: 1 }); };
const before = (min: number, max: number): Form => () => { const n = rnd(min + 1, max); return number(t(`Welche Zahl steht vor ${n}?`, `Какое число стоит перед ${n}?`), n - 1, { mistakes: [n + 1, n - 2], min: 0 }); };
const between = (min: number, max: number): Form => () => {
    const n = rnd(min + 1, max - 1), right = coin(), a = right ? n - 1 : pick([n - 3, n - 2, n, n + 1].filter(x => x >= 0));
    return isTrue(t(`${n} steht zwischen ${a} und ${a + 2}`, `${n} стоит между ${a} и ${a + 2}`), right);
};
/** A row of numbers with a gap */
const row = (min: number, max: number, back = false): Form => () => {
    const from = rnd(min, max - 4), hole = rnd(2, 3), list = Array.from({ length: 5 }, (_, i) => from + i);
    if (back) list.reverse();
    const shown = list.map((n, i) => (i === hole ? '?' : n)).join(', ');
    return number(back ? t(`Rückwärts zählen: ${shown}`, `Счёт в обратном порядке: ${shown}`) : t(`Welche Zahl fehlt: ${shown}`, `Какое число пропущено: ${shown}`), list[hole], { min: 0 });
};
const neighbours: Form = () => {
    const n = rnd(11, 19), both = (a: number) => t(`${a - 1} und ${a + 1}`, `${a - 1} и ${a + 1}`);
    return choice(t(`Zwischen welchen Zahlen steht ${n}?`, `Между какими числами стоит ${n}?`), both(n), [both(n - 1), both(n + 1), both(n + 2)]);
};
const up = (min: number, max: number): Form => () => sortUp(several(4, () => rnd(min, max)));

/* ---------- Plus and minus ---------- */
/** Two numbers from `least` on that make min to max together */
const parts = (min: number, max: number, least: number) => { const c = rnd(min, max), a = rnd(least, c - least); return [a, c - a, c] as const; };
const plus = (min: number, max: number, least: number): Form[] => [
    () => { const [a, b, c] = parts(min, max, least); return sum(`${a} + ${b}`, c); },
    () => { const [a, b, c] = parts(min, max, least); return sumFill(`${a} + ${b}`, c); },
    () => { const [a, b, c] = parts(min, max, least); return gap(`${a} + ? = ${c}`, b, { mistakes: [c] }); },
    () => { const [a, b, c] = parts(min, max, least); return gap(`? + ${b} = ${c}`, a, { mistakes: [c] }); },
    () => { const [a, b, c] = parts(min, max, least); return sumTrue(`${a} + ${b}`, c); },
];
const minus = (min: number, max: number, least: number): Form[] => [
    () => { const [a, b, c] = parts(min, max, least); return sum(`${c} - ${a}`, b); },
    () => { const [a, b, c] = parts(min, max, least); return sumFill(`${c} - ${a}`, b); },
    () => { const [a, b, c] = parts(min, max, least); return gap(`${c} - ? = ${b}`, a, { mistakes: [c] }); },
    () => { const [a, b, c] = parts(min, max, least); return gap(`? - ${a} = ${b}`, c, { mistakes: [Math.abs(a - b)] }); },
    () => { const [a, b, c] = parts(min, max, least); return sumTrue(`${c} - ${a}`, b); },
];
const plusPicture = (max: number): Form => () => { const { icon } = pick(PICTURES), [a, b, c] = parts(2, max, 1); return number(`${icon.repeat(a)} + ${icon.repeat(b)} = ?`, c, { min: 1 }); };
const minusPicture = (max: number): Form => () => {
    const { icon } = pick(PICTURES), c = rnd(2, max), a = rnd(1, c - 1), all = icon.repeat(c);
    return number(t(`Hier sind ${all}. Davon ${a === 1 ? 'kommt' : 'kommen'} ${a} weg. Wie viele bleiben?`, `Здесь ${all}. Убрали ${a}. Сколько осталось?`), c - a);
};

/* ---------- Stories ---------- */
const both = (min: number, max: number): Form => () => {
    const [a, b] = sample(PEOPLE, 2), x = pick(THINGS), [n, m, all] = parts(min, max, 2);
    return number(t(`${a.de} hat ${n} ${x.de}, ${b.de} hat ${m}. Wie viele insgesamt?`, `У ${a.of} ${ruN(n, x.ru)}, у ${b.of} ${m}. Сколько всего?`), all, { mistakes: [Math.abs(n - m)] });
};
const gets = (min: number, max: number): Form => () => {
    const p = pick(PEOPLE), x = pick(THINGS), [n, m, all] = parts(min, max, 2);
    return number(t(`${p.de} hat ${n} ${x.de} und bekommt ${m} dazu. Wie viele sind es jetzt?`, `У ${p.of} ${ruN(n, x.ru)}, ${p.she ? 'ей' : 'ему'} подарили ещё ${m}. Сколько стало?`), all, { mistakes: [Math.abs(n - m)] });
};
const gives = (min: number, max: number): Form => () => {
    const p = pick(PEOPLE), x = pick(THINGS), [n, rest, all] = parts(min, max, 2);
    return number(t(`${p.de} hat ${all} ${x.de} und verschenkt ${n}. Wie viele bleiben?`, `У ${p.of} ${ruN(all, x.ru)}, ${p.she ? 'она подарила' : 'он подарил'} ${n}. Сколько осталось?`), rest, { mistakes: [all + n] });
};
const KIDS: Forms3 = ['ребёнок', 'ребёнка', 'детей'], FOLK: Forms3 = ['человек', 'человека', 'человек'], BIRDS: Forms3 = ['птица', 'птицы', 'птиц'], PAGES: Forms3 = ['страницу', 'страницы', 'страниц'];
const yard: Form = () => { const [n, rest, all] = parts(5, 10, 2); return number(t(`Auf dem Hof sind ${all} Kinder, ${n} gehen nach Hause. Wie viele bleiben?`, `Во дворе ${ruN(all, KIDS)}, ${n} ушли домой. Сколько осталось?`), rest); };
const basket: Form = () => {
    const [a, b] = sample(THINGS.filter(x => ['Äpfel', 'Birnen', 'Zitronen'].includes(x.de)), 2), [n, m, all] = parts(4, 10, 2);
    return number(t(`Im Korb sind ${n} ${a.de} und ${m} ${b.de}. Wie viele Früchte insgesamt?`, `В корзине ${ruN(n, a.ru)} и ${ruN(m, b.ru)}. Сколько всего фруктов?`), all);
};
const reads: Form = () => {
    const p = pick(PEOPLE), [n, m, all] = parts(4, 10, 2);
    return number(t(`${p.de} liest ${n} Seiten morgens und ${m} abends. Wie viele insgesamt?`, `${p.ru} ${p.she ? 'прочитала' : 'прочитал'} ${ruN(n, PAGES)} утром и ${m} вечером. Сколько всего?`), all);
};
const bus: Form = () => { const [n, rest, all] = parts(5, 10, 2); return number(t(`${all} Personen fahren im Bus, ${n} steigen aus. Wie viele bleiben?`, `В автобусе ${ruN(all, FOLK)}, ${n} вышли. Сколько осталось?`), rest); };

const two = (a: number, b: number, c: number) => ({ hint: t(`${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${a + b}, dann ${a + b} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${a + b + c}`, `${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${a + b}, потом ${a + b} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${a + b + c}`) });
const getsGives: Form = () => {
    const p = pick(PEOPLE), x = pick(THINGS), n = rnd(4, 10), m = rnd(2, 6), k = rnd(2, 5);
    return number(t(`${p.de} hat ${n} ${x.de}, bekommt ${m} geschenkt und gibt dann ${k} ab. Wie viele sind es jetzt?`, `У ${p.of} ${ruN(n, x.ru)}. ${p.she ? 'Ей' : 'Ему'} подарили ${m}, а потом ${p.she ? 'она отдала' : 'он отдал'} ${k}. Сколько стало?`), n + m - k, { mistakes: [n + m, n - k, n + m + k], ...two(n, m, -k) });
};
const birds: Form = () => {
    const n = rnd(7, 15), m = rnd(2, 5), k = rnd(2, 5);
    return number(t(`${n} Vögel sitzen auf dem Ast. ${m} fliegen weg, ${k} kommen dazu. Wie viele sind es jetzt?`, `На ветке ${ruN(n, BIRDS)}. ${m} улетели, потом прилетели ${k}. Сколько стало?`), n - m + k, { mistakes: [n - m, n + m + k], ...two(n, -m, k) });
};
const hasMore: Form = () => {
    const [a, b] = sample(PEOPLE, 2), x = pick(THINGS), n = rnd(5, 12), m = rnd(2, 4), more = coin(), all = more ? n + m : n - m;
    return number(t(`${a.de} hat ${n} ${x.de}. ${b.de} hat ${m} ${more ? 'mehr' : 'weniger'}. Wie viele hat ${b.de}?`, `У ${a.of} ${ruN(n, x.ru)}. У ${b.of} на ${m} ${more ? 'больше' : 'меньше'}. Сколько у ${b.of}?`), all, { mistakes: [more ? n - m : n + m, m] });
};
/** The same story goes on: how many both have together */
const together: Form = () => {
    const [a, b] = sample(PEOPLE, 2), x = pick(THINGS), n = rnd(3, 8), m = rnd(1, 4);
    return number(t(`${a.de} hat ${n} ${x.de}, ${b.de} hat ${m} mehr. Wie viele haben beide zusammen?`, `У ${a.of} ${ruN(n, x.ru)}, у ${b.of} на ${m} больше. Сколько у них вместе?`), 2 * n + m, { mistakes: [n + m], ...two(n, m, n) });
};
const halves: Form = () => {
    const x = pick(THINGS), half = rnd(4, 9), d = rnd(1, 3);
    return number(t(`Zwei Brüder haben zusammen ${2 * half} ${x.de}. Der Ältere hat ${2 * d} mehr. Wie viele hat er?`, `У двух братьев вместе ${ruN(2 * half, x.ru)}. У старшего на ${2 * d} больше. Сколько у старшего?`), half + d, {
        mistakes: [half, half - d, half + 2 * d], hint: t(`Gleich viele wären je ${half}. Der Ältere hat ${d} mehr als ${half}.`, `Поровну было бы по ${half}. У старшего на ${d} больше, чем ${half}.`),
    });
};
const three: Form = () => {
    const [a, b, c] = sample(PEOPLE, 3), n = rnd(2, 7), m = rnd(2, 7), k = rnd(2, 6), x = pick(THINGS);
    return number(t(`${a.de} hat ${n} ${x.de}, ${b.de} hat ${m} und ${c.de} hat ${k}. Wie viele haben alle drei?`, `У ${a.of} ${ruN(n, x.ru)}, у ${b.of} ${m}, а у ${c.of} ${k}. Сколько у всех троих?`), n + m + k, { mistakes: [n + m], ...two(n, m, k) });
};

/* ---------- Comparing ---------- */
const SAME = t('Gleich', 'Равны');
const pair = (min: number, max: number) => { const [a, b] = several(2, () => rnd(min, max)); return [a, b] as const; };
const larger = (min: number, max: number): Form => () => { const [a, b] = pair(min, max); return choice(t(`Was ist größer: ${a} oder ${b}?`, `Что больше: ${a} или ${b}?`), String(Math.max(a, b)), [String(Math.min(a, b)), SAME]); };
const smaller = (min: number, max: number): Form => () => { const [a, b] = pair(min, max); return choice(t(`Was ist kleiner: ${a} oder ${b}?`, `Что меньше: ${a} или ${b}?`), String(Math.min(a, b)), [String(Math.max(a, b)), SAME]); };
const compareTrue = (min: number, max: number): Form => () => {
    const [a, b] = pair(min, max), more = coin();
    return isTrue(t(`${a} ist ${more ? 'größer' : 'kleiner'} als ${b}`, `${a} ${more ? 'больше' : 'меньше'}, чем ${b}`), more === a > b);
};
const SIGNS = ['>', '<', '='];
const sign = (min: number, max: number): Form => () => {
    const a = rnd(min, max), b = Math.random() < 0.2 ? a : rnd(min, max), right = a > b ? '>' : a < b ? '<' : '=';
    return choice(t(`Wähle das richtige Zeichen: ${a} ☐ ${b}`, `Выбери правильный знак: ${a} ☐ ${b}`), right, SIGNS);
};
const most = (min: number, max: number): Form => () => {
    const list = several(4, () => rnd(min, max)), high = coin(), answer = high ? Math.max(...list) : Math.min(...list);
    return choice(t(`Welche Zahl ist am ${high ? 'größten' : 'kleinsten'}: ${list.join(', ')}?`, `Какое число самое ${high ? 'большое' : 'маленькое'}: ${list.join(', ')}?`), String(answer), list.map(String));
};
const inside: Form = () => { const n = rnd(9, 19); return number(t(`Welche Zahl ist größer als ${n - 1}, aber kleiner als ${n + 1}?`, `Какое число больше ${n - 1}, но меньше ${n + 1}?`), n, { mistakes: [n - 1, n + 1] }); };

/* ---------- Shapes ---------- */
interface Shape { icon: string; de: string; many: string; a: string; ru: string; of: string; ofMany: string; sides: number }
const shape = (line: string): Shape => { const [icon, a, de, many, ru, of, ofMany, sides] = line.split(' '); return { icon, a, de, many, ru, of, ofMany, sides: Number(sides) }; };
const [CIRCLE, TRIANGLE, SQUARE, RECTANGLE, FIVE, SIX] = [
    '⭕ Ein Kreis Kreise Круг круга кругов 0', '🔺 Ein Dreieck Dreiecke Треугольник треугольника треугольников 3', '⬜ Ein Quadrat Quadrate Квадрат квадрата квадратов 4',
    '▬ Ein Rechteck Rechtecke Прямоугольник прямоугольника прямоугольников 4', '⬠ Ein Fünfeck Fünfecke Пятиугольник пятиугольника пятиугольников 5', '⬡ Ein Sechseck Sechsecke Шестиугольник шестиугольника шестиугольников 6',
].map(shape);
const SHAPES = [CIRCLE, TRIANGLE, SQUARE, RECTANGLE, FIVE, SIX], named = (s: Shape) => t(`${s.icon} ${s.de}`, `${s.icon} ${s.ru}`);
const SIDES: Forms3 = ['сторона', 'стороны', 'сторон'], CORNERS: Forms3 = ['угол', 'угла', 'углов'];
const sidesOf: Form = () => {
    const s = pick(SHAPES), corners = coin() || s === CIRCLE;
    return number(t(`Wie viele ${corners ? 'Ecken' : 'Seiten'} hat ein ${s.de} ${s.icon}?`, `Сколько ${corners ? 'углов' : 'сторон'} у ${s.of} ${s.icon}?`), s.sides);
};
const sidesTrue: Form = () => {
    const s = pick(SHAPES.filter(x => x !== CIRCLE)), corners = coin(), says = coin() ? s.sides : pick([3, 4, 5, 6]);
    return isTrue(t(`Ein ${s.de} ${s.icon} hat ${says} ${corners ? 'Ecken' : 'Seiten'}`, `У ${s.of} ${s.icon} ${ruN(says, corners ? CORNERS : SIDES)}`), says === s.sides);
};
const shapeWith: Form = () => {
    const s = pick([TRIANGLE, FIVE, SIX]), corners = coin();
    return choice(t(`Welche Figur hat ${s.sides} ${corners ? 'Ecken' : 'Seiten'}?`, `У какой фигуры ${ruN(s.sides, corners ? CORNERS : SIDES)}?`), named(s), SHAPES.filter(x => x !== s).map(named));
};
const sidesPairs: Form = () => match(t('Verbinde Figur und Seitenanzahl', 'Соедини фигуру с количеством сторон'), sample([TRIANGLE, pick([SQUARE, RECTANGLE]), FIVE, SIX], 3).map(s => [named(s), t(`${s.sides} Seiten`, ruN(s.sides, SIDES))] as const));
/** Coloured shapes that look alike on every device */
const COLOURED: [string, Shape][] = [['🔵', CIRCLE], ['🔺', TRIANGLE], ['🟥', SQUARE]];
const shapeRow: Form = () => {
    const [icon, s] = pick(COLOURED), others = COLOURED.filter(c => c[0] !== icon).map(c => c[0]), n = rnd(1, 5);
    const list = mixed([...Array<string>(n).fill(icon), ...Array.from({ length: rnd(2, 5) }, () => pick(others))]).join('');
    return number(t(`Wie viele ${s.many} siehst du? ${list}`, `Сколько ${s.ofMany} ты видишь? ${list}`), n, { min: 1 });
};

/** Things and what they look like: German with "ein", Russian, the shape */
const OVAL: Shape = { icon: '🥚', a: 'Ein', de: 'Oval', many: 'Ovale', ru: 'Овал', of: 'овала', ofMany: 'овалов', sides: 0 };
const OBJECTS: { icon: string; de: string; ru: string; is: Shape }[] = ([
    [CIRCLE, '🛞|Ein Rad|Колесо', '🪙|Eine Münze|Монета', '🍪|Ein Keks|Печенье', '💿|Eine CD|Диск', '🍽️|Ein Teller|Тарелка', '🍩|Ein Donut|Пончик', '🌕|Der Vollmond|Полная луна', '🧭|Ein Kompass|Компас', '⚽|Ein Ball|Мяч'],
    [RECTANGLE, '🚪|Eine Tür|Дверь', '📕|Ein Buch|Книга', '📱|Ein Handy|Телефон', '✉️|Ein Briefumschlag|Конверт', '💶|Ein Geldschein|Денежная купюра', '📺|Ein Fernseher|Телевизор', '💻|Ein Bildschirm|Экран ноутбука', '🎫|Eine Eintrittskarte|Билет'],
    [TRIANGLE, '⚠️|Ein Warnschild|Предупреждающий знак', '🍕|Ein Stück Pizza|Кусок пиццы', '📐|Ein Geodreieck|Чертёжный угольник', '⛺|Ein Zelt|Палатка', '🎄|Ein Tannenbaum|Ёлка'],
    [SQUARE, '🎲|Eine Würfelseite|Грань кубика', '♟️|Ein Schachbrett|Шахматная доска'],
    [OVAL, '🥚|Ein Ei|Яйцо', '🏈|Ein Football|Мяч для американского футбола'],
] as [Shape, ...string[]][]).flatMap(([is, ...lines]) => lines.map(line => { const [icon, de, ru] = line.split('|'); return { icon, de, ru, is }; }));
const FORMS = [CIRCLE, TRIANGLE, RECTANGLE, SQUARE, OVAL];
/** A square is a rectangle as well, so both never stand next to each other */
const apart = (s: Shape) => FORMS.filter(x => x !== s && !(s === SQUARE && x === RECTANGLE) && !(s === RECTANGLE && x === SQUARE) && !(s === CIRCLE && x === OVAL) && !(s === OVAL && x === CIRCLE));
const formOf: Form = () => {
    const o = pick(OBJECTS);
    return choice(t(`${o.de} ${o.icon} sieht aus wie ein …`, `${o.ru} ${o.icon} — это какая фигура?`), named(o.is), apart(o.is).map(named));
};
const formTrue: Form = () => {
    const o = pick(OBJECTS), right = coin(), s = right ? o.is : pick(apart(o.is));
    return isTrue(t(`${o.de} ${o.icon} sieht aus wie ein ${s.de} ${s.icon}`, `${o.ru} ${o.icon} — по форме ${s.ru.toLowerCase()} ${s.icon}`), right);
};
const nameOf = (o: typeof OBJECTS[number]) => t(`${o.icon} ${o.de.replace(/^(Eine?|Der) /, '')}`, `${o.icon} ${o.ru}`);
const formOdd: Form = () => {
    const main = pick([CIRCLE, RECTANGLE, TRIANGLE]), others = apart(main), odd = pick(OBJECTS.filter(o => others.includes(o.is)));
    return choice(t(`Was hat nicht die Form ${main.icon}?`, `Что не похоже на ${main.icon}?`), nameOf(odd), sample(OBJECTS.filter(o => o.is === main), 3).map(nameOf), { byOptions: true, twin: `odd ${main.de}` });
};
const formPairs: Form = () => match(t('Welcher Gegenstand passt zur Form?', 'Какой предмет похож на фигуру?'), shuffle([CIRCLE, RECTANGLE, TRIANGLE]).map(s => [nameOf(pick(OBJECTS.filter(o => o.is === s))), named(s)] as const));
const cornerSum: Form = () => {
    const list = Array.from({ length: rnd(2, 3) }, () => pick([TRIANGLE, SQUARE, FIVE, SIX])), all = list.reduce((n, s) => n + s.sides, 0), text = list.map(s => s.icon).join(' + ');
    return number(t(`Wie viele Ecken zusammen: ${text}?`, `Сколько углов вместе: ${text}?`), all, { hint: `${list.map(s => s.sides).join(' + ')} = ${all}` });
};

const MIRROR = [...'AHIMOTUVWXYBCDE'], CROOKED = [...'FGJLPQR'];
const letter: Form = () => { const a = pick(MIRROR); return choice(t('Welcher Buchstabe ist symmetrisch?', 'Какая буква симметричная?'), a, sample(CROOKED, 3), { byOptions: true, twin: `mirror ${a}`, hint: t(`Wenn man das ${a} faltet, passen beide Hälften zusammen!`, `Если сложить букву ${a} пополам, обе части совпадут!`) }); };
const letterOdd: Form = () => { const a = pick(CROOKED); return choice(t('Welcher Buchstabe ist nicht symmetrisch?', 'Какая буква не симметричная?'), a, sample(MIRROR, 3), { byOptions: true, twin: `crooked ${a}` }); };
const letterTrue: Form = () => { const right = coin(), a = pick(right ? MIRROR : CROOKED); return isTrue(t(`Der Buchstabe ${a} ist symmetrisch`, `Буква ${a} симметричная`), right); };
const DOTS = ['🔴', '🔵', '🟢', '🟡', '🟣'];
const mirrorRow = (): [string[], string[]] => { const half = Array.from({ length: rnd(2, 3) }, () => pick(DOTS)); return [half, coin() ? [...half, ...[...half].reverse()] : [...half, ...[...half].reverse().slice(1)]]; };
const rowTrue: Form = () => {
    const [half, whole] = mirrorRow(), right = coin(), list = [...whole];
    if (!right) { const i = rnd(0, half.length - 1), j = list.length - 1 - i; if (i === j) list[0] = pick(DOTS.filter(d => d !== list[0])); else list[j] = pick(DOTS.filter(d => d !== list[i])); }
    return isTrue(t(`Diese Reihe ist symmetrisch: ${list.join('')}`, `Этот ряд симметричный: ${list.join('')}`), right);
};
const rowFill: Form = () => {
    const [half, whole] = mirrorRow(), hole = whole.length - rnd(1, half.length - 1), list = whole.map((d, i) => (i === hole ? '❓' : d)).join('');
    return choice(t(`Was fehlt, damit die Reihe symmetrisch ist? ${list}`, `Чего не хватает, чтобы ряд стал симметричным? ${list}`), whole[hole], DOTS);
};

/* ---------- Patterns ---------- */
const POOLS = [['🔴', '🔵', '🟢', '🟡'], ['🍎', '🍐', '🍋', '🍓'], ['🐱', '🐶', '🐰', '🐸'], ['⭐', '🌙', '🌸', '🍄'], ['🚗', '🚌', '🚲', '🚂'], ['🔺', '🟦', '🟡', '🔶'], ['⚽', '🎈', '🎁', '🔔']];
const pattern = (units: string[]): Form => () => {
    const unit = pick(units), pool = shuffle(pick(POOLS)), at = (i: number) => pool['ABC'.indexOf(unit[i % unit.length])], shown = 2 * unit.length + rnd(1, unit.length);
    const list = Array.from({ length: shown }, (_, i) => at(i)).join('');
    return choice(t(`Was kommt als Nächstes? ${list}❓`, `Что дальше? ${list}❓`), at(shown), pool);
};
const patternGap = (units: string[]): Form => () => {
    const unit = pick(units), pool = shuffle(pick(POOLS)), at = (i: number) => pool['ABC'.indexOf(unit[i % unit.length])], all = 3 * unit.length, hole = rnd(unit.length, all - 2);
    const list = Array.from({ length: all }, (_, i) => (i === hole ? '❓' : at(i))).join('');
    return choice(t(`Was fehlt hier? ${list}`, `Чего здесь не хватает? ${list}`), at(hole), pool);
};
const goOn = (list: number[], next: number, more: Parameters<typeof number>[2] = {}): Made => number(t(`Setze fort: ${list.join(', ')}, ?`, `Продолжи: ${list.join(', ')}, ?`), next, more);
const steps = (list: number[], hint?: { de: string; ru: string }) => goOn(list.slice(0, -1), list[list.length - 1], { mistakes: [list[list.length - 2] + 1, list[list.length - 1] + 1], hint });
const stepUp: Form = () => { const d = pick([1, 2, 2, 3, 5, 10]), from = d === 10 ? rnd(0, 5) * 5 : d === 5 ? rnd(0, 10) : rnd(0, 9); return steps([0, 1, 2, 3, 4].map(i => from + i * d), t(`Immer +${d}`, `Каждый раз прибавляем ${d}`)); };
const stepDown = (of: number[]): Form => () => { const d = pick(of), from = 4 * d + rnd(0, 20 - 4 * d); return steps([0, 1, 2, 3, 4].map(i => from - i * d), t(`Immer -${d}`, `Каждый раз вычитаем ${d}`)); };
const growing: Form = () => { const from = rnd(0, 9), first = rnd(1, 2), list = [from]; for (let i = 0; i < 5; i++) list.push(list[i] + first + i); return steps(list, t('Der Unterschied wird immer um 1 größer', 'Разница каждый раз растёт на 1')); };
const zigzag: Form = () => { const a = rnd(3, 5), b = rnd(1, 2), list = [rnd(1, 9)]; for (let i = 0; i < 5; i++) list.push(list[i] + (i % 2 ? -b : a)); return steps(list, t(`Immer abwechselnd: +${a}, -${b}`, `По очереди: +${a}, -${b}`)); };
const doubled: Form = () => { const from = rnd(1, 5); return steps([1, 2, 4, 8, 16].map(n => n * from), t('Jede Zahl ist doppelt so groß', 'Каждое число вдвое больше')); };
const oddNumber: Form = () => {
    const even = coin(), good = several(5, () => rnd(1, 10) * 2 - (even ? 0 : 1)), bad = rnd(1, 10) * 2 - (even ? 1 : 0), list = [...good];
    list.splice(rnd(1, 4), 0, bad);
    return choice(t(`Was passt nicht? ${list.join(', ')}`, `Что лишнее? ${list.join(', ')}`), String(bad), good.map(String), { hint: even ? t('Alle Zahlen sind gerade, außer einer!', 'Все числа чётные, кроме одного!') : t('Alle Zahlen sind ungerade, außer einer!', 'Все числа нечётные, кроме одного!') });
};
const GROUPS = [
    ['Tier', 'животное', 'Katze Кошка,Hund Собака,Pferd Лошадь,Maus Мышь,Papagei Попугай,Fisch Рыба,Kuh Корова'], ['Möbelstück', 'мебель', 'Stuhl Стул,Tisch Стол,Schrank Шкаф,Bett Кровать,Sofa Диван'],
    ['Obst', 'фрукт', 'Apfel Яблоко,Birne Груша,Banane Банан,Kirsche Вишня,Pflaume Слива'], ['Fahrzeug', 'транспорт', 'Auto Машина,Bus Автобус,Zug Поезд,Fahrrad Велосипед,Flugzeug Самолёт'],
    ['Kleidungsstück', 'одежда', 'Hose Брюки,Jacke Куртка,Mütze Шапка,Kleid Платье,Hemd Рубашка'], ['Schulzeug', 'школьная вещь', 'Heft Тетрадь,Stift Карандаш,Lineal Линейка,Radiergummi Ластик,Schulranzen Портфель'],
].map(([de, ru, list]) => ({ name: t(de, ru), words: list.split(',').map(w => { const [a, b] = w.split(' '); return t(a, b); }) }));
const oddWord: Form = () => {
    const [main, other] = sample(GROUPS, 2), good = sample(main.words, 3), bad = pick(other.words), list = shuffle([...good, bad]);
    return choice(t(`Was passt nicht? ${list.map(w => w.de).join(', ')}`, `Что лишнее? ${list.map(w => w.ru).join(', ')}`), bad, good, { twin: `${main.name.de} ${bad.de}`, hint: t(`Die anderen gehören zusammen: ${main.name.de}`, `Остальные слова из одной группы: ${main.name.ru}`) });
};

export const grade1: Record<string, Form[]> = {
    'g1-cnt-1': [look(1, 5), look(1, 5), lookTrue(2, 5), lookFor(4), after(0, 5), before(0, 5),
        () => { const { icon } = pick(PICTURES), n = rnd(1, 5); return choice(t(`Zeige die Zahl ${n}`, `Покажи число ${n}`), icon.repeat(n), [1, 2, 3, 4, 5].filter(k => k !== n).map(k => icon.repeat(k)), { byOptions: true, twin: `show ${n}` }); }],
    'g1-cnt-2': [look(6, 10), look(6, 10), lookTrue(6, 10), after(5, 10), before(6, 10), between(5, 10), row(1, 10), row(1, 10, true)],
    'g1-cnt-3': [look(10, 14), after(10, 20), before(10, 20), between(10, 20), row(8, 20), row(8, 20, true), neighbours, larger(10, 20), up(10, 20)],
    'g1-add-1': [...plus(1, 5, 0), plusPicture(5), plusPicture(5)],
    'g1-add-2': [...plus(6, 10, 0), plusPicture(10), gets(6, 10)],
    'g1-add-3': [...plus(11, 20, 2), both(11, 20), () => { const a = rnd(2, 7), b = rnd(2, 7), c = rnd(2, 6); return sum(`${a} + ${b} + ${c}`, a + b + c); }],
    'g1-sub-1': [...minus(1, 5, 0), minusPicture(5), minusPicture(5)],
    'g1-sub-2': [...minus(6, 10, 0), minusPicture(10), gives(6, 10)],
    'g1-sub-3': [...minus(11, 20, 2), gives(11, 20), () => gapFill(...((c, a) => [`${c} - ? = ${c - a}`, a] as const)(rnd(11, 20), rnd(2, 9)))],
    'g1-cmp-1': [larger(0, 10), smaller(0, 10), compareTrue(0, 10), sign(0, 10), most(0, 10), up(0, 10)],
    'g1-cmp-2': [larger(8, 20), smaller(8, 20), compareTrue(8, 20), sign(8, 20), most(8, 20), up(8, 20), inside],
    'g1-shp-1': [sidesOf, sidesTrue, shapeWith, sidesPairs, shapeRow, shapeRow],
    'g1-shp-2': [formOf, formOf, formTrue, formTrue, formOdd, formPairs, cornerSum],
    'g1-shp-3': [letter, letterOdd, letterTrue, rowTrue, rowTrue, rowFill, rowFill],
    'g1-pat-1': [pattern(['AB', 'AAB', 'ABB', 'ABC']), pattern(['AB', 'AAB', 'ABB', 'ABC']), stepUp, stepUp, stepDown([1, 2]), oddNumber],
    'g1-pat-2': [pattern(['AABB', 'ABAC', 'ABCB', 'AABC']), patternGap(['AAB', 'ABC', 'AABB', 'ABB']), growing, zigzag, stepDown([2, 3, 4]), doubled, oddWord],
    'g1-wp-1': [gets(4, 10), gives(5, 10), both(4, 10), yard, basket, reads, bus],
    'g1-wp-2': [getsGives, birds, hasMore, together, halves, three],
};
