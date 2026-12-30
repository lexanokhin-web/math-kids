// Counts and solves the tasks of the maths olympiad. Run by check.mjs.
import type { Memory } from '../../src/quiz/core';
import { isRightAnswer } from '../../src/mate/data/answer';
import { FORMS, ROUND, keyOf, maker, newRound } from '../../src/mate/data/make';
import { allGrades } from '../../src/mate/data/topics';
import type { AnyExercise, LocalizedString } from '../../src/mate/data/types';
import { calc, near } from './calc';
import { RULES, signs } from './rules';

const TRIES = 4000, ROUNDS = 150, LEAST = 100;
const problems = new Map<string, { n: number; example: string }>();
const say = (where: string, what: string, example = '') => { const text = `${where}: ${what}`, p = problems.get(text); if (p) p.n++; else problems.set(text, { n: 1, example }); };
const text = (s: LocalizedString, lang: 'de' | 'ru') => (typeof s === 'string' ? s : s[lang]);
const plain = (s: string) => s.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, '$1');
const UNIT = / ?(cm²|cm³|km\/h|km|cm|kg|m|h|°)$/;
const V = { x: 1.37 };
const value = (s: string) => calc(plain(s).replace(/ \+ C$/, '').replace(UNIT, ''), V);
const simpson = (f: (x: number) => number, b: number) => { const n = 400, h = b / n; let s = f(0) + f(b); for (let i = 1; i < n; i++) s += f(i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Tasks that are only a sum: is this answer right? Undefined if it is not such a task. */
const fits = (q: string, template: string, answer: string): boolean | undefined => {
    const own = `(${plain(answer)})`, put = (s: string) => calc(s.replace('___', own).replace('?', own), V);
    const both = (s: string) => { const [a, b, c] = s.split('='); return c !== undefined || b === undefined ? NaN : near(put(a), put(b)) ? 1 : isNaN(put(a) + put(b)) ? NaN : 0; };
    let m = /^(.+)\. x = \?$/.exec(q);
    if (m) { const v = calc(plain(answer)), [a, b] = m[1].split('=').map(s => calc(s, { x: v })); return isNaN(a + b) ? undefined : near(a, b); }
    m = /^\((.+)\)′ = \?$/.exec(q);
    if (m) { const h = 1e-5, f = (x: number) => calc(m![1], { x }), d = (f(V.x + h) - f(V.x - h)) / 2 / h, own = value(template ? template.replace('___', answer) : answer); return isNaN(d + own) ? undefined : Math.abs(d - own) < 1e-4 * Math.max(1, Math.abs(d)); }
    m = /^∫₀([⁰¹²³⁴-⁹]) (.+) dx = \?$/.exec(q);
    if (m) return Math.abs(simpson(x => calc(m![2], { x }), UP.indexOf(m[1])) - value(template ? template.replace('___', answer) : answer)) < 1e-3;
    m = /^∫ (.+) dx = \?$/.exec(q);
    if (m) { const F = (x: number) => calc((template ? template.replace('___', answer) : answer).replace(' + C', ''), { x }), h = 1e-5; return Math.abs((F(V.x + h) - F(V.x - h)) / 2 / h - calc(m[1], V)) < 1e-4 * calc(m[1], V); }
    const words = q.replace(/^(Welche Zahl fehlt\?|Löse die Aufgabe|Schreibe als Malaufgabe|Was gehört in die Lücke\?|Wahr\?)$/, '').replace(/^(Berechne|Erweitere den Bruch|Ziehe die Wurzel teilweise|Mache den Nenner rational): /, '').replace(/\. Welche Zahl fehlt\?$/, '');
    let r: number;
    if (template.includes('=')) r = both(template.replace(/−/g, '-'));
    else if (!words) return undefined;
    else if (/[^=]*\?.*=|= .*\S \?$|= C\(.*\?/.test(words)) r = both(words.replace('sin ?', 'sin ?°').replace('cos ?', 'cos ?°'));
    else { const a = calc(plain(words.replace(/ = \?$/, '')), V), b = template ? put(template) : value(answer); r = isNaN(a + b) ? NaN : Number(near(a, b)); }
    return isNaN(r) ? undefined : r === 1;
};

const table: string[] = [], show = process.argv[2] === 'show';
const used = new Set<unknown>();
const solveIt = (at: string, e: AnyExercise, made: boolean) => {
    const de = (s: LocalizedString) => text(s, 'de'), q = de(e.question), template = e.type === 'fill-blank' ? de(e.template) : '';
    const bad = (what: string) => say(at, `${what.replace(/\d+/g, '#')}: ${q} ${template}${e.type === 'true-false' ? de(e.statement) : ''}`.replace(/\d+/g, made ? '#' : '$&').replace(/\p{Extended_Pictographic}+/gu, '*'), `${what} ${JSON.stringify(e).slice(0, 300)}`);
    if (e.type === 'drag-drop') {
        const l = e.correctOrder.map(o => value(de(o)));
        if (new Set(l).size !== l.length) bad('the same twice');
        const start = /^Setze die Zahlenreihe fort: (.+)…$/.exec(q.replace('...', '…'));
        if (start) { const all = [...start[1].split(', ').map(Number), ...l]; if (all.some((x, i) => i > 1 && x - all[i - 1] !== all[1] - all[0])) bad('wrong row'); } else if (/klein nach groß/.test(q)) { if (l.some((x, i) => i > 0 && !(x > l[i - 1]))) bad('wrong order'); } else bad('no rule');
        return;
    }
    if (e.type === 'match-pairs') {
        const rights = e.pairs.map(p => de(p.right));
        if (new Set(rights).size !== rights.length || new Set(e.pairs.map(p => text(p.right, 'ru'))).size !== rights.length) bad('two pairs fit');
        for (const p of e.pairs) {
            const a = value(de(p.left)), b = value(de(p.right));
            if (!isNaN(a + b) ? !near(a, b) : /Seitenanzahl/.test(q) ? !({ Dreieck: 3, Quadrat: 4, Rechteck: 4, Fünfeck: 5, Sechseck: 6 } as Record<string, number>)[de(p.left).split(' ')[1]] || parseInt(de(p.right)) !== ({ Dreieck: 3, Quadrat: 4, Rechteck: 4, Fünfeck: 5, Sechseck: 6 } as Record<string, number>)[de(p.left).split(' ')[1]] : /Gegenstand/.test(q) ? made && !RULES.some(([re, f]) => re.test(`Ein ${de(p.left).split(' ').slice(1).join(' ')} sieht aus wie ein ${de(p.right).split(' ')[1]} x`) && f(re.exec(`Ein ${de(p.left).split(' ').slice(1).join(' ')} sieht aus wie ein ${de(p.right).split(' ')[1]} x`)!.slice(1) as never, []) === true) : true) bad(`wrong pair ${de(p.left)} ${de(p.right)}`);
        }
        return;
    }
    const options = e.type === 'multiple-choice' ? e.options.map(de) : [], answer = e.type === 'multiple-choice' ? options[e.correctIndex] : e.type === 'fill-blank' ? de(e.correctAnswer) : '';
    if (e.type === 'multiple-choice') for (const lang of ['de', 'ru'] as const) if (new Set(e.options.map(o => text(o, lang))).size !== options.length) bad('an answer twice');
    if (/ist das Gleiche wie …$/.test(q) && e.type === 'multiple-choice' && e.options.some((o, i) => near(calc(text(o, 'ru')), calc(q.split(' ist')[0])) !== (i === e.correctIndex))) bad('wrong in Russian');
    if (e.type === 'multiple-choice' && (options.length < 3 || !answer)) bad(`${options.length} answers`);
    if (e.type === 'fill-blank' && !isRightAnswer(answer, answer, template)) bad('the own answer is not taken');
    if (e.type === 'true-false') {
        const s = de(e.statement), [a, b] = s.split('='), x = b === undefined ? NaN : calc(a) - calc(b);
        if (!isNaN(x)) { if (near(x, 0) !== e.isTrue) bad('wrong'); return; }
    } else {
        const ok = fits(q, template === '___' ? '' : template, answer);
        if (ok === false) { bad('wrong'); return; }
        if (ok) { for (const o of options) if (o !== answer && e.id !== 'g11a2-1' && fits(q, '', o)) bad(`${o} is right as well`); return; }
    }
    const full = plain(e.type === 'true-false' ? de(e.statement) : `${q}${template && template !== '___' ? ` ${template}` : ''}`);
    for (const rule of RULES) {
        const m = rule[0].exec(full);
        if (!m) continue;
        used.add(rule);
        const groups = m.slice(1).map(g => (g !== undefined && /^-?\d+(,\d+)?$/.test(g) ? Number(g.replace(',', '.')) : g));
        const want = rule[1](groups as never, options);
        const same = (o: string) => (typeof want === 'number' ? near(value(o), want) : o === want);
        if (e.type === 'true-false' ? want !== e.isTrue : !same(answer)) bad(`wrong, should be ${want}`);
        else for (const o of options) if (o !== answer && same(o)) bad(`${o} is right as well`);
        return;
    }
    if (made) bad('no rule');
    else { unsolved++; if (show) table.push(`    no rule: ${full} → ${answer}`); }
};
/** g11a2-1 is about the + C that is missing in one of the answers */
let unsolved = 0;

const strings = (e: AnyExercise): LocalizedString[] => [e.question, ...(e.hint ? [e.hint] : []), ...(e.type === 'fill-blank' ? [e.template, e.correctAnswer] : e.type === 'true-false' ? [e.statement] : e.type === 'match-pairs' ? e.pairs.flatMap(p => [p.left, p.right]) : e.type === 'drag-drop' ? e.correctOrder : e.options)];
/** Both languages say the same numbers, and no letter of the other one slips in */
const checkTexts = (at: string, e: AnyExercise) => {
    for (const s of strings(e)) {
        const de = text(s, 'de'), ru = text(s, 'ru');
        if (/undefined|NaN|null\b(?!en)|Infinity|\[object|\+ -|- -|--| {2}/.test(de + ru)) say(at, `broken text: ${de} | ${ru}`);
        if (/[а-яё]/i.test(de)) say(at, `Russian letters: ${de}`);
        if (/[äöüß]/i.test(ru) || (typeof s !== 'string' && /[a-z]{4}/i.test(ru))) say(at, `German letters: ${ru}`);
        if (typeof s === 'string' && /[a-zäöü]{4}/i.test(s)) say(at, `not translated: ${s}`);
        const n = (t: string) => (plain(t).match(/\d+/g) ?? []).sort().join();
        // German reads 3 × 2 as 2 + 2 + 2, Russian as 3 + 3
        if (typeof s !== 'string' && n(de) !== n(ru) && !/^[\d+ ]+$/.test(de)) say(`${at} numbers differ`, `${de} | ${ru}`.replace(/\d+/g, '#'));
        if (/\b[1]\d (яблоко|груша|год|метр|день)\b/.test(ru)) say(at, ru);
    }
    if (signs(text(e.question, 'de')).length > 190) say(at, `long: ${text(e.question, 'de')}`.replace(/\d+/g, '#'));
};

/** Remembers like a child's device */
const memory = (): Memory => { const seen = new Map<string, number>(); let n = 0; return { when: k => seen.get(k), add: k => { seen.set(k, n++); } }; };
const part = Number(process.argv[3] ?? 0), of = Number(process.argv[4] ?? 1);
let levels = 0, least = Infinity;
allGrades.flatMap(g => g.topics.flatMap(t => t.levels)).forEach((level, nr) => {
    levels++;
    if (nr % of !== part) return;
    const at = level.id, make = maker(level);
    if (!FORMS[at]) say(at, 'no generators');
    for (const e of level.exercises) solveIt(at, e, false);
    if (new Set(level.exercises.map(keyOf)).size !== level.exercises.length) say(at, 'a written task twice');
    const found = new Map<string, string>(), twins = new Set<string>();
    for (let i = 0; i < TRIES; i++) {
        const { exercise: e, key, twin } = make();
        if (!level.exercises.some(x => keyOf(x) === keyOf(e))) { solveIt(at, e, true); checkTexts(at, e); }
        found.set(key, JSON.stringify(e));
        twins.add(twin ?? key);
    }
    least = Math.min(least, twins.size);
    if (found.size < LEAST || twins.size < LEAST) say(at, `only ${found.size} tasks, ${twins.size} without twins`);
    // Many rounds one after the other, and the same for a child that has never played
    const known = memory();
    for (let i = 0; i < ROUNDS; i++) {
        const round = newRound(level, i % 3 ? known : memory());
        if (round.length !== ROUND) say(at, `a round of ${round.length}`);
        const keys = round.map(e => keyOf(e));
        if (new Set(keys).size !== keys.length) say(at, 'a task twice in one round');
        if (new Set(round.map(e => e.id)).size !== round.length) say(at, 'an id twice in one round');
        for (const e of round) known.add(e.id);
    }
    table.push(`${at.padEnd(12)} ${String(found.size).padStart(5)} tasks  ${String(twins.size).padStart(5)} without twins`);
    if (show) for (const e of newRound(level, memory())) table.push(`    ${[text(e.question, 'de'), e.type === 'fill-blank' ? text(e.template, 'de') : e.type === 'true-false' ? text(e.statement, 'de') : ''].join(' ')}  →  ${e.type === 'multiple-choice' ? e.options.map((o, i) => (i === e.correctIndex ? `[${text(o, 'de')}]` : text(o, 'de'))).join(' ') : e.type === 'fill-blank' ? text(e.correctAnswer, 'de') : e.type === 'true-false' ? e.isTrue : e.type === 'drag-drop' ? e.correctOrder.map(o => text(o, 'de')).join(' < ') : e.pairs.map(p => `${text(p.left, 'de')}=${text(p.right, 'de')}`).join(' ')}${e.hint ? `   (${text(e.hint, 'de')})` : ''}\n    ${[text(e.question, 'ru'), e.type === 'fill-blank' ? text(e.template, 'ru') : e.type === 'true-false' ? text(e.statement, 'ru') : ''].join(' ')}${e.hint ? `   (${text(e.hint, 'ru')})` : ''}`);
});
console.log(table.join('\n'));
const lines = [...problems].map(([p, { n, example }]) => `${n}x ${p}${example && `\n      ${example}`}`);
console.log(JSON.stringify({ levels, least, unsolved, problems: lines.length, unused: RULES.filter(r => !used.has(r)).map(r => String(r[0]).slice(0, 70)) }));
if (lines.length) console.log(lines.slice(0, 60).join('\n'));
