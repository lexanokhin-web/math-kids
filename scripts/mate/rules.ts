// How the tasks of the olympiad are solved, written without a look at how they are made: what the German text says → what must come out.
import { near } from './calc';

type Value = number | string | boolean;
/** The groups of the text come as numbers where they are numbers. `options` are the German answers. */
type Rule = [RegExp, (g: (number & string)[], options: string[]) => Value];
const nums = (s: string) => s.split(/,\s*/).map(x => Number(x.replace(',', '.')));
/** Emojis of a row, one by one */
export const signs = (s: string) => [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(s.replace(/\s/g, ''))].map(x => x.segment);
const range = (n: number, from = 1) => Array.from({ length: Math.max(0, n) }, (_, i) => i + from);
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
/** Counts instead of a formula: how many ways there are */
const count = (n: number, test: (k: number) => boolean) => range(n).filter(test).length;
const subsets = (n: number, k: number): number => (k === 0 ? 1 : n < k ? 0 : subsets(n - 1, k - 1) + subsets(n - 1, k));
const orders = (n: number, k: number): number => (k === 0 ? 1 : n * orders(n - 1, k - 1));
const clock = (s: string) => { const [h, m] = s.split(':').map(Number); return 60 * h + m; };
const time = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const SIDES: Record<string, number> = { Kreis: 0, Dreieck: 3, Quadrat: 4, Rechteck: 4, Fünfeck: 5, Sechseck: 6, '⭕': 0, '🔺': 3, '⬜': 4, '▬': 4, '⬠': 5, '⬡': 6 };
const FORM: Record<string, string> = {};
for (const [form, list] of [['Kreis', 'Rad Münze Keks CD Teller Donut Vollmond Kompass Ball Sonne'], ['Rechteck', 'Tür Buch Handy Briefumschlag Geldschein Fernseher Bildschirm Eintrittskarte'], ['Dreieck', 'Warnschild Pizza Geodreieck Zelt Tannenbaum'], ['Quadrat', 'Würfelseite Schachbrett'], ['Oval', 'Ei Football']]) for (const w of list.split(' ')) FORM[w] = form;
const formIn = (s: string) => FORM[Object.keys(FORM).find(w => new RegExp(`(^|\\s)${w}(\\s|$)`).test(s)) ?? ''];
const ICON: Record<string, string> = {};
for (const x of 'Äpfel🍎 Birnen🍐 Bücher📕 Autos🚗 Luftballons🎈 Blumen🌸 Zitronen🍋 Möhren🥕 Sterne⭐ Bälle⚽ Katzen🐱 Hunde🐶 Schmetterlinge🦋 Fische🐟 Erdbeeren🍓 Frösche🐸 Pilze🍄 Bienen🐝 Bananen🍌 Schildkröten🐢 Hasen🐰 Bäume🌳 Marienkäfer🐞 Schlüssel🔑'.split(' ')) { const w = /^[A-Za-zÄÖÜäöüß]+/.exec(x)![0]; ICON[w] = x.slice(w.length); }
const LEGS: Record<string, number> = { Spinnen: 8, Käfer: 6, Hunde: 4, Hühner: 2, Pferde: 4, Bienen: 6 };
const KIND = ['Katze Hund Pferd Maus Papagei Fisch Kuh', 'Stuhl Tisch Schrank Bett Sofa', 'Apfel Birne Banane Kirsche Pflaume', 'Auto Bus Zug Fahrrad Flugzeug', 'Hose Jacke Mütze Kleid Hemd', 'Heft Stift Lineal Radiergummi Schulranzen'].map(x => x.split(' '));
const MIRROR = 'AHIMOTUVWXYBCDEK';
const palindrome = (s: string[]) => s.every((x, i) => x === s[s.length - 1 - i]);
/** The shortest group that repeats: what stands at the place with the question mark? */
const repeats = (row: string[], at: number) => {
    for (let p = 1; p < row.length; p++) {
        const unit: (string | undefined)[] = Array(p).fill(undefined);
        if (row.every((x, i) => i === at || (unit[i % p] ??= x) === x) && unit[at % p]) return unit[at % p]!;
    }
    return '';
};
/** Next number of a row: the same step, a growing step, the same factor or two steps in turn */
const follow = (l: number[]) => {
    const d = l.slice(1).map((x, i) => x - l[i]), dd = d.slice(1).map((x, i) => x - d[i]), same = (x: number[]) => x.every(y => y === x[0]), last = l[l.length - 1];
    if (same(d)) return last + d[0];
    if (same(dd)) return last + d[d.length - 1] + dd[0];
    if (l.every((x, i) => !i || x * l[0] === l[i - 1] * l[1])) return last * l[1] / l[0];
    if (d.every((x, i) => x === d[i % 2])) return last + d[d.length % 2];
    if (d.every((x, i) => x === d[i % 3])) return last + d[d.length % 3];
    return NaN;
};
const gapIn = (s: string) => { const l = s.split(', '), at = l.indexOf('?'); return range(200, -50).find(x => { const n = l.map((y, i) => (i === at ? x : Number(y))); return n.every((y, i) => i < 2 || y - n[i - 1] === n[1] - n[0]); }) ?? NaN; };
const frac = (s: string) => { const [a, b] = s.split('/').map(Number); return a / b; };
const best = (options: string[], value: (s: string) => number, high: boolean) => { const all = options.map(value), v = (high ? Math.max : Math.min)(...all); if (all.filter(x => near(x, v)).length > 1) return 'two answers'; return options[all.findIndex(x => x === v)]; };
/** The one that is different from the others */
const only = (options: string[], test: (s: string) => boolean) => { const l = options.filter(test); return l.length === 1 ? l[0] : `${l.length} answers`; };
const primes = (n: number) => n > 1 && range(n).filter(k => n % k === 0).length === 2;
const mod = (a: number, n: number, m: number) => Number(BigInt(a) ** BigInt(n) % BigInt(m));
const sup = (s: string) => Number([...String(s)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
const median = (l: number[]) => [...l].sort((a, b) => a - b)[(l.length - 1) / 2];
/** All throws of a coin, one after the other */
const throws = (n: number, heads: (k: number) => boolean) => count(2 ** n, x => heads([...(x - 1).toString(2)].filter(b => b === '1').length)) / 2 ** n;
const z = (s: string): [number, number] => { const m = /^(-?\d+)?(?:([+-]?)(\d*)i)?$/.exec(s)!; return [Number(m[1] ?? 0), s.includes('i') ? Number(`${m[2]}${m[3] || 1}`) : 0]; };
const zText = (a: number, b: number) => (b === 0 ? `${a}` : `${a || ''}${b < 0 ? '-' : a ? '+' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}i`);
const N = '(-?\\d+(?:,\\d+)?)', P = '([A-Z][a-zäöü]+)', T = '[A-ZÄÖÜ][a-zäöüß]+';
const r = (text: string) => new RegExp(`^${text.replace(/#/g, N).replace(/@/g, P).replace(/%/g, T)}$`, 'u');
/** Positive whole x that fits, there must be exactly one */
const solve = (test: (x: number) => boolean, most = 2000) => { const l = range(most, 0).filter(test); return l.length === 1 ? l[0] : NaN; };

export const RULES: Rule[] = [
    /* Class 1 */
    [r('Wie viele (%)\\? (.+)'), ([w, row]) => { const s = signs(row); return new Set(s).size === 1 && (ICON[w] ?? s[0]) === s[0] ? s.length : NaN; }],
    [r('Das sind # (?:%): (.+)'), ([n, row]) => signs(row).length === n],
    [/^Wie viele (\S+) siehst du hier\? (.+)$/u, ([w, row]) => signs(row).filter(x => x === ICON[w]).length],
    [/^Wie viele (\S+) siehst du\? (.+)$/u, ([w, row]) => signs(row).filter(x => x === ({ Kreise: '🔵', Dreiecke: '🔺', Quadrate: '🟥' } as Record<string, string>)[w]).length],
    [/^Zeige die Zahl (\d+)$/, ([n], o) => only(o, x => signs(x).length === n)],
    [r('Welche Zahl kommt nach #\\?'), ([n]) => n + 1], [r('Welche Zahl steht vor #\\?'), ([n]) => n - 1],
    [r('# steht zwischen # und #'), ([n, a, b]) => a + 1 === n && b - 1 === n],
    [r('Zwischen welchen Zahlen steht #\\?'), ([n]) => `${n - 1} und ${n + 1}`],
    [r('(?:Welche Zahl fehlt|Rückwärts zählen|Zähle weiter|Weiterzählen): (.+)'), ([s]) => gapIn(s)],
    [/^([^\d\s]+) \+ ([^\d\s]+) = \?$/u, ([a, b]) => signs(a).length + signs(b).length],
    [/^Hier sind (\S+)\. Davon komm(?:t|en) (\d+) weg\. Wie viele bleiben\?$/u, ([a, n]) => signs(a).length - n],
    [r('@ hat # (?:%), @ hat #\\. Wie viele insgesamt\\?'), ([, a, , b]) => a + b],
    [r('@ hat # (?:%) und bekommt # dazu\\. .+'), ([, a, b]) => a + b], [r('@ hat # (?:%) und verschenkt #\\. .+'), ([, a, b]) => a - b],
    [r('Auf dem Hof sind # Kinder, # gehen nach Hause\\. .+'), ([a, b]) => a - b], [r('Im Korb sind # (?:%) und # (?:%)\\. .+'), ([a, b]) => a + b],
    [r('@ liest # Seiten morgens und # abends\\. .+'), ([, a, b]) => a + b], [r('# Personen fahren im Bus, # steigen aus\\. .+'), ([a, b]) => a - b],
    [r('@ hat # (?:%), bekommt # geschenkt und gibt dann # ab\\. .+'), ([, a, b, c]) => a + b - c], [r('# Vögel sitzen auf dem Ast\\. # fliegen weg, # kommen dazu\\. .+'), ([a, b, c]) => a - b + c],
    [r('@ hat # (?:%)\\. @ hat # (mehr|weniger)\\. Wie viele hat @\\?'), ([, a, , b, m]) => (String(m) === 'mehr' ? a + b : a - b)],
    [r('@ hat # (?:%), @ hat # mehr\\. Wie viele haben beide zusammen\\?'), ([, a, , b]) => a + (a + b)],
    [r('Zwei Brüder haben zusammen # (?:%)\\. Der Ältere hat # mehr\\. .+'), ([s, d]) => solve(x => x + (x - d) === s)],
    [r('@ hat # (?:%), @ hat # und @ hat #\\. Wie viele haben alle drei\\?'), ([, a, , b, , c]) => a + b + c],
    [r('(?:Was|Welche Zahl) ist (größer|kleiner): # oder #\\?'), ([w, a, b]) => (a === b ? 'Gleich' : String(w) === 'größer' ? Math.max(a, b) : Math.min(a, b))],
    [r('# ist (größer|kleiner) als #'), ([a, w, b]) => (String(w) === 'größer' ? a > b : a < b)],
    [r('Wähle das richtige Zeichen: # ☐ #'), ([a, b]) => (a > b ? '>' : a < b ? '<' : '=')],
    [r('Welche Zahl ist am (größten|kleinsten): (.+)\\?'), ([w, l]) => (String(w) === 'größten' ? Math.max : Math.min)(...nums(l))],
    [r('Welche Zahl ist größer als #, aber kleiner als #\\?'), ([a, b]) => solve(x => x > a && x < b)],
    [r('Wie viele (?:Ecken|Seiten) hat ein (\\S+) \\S+\\?'), ([s]) => SIDES[s]], [r('Ein (\\S+) \\S+ hat # (?:Ecken|Seiten)'), ([s, n]) => SIDES[s] === n],
    [r('Welche Figur hat # (?:Ecken|Seiten)\\?'), ([n], o) => only(o, x => SIDES[x.split(' ')[1]] === n)],
    [r('(.+) sieht aus wie ein …'), ([a], o) => only(o, x => x.split(' ')[1] === formIn(a))], [r('(.+) sieht aus wie ein (\\S+) \\S+'), ([a, f]) => formIn(a) === f],
    [r('Was hat nicht die Form (.+)\\?'), ([f], o) => only(o, x => formIn(x) !== ({ '⭕': 'Kreis', '▬': 'Rechteck', '🔺': 'Dreieck' } as Record<string, string>)[f])],
    [r('Wie viele Ecken zusammen: (.+)\\?'), ([l]) => sum(l.split(' + ').map(x => SIDES[x]))],
    [/^Welcher Buchstabe ist symmetrisch\?$/, (_, o) => only(o, x => MIRROR.includes(x))], [/^Welcher Buchstabe ist nicht symmetrisch\?$/, (_, o) => only(o, x => !MIRROR.includes(x))],
    [/^Der Buchstabe (.) ist symmetrisch$/, ([a]) => MIRROR.includes(a)], [/^Diese Reihe ist symmetrisch: (.+)$/u, ([s]) => palindrome(signs(s))],
    [/^Was fehlt, damit die Reihe symmetrisch ist\? (.+)$/u, ([s]) => { const l = signs(s); return l[l.length - 1 - l.indexOf('❓')]; }],
    [/^Was (?:kommt als Nächstes|fehlt hier)\? (\D+)$/u, ([s]) => { const l = signs(s); return repeats(l, l.indexOf('❓')); }],
    [r('Setze fort: (.+), \\?'), ([l]) => follow(nums(l))],
    [r('Was passt nicht\\? (\\d.+)'), ([l], o) => { const odd = nums(l).filter(n => n % 2).length === 1; return only(o, x => (Number(x) % 2 === 1) === odd); }],
    [r('Was passt nicht\\? (\\D+)'), (_, o) => { const main = KIND.find(k => o.filter(x => k.includes(x)).length === 3); return only(o, x => !main?.includes(x)); }],
    /* Classes 2 to 4 */
    [r('Wie viele (Zehner|Einer) hat die Zahl #\\?'), ([w, n]) => (String(w) === 'Zehner' ? (n - n % 10) / 10 : n % 10)], [r('# Zehner und # Einer – welche Zahl\\?'), ([a, b]) => a * 10 + b],
    [r('# × # ist das Gleiche wie …'), ([a, b], o) => only(o, x => sum(x.split('+').map(Number)) === a * b)],
    [r('Auf jedem der # Teller liegen # .+'), ([a, b]) => a * b],
    [r('Was ist am (längsten|kürzesten)\\?'), ([w], o) => best(o, x => parseInt(x) * ({ mm: 1, cm: 10, dm: 100, m: 1000 } as Record<string, number>)[x.split(' ')[1]], String(w) === 'längsten')],
    [r('Rechne um # (m|dm|cm|mm|h|min)(?: # (cm|mm|min))? = ___ (m|dm|cm|mm|min)'), ([a, u, b, v, w]) => { const S: Record<string, number> = { m: 1000, dm: 100, cm: 10, mm: 1, h: 60, min: 1 }; return (a * S[u] + (b === undefined ? 0 : b * S[v])) / S[w]; }],
    [r('Ein Band ist 1 m lang\\. # cm .+'), ([n]) => 100 - n],
    [r('Ein Film beginnt um (\\S+) und dauert # Minuten\\. .+'), ([a, n]) => time(clock(a) + n)], [r('Es ist (\\S+)\\. Wie spät ist es in # Minuten\\?'), ([a, n]) => time(clock(a) + n)], [r('Es ist (\\S+)\\. Wie spät war es vor # Minuten\\?'), ([a, n]) => time(clock(a) - n)],
    [r('Wie viele Minuten sind es von (\\S+) bis (\\S+)\\?'), ([a, b]) => clock(b) - clock(a)], [r('Es ist # Uhr\\. Wie viel Uhr ist es in # Stunden\\?'), ([a, b]) => (a + b) % 24],
    [r('Wie viele Beine haben # (%)\\?'), ([n, a]) => n * LEGS[a]], [r('Wie viele Beine haben # (%) und # (%) zusammen\\?'), ([n, a, m, b]) => n * LEGS[a] + m * LEGS[b]],
    [r('# (?:Brüder|Schwestern) haben jeweils .+'), ([n]) => n + 1],
    [r('@ steht in einer Reihe: von vorn an #\\. Stelle, von hinten an #\\. .+'), ([, a, b]) => solve(n => n - b + 1 === a)],
    [r('@ ist # Jahre alt, @ ist # Jahre älter\\. Wie alt ist @ in # Jahren\\?'), ([, a, , b, , c]) => a + b + c],
    [r('Welche Zahl hat # Hunderter, # Zehner und # Einer\\?'), ([a, b, c]) => Number(`${a}${b}${c}`)],
    [r('Wie viele (Zehner|Tausender) stecken insgesamt in #\\? .+'), ([w, n]) => Math.floor(n / (String(w) === 'Zehner' ? 10 : 1000))],
    [r('Welche Ziffer steht an der (\\S+)-Stelle in #\\?'), ([w, n]) => { const at = ['Einer', 'Zehner', 'Hunderter', 'Tausender', 'Zehntausender', 'Hunderttausender', 'Millionen', 'Zehnmillionen'].indexOf(w), s = String(n); return Number(s[s.length - 1 - at]); }],
    [r('Der Umfang eines Quadrats mit # cm Seite ist …'), ([a]) => a + a + a + a], [r('(?:Wie groß ist der )?Umfang eines Rechtecks mit # cm und # cm\\? .+'), ([a, b]) => a + b + a + b],
    [r('Ein Dreieck hat die Seiten # cm, # cm und # cm\\. .+'), ([a, b, c]) => (a + b > c && a + c > b && b + c > a ? a + b + c : NaN)], [r('Ein (Quadrat|Dreieck mit gleich langen Seiten) hat # cm Umfang\\. .+'), ([w, u]) => u / (String(w) === 'Quadrat' ? 4 : 3)], [r('Ein Quadrat mit # cm Seite hat # cm Umfang'), ([a, u]) => 4 * a === u],
    [r('Eine Tischplatte hat # Ecken\\. Eine .+'), ([n]) => n + 1], [r('# Pferde ziehen zusammen einen Wagen # km weit\\. .+'), ([, b]) => b], [r('Ein Ei kocht # Minuten\\. .+'), ([a]) => a],
    [r('Ein Baumstamm soll in # Stücke .+'), ([n]) => solve(x => x + 1 === n)], [r('Ein Schnitt durch einen Baumstamm dauert # Minuten\\. .+ in # Stücke zu zersägen\\?'), ([m, n]) => m * (n - 1)], [r('# Bäume stehen in einer Reihe, immer # m .+'), ([n, m]) => sum(range(n - 1).map(() => m))],
    [r('Auf der Wiese sind Hühner und Hasen\\. Zusammen haben sie # Köpfe und # Beine\\. .+'), ([h, b]) => solve(x => 4 * x + 2 * (h - x) === b)],
    [r('Wie schreibt man „(.+)“\\?'), ([w]) => { const [a, b] = w.toLowerCase().split('tausend'); return small(a) * 1000 + small(b); }],
    [r('Runde # auf (Zehner|Hunderter|Tausender)'), ([n, w]) => round(n, w)], [r('# auf (Zehner|Hunderter|Tausender) gerundet ist #'), ([n, w, x]) => round(n, w) === x],
    [r('Die (größte|kleinste) (zwei|drei|vier|fünf|sechs)stellige Zahl\\?'), ([w, n]) => { const k = ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs'].indexOf(n); return Number(String(w) === 'größte' ? '9'.repeat(k) : `1${'0'.repeat(k - 1)}`); }],
    [r('Ein.* fährt # Stunden mit # km/h\\. .+'), ([h, v]) => h * v], [r('Ein.* schafft # km in # Stunden\\. .+'), ([s, h]) => s / h], [r('Ein \\S+ fährt mit # km/h\\. Wie lange dauern # km\\?'), ([v, s]) => s / v],
    [r('Zwei Züge fahren mit # km/h und # km/h .+'), ([v, w]) => v + w], [r('Zwei Autos sind # km voneinander entfernt und fahren mit # km/h und # km/h .+'), ([s, v, w]) => s / (v + w)], [r('Ein Bus fährt mit # km/h, ein Auto mit # km/h\\. .+ nach # Stunden vorn\\?'), ([v, w, h]) => w * h - v * h],
    [r('@ hat # Mützen und # Pullover\\. .+'), ([, a, b]) => a * b], [r('Ein Aufzug braucht von Etage 1 bis Etage # genau # Sekunden\\. .+ bis Etage #\\?'), ([a, s, b]) => s / (a - 1) * (b - 1)],
    [r('@ ist größer als @, @ ist größer als @\\. Wer ist am (kleinsten|größten)\\?'), ([a, b, c, d, w]) => (String(w) === 'größten' ? (a === d ? c : a) : b === c ? d : b)],
    [r('Ein langes Brot bekommt # Schnitte .+'), ([n]) => n + 1], [r('# Kinder geben sich alle einmal die Hand\\. .+'), ([n]) => subsets(n, 2)],
    [r('Wie viele verschiedene dreistellige Zahlen kann man aus den Ziffern (.+) bilden.+'), ([l]) => { const d = nums(l); return count(999, n => n > 99 && [...String(n)].sort().join() === d.sort().join()); }],
    [r('Ich denke mir eine Zahl\\. Ich nehme sie mal # und addiere #\\. Das ergibt #\\. .+'), ([a, b, c]) => solve(x => x * a + b === c)],
    /* Classes 5 to 8 */
    [r('Welcher Bruch ist am (größten|kleinsten)\\?'), ([w], o) => best(o, frac, String(w) === 'größten')], [/^Welcher Bruch ist (nicht )?kleiner als 1 \(.+\)\?$/, ([w], o) => only(o, x => frac(x) < 1 === !w)],
    [r('Welcher Bruch ist gleich (\\S+)\\?'), ([f], o) => only(o, x => near(frac(x), frac(f)))], [r('Wie viel sind (\\S+) von #\\?'), ([f, n]) => frac(f) * n], [r('Schreibe als Bruch: # Ganze und #/# ___/#'), ([n, a, b, c]) => (b === c ? n * b + a : NaN)],
    [r('Schreibe als Zahl mit Komma: # Ganze und # (\\S+)'), ([n, a, w]) => n + a / ({ Zehntel: 10, Hundertstel: 100, Tausendstel: 1000 } as Record<string, number>)[w]],
    [r('Fläche eines Rechtecks mit # cm und # cm\\? .+'), ([a, b]) => a * b], [r('Fläche eines Quadrats mit # cm Seite\\?'), ([a]) => a * a], [r('Volumen eines Würfels mit # cm Kantenlänge\\?'), ([a]) => a * a * a], [r('Volumen eines Quaders mit # cm, # cm und # cm\\? .+'), ([a, b, c]) => a * b * c], [r('Ein Rechteck hat # cm² Fläche\\. Eine Seite ist # cm lang\\. .+'), ([f, a]) => solve(x => x * a === f)],
    [r('Eine Schnecke kriecht einen # m hohen Mast hinauf: am Tag # m hoch, nachts # m runter\\. .+'), ([h, u, d]) => { for (let day = 1, at = 0; ; day++) { at += u; if (at >= h) return day; at -= d; } }],
    [r('Ein Ziegel wiegt # kg und .+'), ([a]) => solve(x => near(x, a + x / 2))], [r('@ und @ sind zusammen # Jahre alt\\. @ ist #-mal so alt wie @\\. .+'), ([, , s, , k]) => solve(x => x + k * x === s)],
    [r('Zwei Zahlen sind zusammen #\\. Ihr Unterschied ist #\\. .+'), ([s, d]) => solve(x => x + (x - d) === s)], [r('Ein Buch hat # Seiten\\. .+'), ([n]) => range(n).join('').length], [r('# Münzen, nur .+ sind zusammen # Euro\\. .+'), ([n, e]) => solve(x => 2 * x + (n - x) === e)],
    [r('Es sind # °C\\. Es wird # Grad (wärmer|kälter)\\. .+'), ([a, d, w]) => (String(w) === 'wärmer' ? a + d : a - d)],
    [r('Maßstab 1:#\\. Wie viele Meter sind # cm .+'), ([m, c]) => m * c / 100], [r('# (?:.+) kosten # Euro\\. Wie viel kosten # .+\\?.+'), ([n, e, m]) => e / n * m], [r('# Pumpen füllen ein Becken in # Stunden\\. Wie viele Stunden brauchen # .+'), ([n, h, m]) => n * h / m],
    [r('Teile # im Verhältnis #:#\\. .+'), ([s, a, b]) => s * Math.min(a, b) / (a + b)], [r('Das #-Fache einer Zahl, vermindert um #, ist #\\. .+'), ([a, b, c]) => solve(x => a * x - b === c)],
    [r('In einem Beutel sind # (\\S+) und # (\\S+) Kugeln\\. Wie groß ist die Wahrscheinlichkeit für (\\S+)\\?'), ([a, w, b, , x]) => (w.toLowerCase().startsWith(x.toLowerCase()) ? a : b) / (a + b)],
    [r('Ein Würfel hat die Zahlen 1 bis #\\. .+ für eine Zahl unter #\\?'), ([n, k]) => count(n, x => x < k) / n], [r('Ein Würfel hat die Zahlen 1 bis #\\. .+ für # oder mehr\\?'), ([n, k]) => count(n, x => x >= k) / n],
    [r('# Mannschaften spielen .+'), ([n]) => subsets(n, 2)], [r('Von A nach B führen # Wege, von B nach C # Wege\\. .+'), ([a, b]) => a * b], [r('Eine Münze wird #-mal geworfen\\. Wie viele .+'), ([n]) => 2 ** n], [r('Etwas passiert mit der Wahrscheinlichkeit (\\S+)\\. .+'), ([f]) => 1 - frac(f)],
    [r('Ein Dreieck hat die Winkel #° und #°\\. .+'), ([a, b]) => 180 - a - b], [r('Ein Winkel ist #° groß\\. .+'), ([a]) => 180 - a], [r('Ein gleichschenkliges Dreieck hat zwei Basiswinkel von je #°\\. .+'), ([a]) => solve(x => x + 2 * a === 180)], [r('Ein gleichschenkliges Dreieck hat an der Spitze #°\\. .+'), ([a]) => solve(x => a + 2 * x === 180)],
    [r('Ein Viereck hat die Winkel #°, #° und #°\\. .+'), ([a, b, c]) => (360 - a - b - c > 0 ? 360 - a - b - c : NaN)], [r('Wie groß ist die Winkelsumme in einem Vieleck mit # Ecken\\?'), ([n]) => 180 * n - 360], [r('Ein rechtwinkliges Dreieck hat einen Winkel von #°\\. .+'), ([a]) => 90 - a],
    [r('Wie groß ist der Mittelwert von (.+)\\?'), ([l]) => sum(nums(l)) / nums(l).length], [r('Was ist der Median von (.+)\\?'), ([l]) => median(nums(l))], [r('Die Summe von # Zahlen ist #\\. .+'), ([n, s]) => s / n], [r('Wie groß ist die Spannweite von (.+)\\?'), ([l]) => Math.max(...nums(l)) - Math.min(...nums(l))],
    [r('Der Mittelwert von vier Zahlen ist #\\. Drei davon sind (.+)\\. Wie .+'), ([m, l]) => solve(x => sum([...nums(l), x]) / 4 === m)], [r('Welcher Wert kommt am häufigsten vor: (.+)\\?'), ([l]) => { const a = nums(l), n = (x: number) => a.filter(y => y === x).length, most = Math.max(...a.map(n)), s = new Set(a.filter(x => n(x) === most)); return s.size === 1 ? [...s][0] : NaN; }],
    [r('Zwischen welchen ganzen Zahlen liegt √#\\?'), ([n]) => { const k = solve(x => x * x < n && (x + 1) ** 2 > n); return `${k} und ${k + 1}`; }],
    [/^x²(?: ([+-]) (\d*)x)?(?: ([+-]) (\d+))? = 0\. (.+)$/, ([s, p, t, q, w]) => {
        const a = s === undefined ? 0 : Number(`${s}${p || 1}`), b = q === undefined ? 0 : Number(`${t}${q}`), l = range(41, -20).filter(x => x * x + a * x + b === 0);
        return l.length !== 2 ? NaN : w.startsWith('Summe') ? l[0] + l[1] : w.startsWith('Produkt') ? l[0] * l[1] : Math.max(...l);
    }],
    [/^(Diskriminante der Gleichung|Wie viele reelle Lösungen hat) x² ([+-]) (\d*)x ([+-]) (\d+) = 0\?$/, ([w, s, p, t, q]) => { const d = Number(`${s}${p || 1}`) ** 2 - 4 * Number(`${t}${q}`); return w.startsWith('Disk') ? d : 1 + Math.sign(d); }],
    [r('x² = #\\. Wie heißt die positive Lösung\\?'), ([n]) => solve(x => x * x === n)],
    [r('Katheten # und #\\. Hypotenuse = \\?'), ([a, b]) => Math.sqrt(a * a + b * b)], [r('Kathete #, Hypotenuse #\\. .+'), ([a, c]) => Math.sqrt(c * c - a * a)],
    [r('In einem rechtwinkligen Dreieck ist die Hypotenuse # lang\\. .+30°\\?'), ([c]) => c * Math.sin(Math.PI / 6)], [r('In einem rechtwinkligen Dreieck liegt eine Kathete der Länge # gegenüber von 30°\\. .+'), ([a]) => a / Math.sin(Math.PI / 6)],
    [r('Ein Dreieck mit den Seiten #, # und # ist rechtwinklig'), l => { const [a, b, c] = [...l].map(Number).sort((x, y) => x - y); return a * a + b * b === c * c; }],
    [r('Eine # m lange Leiter .+ # m von der Wand weg\\. .+'), ([c, a]) => Math.sqrt(c * c - a * a)], [r('Ein Rechteck ist # cm breit und # cm lang\\. .+'), ([a, b]) => Math.hypot(a, b)],
    /* Classes 9 to 12 */
    [r('a1=#, d=#\\. a# = \\?'), ([a, d, n]) => { let x = a; for (let i = 1; i < n; i++) x += d; return x; }], [r('a1=#, a#=#\\. d = \\?'), ([a, n, b]) => (b - a) / (n - 1)], [r('a1=#, d=#\\. Summe der ersten # Glieder = \\?'), ([a, d, n]) => sum(range(n, 0).map(i => a + i * d))], [r('a1=#, d=#\\. Das wievielte Glied ist #\\?'), ([a, d, x]) => solve(n => n > 0 && a + (n - 1) * d === x)], [r('1 \\+ 2 \\+ 3 \\+ … \\+ # = \\?'), ([n]) => sum(range(n))],
    [r('b1=#, q=#\\. b# = \\?'), ([a, q, n]) => { let x = a; for (let i = 1; i < n; i++) x *= q; return x; }], [r('b1=#, b2=#\\. q = \\?'), ([a, b]) => b / a], [r('b1=#, q=#\\. Summe der ersten # Glieder = \\?'), ([b, q, n]) => sum(range(n, 0).map(i => b * q ** i))], [r('Geometrische Folge mit positiven Zahlen: b1=#, b3=#\\. b2 = \\?'), ([a, c]) => Math.sqrt(a * c)], [r('b1=#, q=#\\. Das wievielte Glied ist #\\?'), ([b, q, x]) => solve(n => n > 0 && b * q ** (n - 1) === x, 30)],
    [r('Rechtwinkliges Dreieck: Gegenkathete von α #, Ankathete #, Hypotenuse #\\. (sin|cos|tan) α = \\?'), ([a, b, c, f]) => (near(Math.hypot(a, b), c) ? Math[String(f) as 'sin' | 'cos' | 'tan'](Math.atan2(a, b)) : NaN)], [r('Rechtwinkliges Dreieck: sin α = (\\S+), Hypotenuse #\\. .+'), ([f, c]) => frac(f) * c],
    [/^V1\((-?\d+);(-?\d+)\) ([+-]) V2\((-?\d+);(-?\d+)\) = V\((\?|-?\d+);(\?|-?\d+)\)$/, ([a, b, s, c, d, x]) => { const k = String(s) === '+' ? 1 : -1; return String(x) === '?' ? a + k * c : b + k * d; }],
    [/^V\((-?\d+);(-?\d+)\)\. Länge = \?$/, ([a, b]) => Math.hypot(a, b)], [/^Skalarprodukt von V1\((-?\d+);(-?\d+)\) und V2\((-?\d+);(-?\d+)\) = \?$/, ([a, b, c, d]) => a * c + b * d], [/^(-?\d+) × V\((-?\d+);(-?\d+)\) = \?$/, ([k, a, b]) => `V(${k * a};${k * b})`],
    [/^A\((-?\d+);(-?\d+)\), B\((-?\d+);(-?\d+)\)\. .+$/, ([a, b, c, d]) => `(${c - a};${d - b})`], [/^V1\((-?\d+);(-?\d+)\) und V2\((-?\d+);(-?\d+)\) stehen senkrecht aufeinander$/, ([a, b, c, d]) => a * c + b * d === 0],
    [r('Welche Basis passt\\? log # zur Basis b ist #, .+'), ([n, e]) => solve(x => x ** e === n)],
    [r('Zylinder: Radius #, Höhe #\\. Volumen = .+'), ([a, h]) => a * a * h], [r('Kegel: Radius #, Höhe #\\. Volumen = .+'), ([a, h]) => a * a * h / 3], [r('Zylinder: Radius #, Höhe #\\. Mantelfläche = .+'), ([a, h]) => 2 * a * h], [r('Kugel: Radius #\\. Oberfläche = .+'), ([a]) => 4 * a * a], [r('Kugel: Radius #\\. Volumen = .+'), ([a]) => a * a * a / 3 * 4], [r('Kegel: Radius #, Höhe #\\. Wie lang .+'), ([a, h]) => Math.hypot(a, h)],
    [r('Ein konvexer Körper hat # Ecken und # Kanten\\. .+'), ([e, k]) => 2 - e + k],
    [r('# Kinder stellen sich .+'), ([n]) => orders(n, n)], [r('Aus # Kindern werden # für .+'), ([n, k]) => subsets(n, k)], [r('# Kinder laufen .+ für Platz 1( und 2|, 2 und 3)\\?'), ([n, w]) => orders(n, String(w).includes('3') ? 3 : 2)], [r('Ein Menü besteht aus Vorspeise, Hauptgericht und Nachtisch\\. Zur Wahl stehen #, # und #\\. .+'), ([a, b, c]) => a * b * c], [r('Ein Code hat # Stellen, .+ von # Zeichen\\. .+'), ([k, n]) => n ** k],
    [/^Steigung von f\(x\) = x([²³]) an der Stelle (\d+)\?$/, ([n, x]) => { const e = sup(n), h = 1e-4; return Math.round(((x + h) ** e - (x - h) ** e) / 2 / h * 1000) / 1000; }],
    [/^f\(x\) = (\d*)x² ([+-]) (\d+)x\. f′\((-?\d+)\) = \?$/, ([a, s, b, x]) => { const f = (y: number) => Number(a || 1) * y * y + Number(`${s}${b}`) * y; return Math.round((f(x + 1) - f(x - 1)) / 2); }],
    [r('Fläche unter f\\(x\\) = 2x \\+ # von x = # bis x = #\\?'), ([c, a, b]) => (2 * a + c + 2 * b + c) / 2 * (b - a)],
    [r('Wie viele Kombinationen gibt es: # aus #, ohne Reihenfolge\\?'), ([k, n]) => subsets(n, k)], [r('Eine Münze wird #-mal geworfen\\. .+ immer Kopf kommt\\?'), ([n]) => throws(n, k => k === n)], [r('Eine Münze wird #-mal geworfen\\. Wie wahrscheinlich ist genau #-mal Kopf\\?'), ([n, m]) => throws(n, k => k === m)],
    [r('In einem Beutel sind # rote und # blaue Kugeln\\. Zwei .+ beide rot\\?'), ([a, b]) => subsets(a, 2) / subsets(a + b, 2)], [/^Ein Versuch gelingt mit (\d+) % .+ bei (\d+) Versuchen\?$/, ([p, n]) => p * n / 100],
    [/^i([⁰¹²³⁴-⁹]+) = \?$/, ([n]) => ['1', 'i', '-1', '-i'][sup(n) % 4]], [/^Betrag von (\S+) = \?$/, ([s]) => Math.hypot(...z(s))], [/^Konjugiert zu (\S+)\?$/, ([s]) => { const [a, b] = z(s); return zText(a, -b); }],
    [/^\((\S+i)\) ([+×]) \((\S+i)\) = \?$/, ([s, w, u]) => { const [a, b] = z(s), [c, d] = z(u); return String(w) === '+' ? zText(a + c, b + d) : zText(a * c - b * d, a * d + b * c); }],
    [/^Welche Zahl steht in \(x \+ 1\)([³-⁹]) vor x([²-⁹]?)\?$/, ([n, k]) => { let p = [1]; for (let i = 0; i < sup(n); i++) p = [...p, 0].map((x, j) => x + (p[j - 1] ?? 0)); return p[k ? sup(k) : 1]; }],
    [r('Wie viele Teilmengen hat eine Menge mit # Elementen\\?'), ([n]) => sum(range(n + 1, 0).map(k => subsets(n, k)))], [r('Aus # Jungen und # Mädchen .+'), ([a, b]) => subsets(a, 2) * b], [r('Wie viele Diagonalen hat ein Vieleck mit # Ecken\\?'), ([n]) => subsets(n, 2) - n],
    [r('Wie viele Teiler hat #\\?'), ([n]) => count(n, k => n % k === 0)], [/^Auf welche Ziffer endet (\d)([⁰¹²³⁴-⁹]+)\?$/, ([a, n]) => mod(a, sup(n), 10)], [/^Welchen Rest lässt (\d)([⁰¹²³⁴-⁹]+) beim Teilen durch (\d+)\?$/, ([a, n, m]) => mod(a, sup(n), m)],
    [r('Auf wie viele Nullen endet #!\\?'), ([n]) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return /0*$/.exec(String(f))![0].length; }],
    [r('Größter gemeinsamer Teiler von # und #\\?'), ([a, b]) => Math.max(...range(a).filter(k => a % k === 0 && b % k === 0))], [r('Kleinstes gemeinsames Vielfaches von # und #\\?'), ([a, b]) => range(b).map(k => k * a).find(x => x % b === 0)!],
    [/^Welche Zahl ist eine Primzahl\?$/, (_, o) => only(o, x => primes(Number(x)))], [r('Im Schrank liegen Socken in # Farben, .+ sicher # die gleiche .+'), ([c, k]) => { let n = 0; for (let i = 1; i < k; i++) n += c; return n + 1; }],
    /* The claims, tried out */
    [/^n² \+ n ist für jede ganze Zahl n gerade$/, () => range(99, -40).every(n => (n * n + n) % 2 === 0)], [/^n³ - n ist .+ durch 6 teilbar$/, () => range(99, -40).every(n => (n ** 3 - n) % 6 === 0)], [/^n² \+ n \+ 41 ist .+$/, () => range(99).every(n => primes(n * n + n + 41))],
    [/^Die Summe von zwei ungeraden Zahlen ist immer gerade$/, () => range(20).every(a => range(20).every(b => (2 * a + 2 * b - 2) % 2 === 0))], [/^Jede Primzahl ist ungerade$/, () => range(99).filter(primes).every(p => p % 2 === 1)], [/^√2 ist eine rationale Zahl$/, () => range(999).some(b => Number.isInteger(Math.sqrt(2 * b * b)))],
    [/^Das Quadrat einer ungeraden Zahl .+ den Rest 1$/, () => range(99).every(k => (2 * k - 1) ** 2 % 8 === 1)], [/^Eine Quadratzahl kann auf 7 enden$/, () => range(99).some(k => k * k % 10 === 7)], [/^Die Summe von drei Zahlen nacheinander .+$/, () => range(99).every(n => (3 * n + 3) % 3 === 0)], [/^Die Summe von vier Zahlen nacheinander .+$/, () => range(99).every(n => (4 * n + 6) % 4 === 0)],
    [/^Die Summe von zwei irrationalen Zahlen ist immer irrational$/, () => Math.SQRT2 - Math.SQRT2 !== 0], [/^Die Summe der ersten n ungeraden Zahlen ist n²$/, () => range(50).every(n => sum(range(n).map(k => 2 * k - 1)) === n * n)],
];
function round(n: number, w: string) { const to = ({ Zehner: 10, Hunderter: 100, Tausender: 1000 } as Record<string, number>)[w], low = n - n % to; return n % to >= to / 2 ? low + to : low; }
/** Reads a German number below a thousand */
function small(s = ''): number {
    if (!s) return 0;
    const at = s.indexOf('hundert');
    if (at >= 0) return (small(s.slice(0, at)) || 1) * 100 + small(s.slice(at + 7));
    const one = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'].indexOf(s.replace(/^eins$/, 'ein'));
    if (one >= 0) return one;
    const [a, b] = s.includes('und') ? s.split('und') : ['', s];
    return small(a) + ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'].indexOf(b) * 10;
}
