import { pick, rnd, sample } from '../../../quiz/core';
import { choice, choose, coin, factorial, fill, fraction, gcd, isTrue, nonZero, number, par, plus, ruN, several, sub, sup, t, times, triple, type Form, type Forms3 } from './tools';

/* ================= Class 9 ================= */
const arithmetic: Form[] = [
    () => { const a = rnd(-5, 12), d = nonZero(-5, 9), n = rnd(4, 20); return fill(`a1=${a}, d=${d}. a${n} = ?`, a + (n - 1) * d, '___', { hint: `a1 + ${n - 1} × d` }); },
    () => { const a = rnd(-5, 20), d = nonZero(-9, 12); return fill(`a1=${a}, a2=${a + d}. d = ?`, d); },
    () => { const a = rnd(1, 9), d = rnd(1, 6), n = rnd(3, 10); return fill(t(`a1=${a}, d=${d}. Summe der ersten ${n} Glieder = ?`, `a1=${a}, d=${d}. Сумма первых ${n} членов = ?`), n * (2 * a + (n - 1) * d) / 2, '___', { hint: `a${n} = ${a + (n - 1) * d}, S = ${n} × (a1 + a${n}) ÷ 2` }); },
    () => { const d = rnd(2, 9), n = rnd(3, 8), a = rnd(1, 20); return fill(`a1=${a}, a${n}=${a + (n - 1) * d}. d = ?`, d, '___', { hint: `(a${n} - a1) ÷ ${n - 1}` }); },
    () => { const a = rnd(1, 20), d = rnd(2, 9), n = rnd(5, 25); return number(t(`a1=${a}, d=${d}. Das wievielte Glied ist ${a + (n - 1) * d}?`, `a1=${a}, d=${d}. Какой по счёту член равен ${a + (n - 1) * d}?`), n, { mistakes: [n - 1, n + 1], min: 1 }); },
    () => { const n = rnd(5, 40) * 2; return fill(`1 + 2 + 3 + … + ${n} = ?`, n * (n + 1) / 2, '___', { hint: `${n} × ${n + 1} ÷ 2` }); },
];
const geometric: Form[] = [
    () => { const q = pick([2, 3, 4, 5, -2, -3]), b = rnd(1, 9), n = rnd(3, Math.abs(q) > 3 ? 4 : 5); return fill(`b1=${b}, q=${q}. b${n} = ?`, b * q ** (n - 1), '___', { hint: `b1 × q${sup(n - 1)}` }); },
    () => { const q = pick([2, 3, 4, 5, 6, 7, -2, -3, -4]), b = rnd(1, 12); return fill(`b1=${b}, b2=${b * q}. q = ?`, q, '___', { hint: 'b2 ÷ b1' }); },
    () => { const q = rnd(2, 4), b = rnd(1, 6), n = rnd(3, 5); return fill(t(`b1=${b}, q=${q}. Summe der ersten ${n} Glieder = ?`, `b1=${b}, q=${q}. Сумма первых ${n} членов = ?`), b * (q ** n - 1) / (q - 1), '___', { hint: `b1 × (q${sup(n)} - 1) ÷ (q - 1)` }); },
    () => { const q = rnd(2, 5), b = rnd(1, 9); return fill(t(`Geometrische Folge mit positiven Zahlen: b1=${b}, b3=${b * q * q}. b2 = ?`, `Геометрическая прогрессия из положительных чисел: b1=${b}, b3=${b * q * q}. b2 = ?`), b * q, '___', { hint: 'b2² = b1 × b3' }); },
    () => { const q = rnd(2, 3), b = rnd(1, 9), n = rnd(3, 6); return number(t(`b1=${b}, q=${q}. Das wievielte Glied ist ${b * q ** (n - 1)}?`, `b1=${b}, q=${q}. Какой по счёту член равен ${b * q ** (n - 1)}?`), n, { mistakes: [n - 1, n + 1], min: 1 }); },
];
const HALF = ['0', '1/2', '√2/2', '√3/2', '1'], AT = [0, 30, 45, 60, 90];
const minus = (v: string) => (v === '0' ? v : `-${v}`);
const sine = (deg: number): string => { const a = ((deg % 360) + 360) % 360; return a > 180 ? minus(sine(a - 180)) : HALF[AT.indexOf(a > 90 ? 180 - a : a)]; };
const cosine = (deg: number) => sine(deg + 90);
const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
const VALUES = [...HALF, ...HALF.slice(1).map(minus)];
const TAN: [number, string][] = [[0, '0'], [30, '√3/3'], [45, '1'], [60, '√3'], [120, '-√3'], [135, '-1'], [150, '-√3/3'], [180, '0']];
const trigonometry: Form[] = [
    () => { const a = pick(ANGLES), s = coin(), v = s ? sine(a) : cosine(a); return choice(`${s ? 'sin' : 'cos'} ${a}° = ?`, v, a <= 90 ? HALF : VALUES); },
    () => { const [a, v] = pick(TAN); return choice(`tan ${a}° = ?`, v, ['0', '√3/3', '1', '√3', '-1', '-√3'].filter(w => a > 90 || !w.startsWith('-'))); },
    () => { const a = rnd(1, 89), s = coin(); return fill(s ? `sin ${a}° = cos ?` : `cos ${a}° = sin ?`, 90 - a, s ? `sin ${a}° = cos ___°` : `cos ${a}° = sin ___°`, { hint: `90 - ${a}` }); },
    () => {
        const [a, b, c] = triple(), [name, top, low] = pick([['sin', a, c], ['cos', b, c], ['tan', a, b]] as const), right = fraction(top, low);
        return choice(t(`Rechtwinkliges Dreieck: Gegenkathete von α ${a}, Ankathete ${b}, Hypotenuse ${c}. ${name} α = ?`, `Прямоугольный треугольник: противолежащий α катет ${a}, прилежащий ${b}, гипотенуза ${c}. ${name} α = ?`), right, [fraction(a, c), fraction(b, c), fraction(a, b), fraction(b, a), fraction(c, a)]);
    },
    () => { const [a, b] = sample([0, 30, 60, 90], 2), s = coin(), t2 = coin(), v = (sin: boolean, x: number) => Math.round(2 * (sin ? Math.sin(x * Math.PI / 180) : Math.cos(x * Math.PI / 180)) * 1000) / 1000, all = v(s, a) + v(t2, b); return Number.isInteger(v(s, a)) && Number.isInteger(v(t2, b)) ? choice(`${s ? 'sin' : 'cos'} ${a}° + ${t2 ? 'sin' : 'cos'} ${b}° = ?`, fraction(all, 2), ['0', '1/2', '1', '3/2', '2']) : trigonometry[0](); },
    () => { const [a, , c] = triple(), k = rnd(1, 3); return fill(t(`Rechtwinkliges Dreieck: sin α = ${fraction(a, c)}, Hypotenuse ${c * k}. Gegenkathete von α = ?`, `Прямоугольный треугольник: sin α = ${fraction(a, c)}, гипотенуза ${c * k}. Катет напротив α = ?`), a * k, '___', { hint: `${c * k} × ${fraction(a, c)}` }); },
];
const vec = (...n: number[]) => `(${n.join(';')})`;
const vectors: Form[] = [
    () => { const [a, b, c, d] = [rnd(-6, 9), rnd(-6, 9), rnd(-6, 9), rnd(-6, 9)]; return coin() ? fill(`V1${vec(a, b)} + V2${vec(c, d)} = V(?;${b + d})`, a + c) : fill(`V1${vec(a, b)} - V2${vec(c, d)} = V(${a - c};?)`, b - d); },
    () => { const [a, b, c] = triple(), v = vec(coin() ? a : -a, coin() ? b : -b); return fill(t(`V${v}. Länge = ?`, `V${v}. Длина = ?`), c, '___', { hint: `√(${a}² + ${b}²)` }); },
    () => { const [a, b, c, d] = [nonZero(-6, 6), nonZero(-6, 6), nonZero(-6, 6), nonZero(-6, 6)]; return fill(t(`Skalarprodukt von V1${vec(a, b)} und V2${vec(c, d)} = ?`, `Скалярное произведение V1${vec(a, b)} и V2${vec(c, d)} = ?`), a * c + b * d, '___', { hint: `${a} × ${par(c)} + ${par(b)} × ${par(d)}` }); },
    () => { const k = pick([2, 3, 4, 5, -2, -3]), a = nonZero(-6, 6), b = nonZero(-6, 6); return choice(`${k} × V${vec(a, b)} = ?`, `V${vec(k * a, k * b)}`, [`V${vec(k + a, k + b)}`, `V${vec(k * a, b)}`, `V${vec(a, k * b)}`, `V${vec(-k * a, k * b)}`]); },
    () => { const [a, c] = several(2, () => rnd(-6, 9)), [b, d] = several(2, () => rnd(-6, 9)); return choice(t(`A${vec(a, b)}, B${vec(c, d)}. Vektor von A nach B = ?`, `A${vec(a, b)}, B${vec(c, d)}. Вектор из A в B = ?`), vec(c - a, d - b), [vec(a - c, b - d), vec(a + c, b + d), vec(c - a, b - d), vec(d - b, c - a)], { hint: t('Ende minus Anfang', 'Конец минус начало') }); },
    () => { const a = rnd(1, 6), b = rnd(1, 6), k = rnd(1, 4), right = coin(); const w = right ? vec(-b * k, a * k) : vec(b * k, a * k); return isTrue(t(`V1${vec(a, b)} und V2${w} stehen senkrecht aufeinander`, `V1${vec(a, b)} и V2${w} перпендикулярны`), right, { hint: t('Senkrecht: das Skalarprodukt ist 0', 'Перпендикулярны, если скалярное произведение 0') }); },
];

/* ================= Class 10 ================= */
const POWERS: [number, number][] = [2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap(b => Array.from({ length: b === 2 ? 10 : b === 3 ? 6 : b < 6 || b === 10 ? 4 : 3 }, (_, i): [number, number] => [b, i + 1]));
const log = (b: number) => `log${sub(b)}`;
const logs: Form[] = [
    () => { const [b, e] = pick(POWERS); return fill(`${log(b)} ${b ** e} = ?`, e, '___', { hint: `${b}${sup(e)} = ${b ** e}` }); },
    () => { const [b, e] = pick(POWERS); return number(`${log(b)} (1/${b ** e}) = ?`, -e, { mistakes: [e, 1 - e], min: -20 }); },
    () => { const [b, e] = pick(POWERS); return fill(t(`${log(b)} x = ${e}. x = ?`, `${log(b)} x = ${e}. x = ?`), b ** e, '___', { hint: `x = ${b}${sup(e)}` }); },
    () => { const [b, e] = pick(POWERS.filter(p => p[1] > 1)); return fill(t(`Welche Basis passt? log ${b ** e} zur Basis b ist ${e}, b ist positiv. b = ?`, `Каково основание? Логарифм ${b ** e} по основанию b равен ${e}, b положительное. b = ?`), b, '___', { hint: `b${sup(e)} = ${b ** e}` }); },
    () => { const [b, e] = pick(POWERS), f = rnd(0, 3); return fill(`${log(b)} ${b ** e} + ${log(b)} ${b ** f} = ?`, e + f); },
    () => { const b = rnd(2, 10), e = rnd(3, 30); return fill(`${log(b)} ${b}${sup(e)} = ?`, e); },
];
const logRules: Form[] = [
    () => { const b = rnd(2, 10), [x, y] = [rnd(2, 12), rnd(2, 12)]; return fill(`${log(b)} ${x} + ${log(b)} ${y} = ${log(b)} ?`, x * y, `${log(b)} ___`, { hint: `${x} × ${y}` }); },
    () => { const b = rnd(2, 10), y = rnd(2, 9), q = rnd(2, 12); return fill(`${log(b)} ${y * q} - ${log(b)} ${y} = ${log(b)} ?`, q, `${log(b)} ___`, { hint: `${y * q} ÷ ${y}` }); },
    () => { const b = rnd(2, 10), x = rnd(2, 5), k = rnd(2, 3); return fill(`${k} × ${log(b)} ${x} = ${log(b)} ?`, x ** k, `${log(b)} ___`, { hint: `${x}${sup(k)}` }); },
    () => { const [b, e] = pick(POWERS.filter(p => p[1] > 1)), y = pick([2, 3, 5, 7].filter(n => n !== b)); return fill(`${log(b)} ${b ** e * y} - ${log(b)} ${y} = ?`, e, '___', { hint: `${b ** e * y} ÷ ${y} = ${b ** e}` }); },
    () => { const [b, e] = pick(POWERS.filter(p => p[1] > 1)), k = rnd(2, 5), whole = b ** e * k; return fill(`${log(b)} ${whole} + ${log(b)} (1/${k}) = ?`, e, '___', { hint: `${whole} ÷ ${k} = ${b ** e}` }); },
    () => { const b = rnd(2, 10), [x, y] = several(2, () => rnd(2, 9)); return choice(`${log(b)} (${x} × ${y}) = ?`, `${log(b)} ${x} + ${log(b)} ${y}`, [`${log(b)} ${x} × ${log(b)} ${y}`, `${log(b)} ${x} - ${log(b)} ${y}`, `${log(b)} ${x + y}`]); },
];
const solids: Form[] = [
    () => { const r = rnd(2, 9), h = rnd(2, 12); return fill(t(`Zylinder: Radius ${r}, Höhe ${h}. Volumen = ?`, `Цилиндр: радиус ${r}, высота ${h}. Объём = ?`), r * r * h, '___ π', { hint: 'V = πr²h' }); },
    () => { const r = rnd(2, 9), h = r % 3 ? rnd(1, 5) * 3 : rnd(2, 12); return fill(t(`Kegel: Radius ${r}, Höhe ${h}. Volumen = ?`, `Конус: радиус ${r}, высота ${h}. Объём = ?`), r * r * h / 3, '___ π', { hint: 'V = 1/3 πr²h' }); },
    () => { const r = rnd(2, 12), h = rnd(2, 12); return fill(t(`Zylinder: Radius ${r}, Höhe ${h}. Mantelfläche = ?`, `Цилиндр: радиус ${r}, высота ${h}. Площадь боковой поверхности = ?`), 2 * r * h, '___ π', { hint: 'M = 2πrh' }); },
    () => { const r = rnd(2, 15); return fill(t(`Kugel: Radius ${r}. Oberfläche = ?`, `Шар: радиус ${r}. Площадь поверхности = ?`), 4 * r * r, '___ π', { hint: 'O = 4πr²' }); },
    () => { const r = rnd(1, 4) * 3; return fill(t(`Kugel: Radius ${r}. Volumen = ?`, `Шар: радиус ${r}. Объём = ?`), 4 * r ** 3 / 3, '___ π', { hint: 'V = 4/3 πr³' }); },
    () => { const [r, h, s] = triple(); return number(t(`Kegel: Radius ${r}, Höhe ${h}. Wie lang ist die Mantellinie?`, `Конус: радиус ${r}, высота ${h}. Чему равна образующая?`), s, { mistakes: [r + h], min: 1, hint: `√(${r}² + ${h}²)` }); },
    () => { const n = rnd(3, 10), p = coin(), [e, k, f] = p ? [2 * n, 3 * n, n + 2] : [n + 1, 2 * n, n + 1]; return fill(t(`Ein konvexer Körper hat ${e} Ecken und ${k} Kanten. Wie viele Flächen hat er?`, `У выпуклого многогранника ${ruN(e, ['вершина', 'вершины', 'вершин'])} и ${ruN(k, ['ребро', 'ребра', 'рёбер'])}. Сколько у него граней?`), f, '___', { hint: t('Ecken - Kanten + Flächen = 2', 'Вершины - рёбра + грани = 2') }); },
];
const ways = (n: number, k: number) => factorial(n) / factorial(n - k);
const KIDS: Forms3 = ['ученик', 'ученика', 'учеников'], OUT: Forms3 = ['ученика', 'учеников', 'учеников'];
const arrangements: Form[] = [
    () => { const n = rnd(3, 8); return fill(t(`${n} Kinder stellen sich in einer Reihe auf. Wie viele Reihenfolgen gibt es?`, `Сколькими способами ${ruN(n, KIDS)} могут встать в ряд?`), factorial(n), '___', { hint: `${n}!` }); },
    () => { const n = rnd(3, 9), k = rnd(2, Math.min(3, n - 1)); return fill(`${n}! / ${n - k}! = ?`, ways(n, k), '___', { hint: Array.from({ length: k }, (_, i) => n - i).join(' × ') }); },
    () => { const n = rnd(4, 15), k = rnd(2, 3); return number(t(`Aus ${n} Kindern werden ${k} für ein Team ausgewählt. Wie viele Möglichkeiten gibt es?`, `Из ${ruN(n, OUT)} выбирают команду из ${k}. Сколько есть вариантов?`), choose(n, k), { mistakes: [ways(n, k), n * k], min: 1, hint: `C(${n},${k})` }); },
    () => { const n = rnd(4, 10), k = rnd(2, 3); return number(k === 2 ? t(`${n} Kinder laufen um die Wette. Wie viele Möglichkeiten gibt es für Platz 1 und 2?`, `В забеге ${ruN(n, KIDS)}. Сколькими способами могут распределиться 1-е и 2-е места?`) : t(`${n} Kinder laufen um die Wette. Wie viele Möglichkeiten gibt es für Platz 1, 2 und 3?`, `В забеге ${ruN(n, KIDS)}. Сколькими способами могут распределиться 1-е, 2-е и 3-е места?`), ways(n, k), { mistakes: [choose(n, k), n * k, n ** k], min: 1 }); },
    () => { const n = rnd(2, 9), k = rnd(2, n < 5 ? 4 : 3); return fill(t(`Ein Code hat ${k} Stellen, an jeder steht eines von ${n} Zeichen. Wie viele Codes gibt es?`, `Код состоит из ${k} знаков, на каждом месте один из ${n} символов. Сколько всего кодов?`), n ** k, '___', { hint: `${n}${sup(k)}` }); },
    () => { const [a, b, c] = [rnd(2, 6), rnd(2, 6), rnd(2, 6)]; return number(t(`Ein Menü besteht aus Vorspeise, Hauptgericht und Nachtisch. Zur Wahl stehen ${a}, ${b} und ${c}. Wie viele Menüs sind möglich?`, `Обед состоит из закуски, горячего и десерта. На выбор их ${a}, ${b} и ${c}. Сколько разных обедов можно составить?`), a * b * c, { mistakes: [a + b + c, a * b + c], min: 1, hint: `${a} × ${b} × ${c}` }); },
    () => { const n = rnd(3, 6), m = rnd(2, 4); return fill(`${n}! + ${m}! = ?`, factorial(n) + factorial(m)); },
];

/* ================= Class 11 ================= */
const X = (n: number) => (n === 0 ? '' : n === 1 ? 'x' : `x${sup(n)}`);
const term = (a: number, n: number) => (n ? times(a, X(n)) : String(a));
const derivatives: Form[] = [
    () => { const n = rnd(2, 15); return fill(`(x${sup(n)})′ = ?`, n, `___${X(n - 1)}`); },
    () => { const a = rnd(2, 12), n = rnd(2, 9); return fill(`(${a}x${sup(n)})′ = ?`, a * n, `___${X(n - 1)}`, { hint: `${a} × ${n}` }); },
    () => { const a = rnd(2, 9), b = nonZero(-9, 9), n = rnd(2, 5); return choice(`(${a}x${sup(n)} ${plus(b)}x)′ = ?`, `${term(a * n, n - 1)} ${plus(b)}`, [`${term(a * n, n)} ${plus(b)}`, `${term(a, n - 1)} ${plus(b)}`, `${term(a * n, n - 1)} ${plus(b)}x`, term(a * n, n - 1)]); },
    () => { const a = rnd(1, 5), b = nonZero(-9, 9), x = rnd(-4, 5); return fill(`f(x) = ${term(a, 2)} ${plus(b)}x. f′(${x}) = ?`, 2 * a * x + b, '___', { hint: `f′(x) = ${2 * a}x ${plus(b)}` }); },
    () => { const a = rnd(2, 9), s = coin(); return choice(`(${a} ${s ? 'sin' : 'cos'} x)′ = ?`, s ? `${a} cos x` : `-${a} sin x`, [`${a} cos x`, `-${a} cos x`, `${a} sin x`, `-${a} sin x`]); },
    () => { const x = rnd(1, 5), n = pick([2, 3]); return number(t(`Steigung von f(x) = x${sup(n)} an der Stelle ${x}?`, `Угловой коэффициент касательной к f(x) = x${sup(n)} в точке x = ${x}?`), n * x ** (n - 1), { mistakes: [x ** n, n * x], min: 0, hint: `f′(x) = ${term(n, n - 1)}` }); },
];
const integrals: Form[] = [
    () => { const n = rnd(1, 9); return choice(`∫ ${X(n)} dx = ?`, `${X(n + 1)}/${n + 1} + C`, [`${X(n + 1)} + C`, `${X(n)}/${n + 1} + C`, `${term(2, n + 1)} + C`, `${X(n + 1)}/${n + 2} + C`]); },
    () => { const n = rnd(1, 6), k = rnd(1, 6); return fill(`∫ ${term(k * (n + 1), n)} dx = ?`, k, `___${X(n + 1)} + C`, { hint: `${k * (n + 1)} ÷ ${n + 1}` }); },
    () => { const n = rnd(1, 12); return fill(`∫₀¹ ${X(n)} dx = ?`, n + 1, '1/___'); },
    () => { const b = rnd(1, 9), k = rnd(1, 5); return fill(`∫₀${sup(b)} ${times(2 * k)} dx = ?`, k * b * b, '___', { hint: `F(x) = ${term(k, 2)}` }); },
    () => { const b = rnd(1, 5), k = rnd(1, 3); return fill(`∫₀${sup(b)} ${term(3 * k, 2)} dx = ?`, k * b ** 3, '___', { hint: `F(x) = ${term(k, 3)}` }); },
    () => { const a = rnd(1, 4), b = rnd(a + 1, 9), c = rnd(1, 12); return number(t(`Fläche unter f(x) = 2x + ${c} von x = ${a} bis x = ${b}?`, `Площадь под графиком f(x) = 2x + ${c} от x = ${a} до x = ${b}?`), b * b - a * a + c * (b - a), { mistakes: [b * b - a * a, b * b + c * b], min: 1, hint: `F(x) = x² + ${c}x` }); },
];
const chances: Form[] = [
    () => { const n = rnd(5, 12), k = rnd(2, 4); return number(t(`Wie viele Kombinationen gibt es: ${k} aus ${n}, ohne Reihenfolge?`, `Сколькими способами можно выбрать ${k} из ${n}, если порядок не важен?`), choose(n, k), { mistakes: [ways(n, k), n * k], min: 1 }); },
    () => { const n = rnd(4, 12), k = rnd(2, 3); return fill(`${n}! / ${n - k}! = ?`, ways(n, k), '___', { hint: Array.from({ length: k }, (_, i) => n - i).join(' × ') }); },
    () => { const n = rnd(2, 6), all = 2 ** n; return choice(t(`Eine Münze wird ${n}-mal geworfen. Wie groß ist die Wahrscheinlichkeit, dass immer Kopf kommt?`, `Монету бросают ${ruN(n, ['раз', 'раза', 'раз'])}. Какова вероятность, что всегда выпадет орёл?`), `1/${all}`, [`1/${2 * n === all ? all + 1 : 2 * n}`, `1/${2 * all}`, `${all - 1}/${all}`, `1/${all / 2 === 2 ? 3 : all / 2}`].filter(f => f !== '1/1')); },
    () => { const n = rnd(2, 6), k = rnd(1, n - 1), all = 2 ** n; return choice(t(`Eine Münze wird ${n}-mal geworfen. Wie wahrscheinlich ist genau ${k}-mal Kopf?`, `Монету бросают ${ruN(n, ['раз', 'раза', 'раз'])}. Какова вероятность, что орёл выпадет ровно ${ruN(k, ['раз', 'раза', 'раз'])}?`), fraction(choose(n, k), all), [fraction(1, all), fraction(k, n), fraction(choose(n, k) + 1, all), fraction(choose(n, k), 2 * all)].filter(f => f !== fraction(choose(n, k), all)), { hint: `C(${n},${k}) ÷ 2${sup(n)}` }); },
    () => { const a = rnd(2, 7), b = rnd(2, 7), all = a + b, p = [a * (a - 1), all * (all - 1)] as const; return choice(t(`In einem Beutel sind ${a} rote und ${b} blaue Kugeln. Zwei werden ohne Zurücklegen gezogen. Wie wahrscheinlich sind beide rot?`, `В мешке красных шаров ${a}, синих ${b}. Достают два шара, не возвращая. Какова вероятность, что оба красные?`), fraction(...p), [fraction(a * a, all * all), fraction(a, all), fraction(b * (b - 1), all * (all - 1)), fraction(2, all)].filter(f => f !== fraction(...p)), { hint: `${a}/${all} × ${a - 1}/${all - 1}` }); },
    () => { const n = rnd(2, 20) * 10, p = rnd(1, 9) * 10; return fill(t(`Ein Versuch gelingt mit ${p} % Wahrscheinlichkeit. Wie viele Erfolge erwartet man bei ${n} Versuchen?`, `Опыт удаётся с вероятностью ${p} %. Сколько успехов ожидается в ${n} опытах?`), n * p / 100, '___', { hint: `${n} × ${p} ÷ 100` }); },
];

/* ================= Class 12 ================= */
const complex = (a: number, b: number) => (b === 0 ? String(a) : `${a || ''}${b < 0 ? '-' : a ? '+' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}i`);
const POWERS_OF_I = ['1', 'i', '-1', '-i'];
const complexNumbers: Form[] = [
    () => { const n = rnd(3, 60); return choice(`i${sup(n)} = ?`, POWERS_OF_I[n % 4], POWERS_OF_I, { hint: t(`i⁴ = 1. Rest von ${n} ÷ 4: ${n % 4}`, `i⁴ = 1. Остаток от ${n} ÷ 4: ${n % 4}`) }); },
    () => { const [a, b, c] = triple(), z = complex(coin() ? a : -a, coin() ? b : -b); return fill(t(`Betrag von ${z} = ?`, `Модуль числа ${z} = ?`), c, '___', { hint: `√(${a}² + ${b}²)` }); },
    () => { const a = nonZero(-9, 9), b = nonZero(-9, 9); return choice(t(`Konjugiert zu ${complex(a, b)}?`, `Сопряжённое к ${complex(a, b)}?`), complex(a, -b), [complex(-a, b), complex(a, b), complex(-a, -b), complex(b, a)]); },
    () => { const [a, b, c, d] = [nonZero(-9, 9), nonZero(-9, 9), nonZero(-9, 9), nonZero(-9, 9)]; return choice(`(${complex(a, b)}) + (${complex(c, d)}) = ?`, complex(a + c, b + d), [complex(a - c, b - d), complex(a + d, b + c), complex(a + c, b - d), complex(a + c + 1, b + d)]); },
    () => { const [a, b, c, d] = [nonZero(-4, 5), nonZero(-4, 5), nonZero(-4, 5), nonZero(-4, 5)]; return choice(`(${complex(a, b)}) × (${complex(c, d)}) = ?`, complex(a * c - b * d, a * d + b * c), [complex(a * c + b * d, a * d + b * c), complex(a * c, b * d), complex(a * c - b * d, a * d - b * c), complex(a * d + b * c, a * c - b * d)], { hint: 'i² = -1' }); },
    () => { const a = nonZero(-9, 9), b = nonZero(-9, 9); return fill(`(${complex(a, b)}) × (${complex(a, -b)}) = ?`, a * a + b * b, '___', { hint: 'a² + b²' }); },
];
const binomial: Form[] = [
    () => { const n = rnd(3, 12), k = rnd(1, Math.min(4, n - 1)); return fill(`C(${n},${k}) = ?`, choose(n, k)); },
    () => { const n = rnd(5, 40), k = rnd(1, Math.floor((n - 1) / 2)); return choice(`C(${n},${k}) = C(${n},?)`, String(n - k), [n - k + 1, n - k - 1, n - k + 2, k + 1, n].filter(x => x !== k && x !== n - k).map(String), { hint: `${n} - ${k}` }); },
    () => { const n = rnd(3, 7), k = rnd(1, n - 1); return number(t(`Welche Zahl steht in (x + 1)${sup(n)} vor ${X(k)}?`, `Какое число стоит в (x + 1)${sup(n)} перед ${X(k)}?`), choose(n, k), { mistakes: [n, k, choose(n, k) + n], min: 1, hint: `C(${n},${k})` }); },
    () => { const n = rnd(3, 10); return fill(t(`Wie viele Teilmengen hat eine Menge mit ${n} Elementen?`, `Сколько подмножеств у множества из ${n} элементов?`), 2 ** n, '___', { hint: `2${sup(n)}` }); },
    () => { const a = rnd(3, 7), b = rnd(3, 7); return number(t(`Aus ${a} Jungen und ${b} Mädchen werden 2 Jungen und 1 Mädchen gewählt. Wie viele Möglichkeiten gibt es?`, `Из мальчиков (${a}) и девочек (${b}) выбирают 2 мальчиков и 1 девочку. Сколько есть вариантов?`), choose(a, 2) * b, { mistakes: [a * b, choose(a, 2) + b, a * (a - 1) * b], min: 1, hint: `C(${a},2) × ${b}` }); },
    () => { const n = rnd(4, 12); return fill(t(`Wie viele Diagonalen hat ein Vieleck mit ${n} Ecken?`, `Сколько диагоналей у выпуклого многоугольника с числом вершин ${n}?`), n * (n - 3) / 2, '___', { hint: `${n} × ${n - 3} ÷ 2` }); },
    () => { const n = rnd(3, 9), k = rnd(1, n - 1); return fill(`C(${n},${k - 1}) + C(${n},${k}) = C(?,${k})`, n + 1, `C(___,${k})`, { hint: t('Das Pascalsche Dreieck', 'Треугольник Паскаля') }); },
];
const divisors = (n: number) => { let all = 0; for (let i = 1; i <= n; i++) if (n % i === 0) all++; return all; };
const isPrime = (n: number) => n > 1 && divisors(n) === 2;
const powerMod = (a: number, n: number, m: number) => { let r = 1; for (let i = 0; i < n; i++) r = r * a % m; return r; };
/** True for every whole number, or not: with the reason */
const CLAIMS: [string, string, boolean, string, string][] = [
    ['n² + n ist für jede ganze Zahl n gerade', 'n² + n чётно при любом целом n', true, 'n(n + 1): eine der beiden Zahlen ist gerade', 'n(n + 1): одно из двух чисел чётное'],
    ['n³ - n ist für jede ganze Zahl n durch 6 teilbar', 'n³ - n делится на 6 при любом целом n', true, 'Das Produkt von drei Zahlen nacheinander', 'Это произведение трёх чисел подряд'],
    ['n² + n + 41 ist für jede natürliche Zahl n eine Primzahl', 'n² + n + 41 — простое число при любом натуральном n', false, 'n = 41: alles ist durch 41 teilbar', 'n = 41: всё делится на 41'],
    ['Die Summe von zwei ungeraden Zahlen ist immer gerade', 'Сумма двух нечётных чисел всегда чётна', true, '(2a + 1) + (2b + 1) = 2(a + b + 1)', '(2a + 1) + (2b + 1) = 2(a + b + 1)'],
    ['Jede Primzahl ist ungerade', 'Каждое простое число нечётно', false, '2 ist eine Primzahl', '2 — простое число'],
    ['√2 ist eine rationale Zahl', '√2 — рациональное число', false, 'Der Beweis durch Widerspruch ist über 2000 Jahre alt', 'Доказано от противного больше 2000 лет назад'],
    ['Das Quadrat einer ungeraden Zahl lässt beim Teilen durch 8 immer den Rest 1', 'Квадрат нечётного числа при делении на 8 всегда даёт остаток 1', true, '(2k + 1)² = 4k(k + 1) + 1', '(2k + 1)² = 4k(k + 1) + 1'],
    ['Eine Quadratzahl kann auf 7 enden', 'Квадрат целого числа может оканчиваться на 7', false, 'Möglich sind nur 0, 1, 4, 5, 6, 9', 'Возможны только 0, 1, 4, 5, 6, 9'],
    ['Die Summe von drei Zahlen nacheinander ist immer durch 3 teilbar', 'Сумма трёх чисел подряд всегда делится на 3', true, '(n - 1) + n + (n + 1) = 3n', '(n - 1) + n + (n + 1) = 3n'],
    ['Die Summe von vier Zahlen nacheinander ist immer durch 4 teilbar', 'Сумма четырёх чисел подряд всегда делится на 4', false, '1 + 2 + 3 + 4 = 10', '1 + 2 + 3 + 4 = 10'],
    ['Die Summe von zwei irrationalen Zahlen ist immer irrational', 'Сумма двух иррациональных чисел всегда иррациональна', false, '√2 + (-√2) = 0', '√2 + (-√2) = 0'],
    ['Die Summe der ersten n ungeraden Zahlen ist n²', 'Сумма первых n нечётных чисел равна n²', true, '1 + 3 + 5 = 9 = 3²', '1 + 3 + 5 = 9 = 3²'],
];
const olympiad: Form[] = [
    () => { const n = rnd(6, 90) * 2; return number(t(`Wie viele Teiler hat ${n}?`, `Сколько делителей у числа ${n}?`), divisors(n), { mistakes: [divisors(n) - 2, divisors(n) + 2], min: 1 }); },
    () => { const a = rnd(2, 9), n = rnd(11, 99), d = powerMod(a, n, 10); return number(t(`Auf welche Ziffer endet ${a}${sup(n)}?`, `На какую цифру оканчивается ${a}${sup(n)}?`), d, { mistakes: [powerMod(a, n + 1, 10), powerMod(a, n + 2, 10), powerMod(a, n + 3, 10)], hint: t('Die letzten Ziffern wiederholen sich', 'Последние цифры повторяются') }); },
    () => { const a = rnd(2, 9), m = pick([3, 5, 7, 9, 11].filter(x => gcd(a, x) === 1)), n = rnd(10, 60); return fill(t(`Welchen Rest lässt ${a}${sup(n)} beim Teilen durch ${m}?`, `Какой остаток даёт ${a}${sup(n)} при делении на ${m}?`), powerMod(a, n, m), '___', { hint: t('Schau dir die Reste der ersten Potenzen an', 'Посмотри на остатки первых степеней') }); },
    () => { const n = rnd(10, 130), five = (x: number): number => (x < 5 ? 0 : Math.floor(x / 5) + five(Math.floor(x / 5))); return fill(t(`Auf wie viele Nullen endet ${n}!?`, `Сколькими нулями оканчивается ${n}!?`), five(n), '___', { hint: t('Zähle, wie oft der Faktor 5 vorkommt', 'Посчитай, сколько раз встречается множитель 5') }); },
    () => { const g = rnd(4, 24), [a, b] = [rnd(2, 7), rnd(2, 9)]; const x = g * a, y = g * b; return coin() ? fill(t(`Größter gemeinsamer Teiler von ${x} und ${y}?`, `Наибольший общий делитель чисел ${x} и ${y}?`), gcd(x, y)) : fill(t(`Kleinstes gemeinsames Vielfaches von ${x} und ${y}?`, `Наименьшее общее кратное чисел ${x} и ${y}?`), x * y / gcd(x, y)); },
    () => { const all = Array.from({ length: 160 }, (_, i) => i + 40), p = pick(all.filter(isPrime)); return choice(t('Welche Zahl ist eine Primzahl?', 'Какое число простое?'), String(p), sample(all.filter(n => !isPrime(n) && n % 2 && n % 5), 3).map(String), { byOptions: true, twin: `prime ${p}` }); },
    () => { const [de, ru, right, whyDe, whyRu] = pick(CLAIMS); return isTrue(t(de, ru), right, { hint: t(whyDe, whyRu) }); },
    () => { const c = rnd(3, 12), k = rnd(2, 5); return number(t(`Im Schrank liegen Socken in ${c} Farben, von jeder Farbe viele. Wie viele muss man im Dunkeln mindestens nehmen, damit sicher ${k} die gleiche Farbe haben?`, `В шкафу лежат носки ${c} цветов, каждого цвета много. Сколько носков надо взять в темноте, чтобы среди них точно было ${k} одного цвета?`), c * (k - 1) + 1, { mistakes: [c * k, c + 1, c * (k - 1)], min: 1, hint: t(`Im schlimmsten Fall hat man erst ${k - 1} von jeder Farbe`, `В худшем случае сначала окажется по ${k - 1} каждого цвета`) }); },
];
export const grade9to12: Record<string, Form[]> = {
    'g9-pr-1': arithmetic,
    'g9-pr-2': geometric,
    'g9-tr-1': trigonometry,
    'g9-vec-1': vectors,
    'g10-log-1': logs,
    'g10-log-2': logRules,
    'g10-st-1': solids,
    'g10-pb-1': arrangements,
    'g11-an-1': derivatives,
    'g11-an-2': integrals,
    'g11-pb-1': chances,
    'g12-cx-1': complexNumbers,
    'g12-cb-1': binomial,
    'g12-ol-1': olympiad,
};
