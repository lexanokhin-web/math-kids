// Checks the question sets in src/quiz/sets. usage: node scripts/quiz/check.mjs [file with new questions, named <set>.txt]
// Without a file: all sets and their translations. With a file: only the new questions, also against the sets that exist.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

const SETS = join(import.meta.dirname, '../../src/quiz/sets'), LANGS = ['ru', 'uk', 'en', 'tr', 'hy'];
/** How many fields a line has, which one holds the wrong answers and how many of them there are */
const fact = { fields: 4, wrong: 2, count: 3, long: [90, 40, 40, 110] };
const FORMS = {
    englisch: { fields: 3, long: [22, 22, 12] },
    'englisch-reden': { ...fact, long: [90, 44, 44, 110] },
    logik: { fields: 4, wrong: 3, count: 3, long: [44, 44, 24, 24] },
    raetsel: { fields: 4, wrong: 2, count: 2, long: [190, 26, 26, 12] },
    'stimmt-das': { fields: 1, long: [150] },
    geschichten: { long: [90] },
};
const formOf = id => FORMS[id] ?? fact;
const problems = [];
/** Questions without help in a language */
const without = {};
const say = (where, what) => problems.push(`${where}: ${what}`);

export const read = file => {
    const out = [];
    let level = 0;
    readFileSync(file, 'utf8').replace(/^\ufeff/, '').split(/\r?\n/).forEach((raw, i) => {
        const text = raw.trim();
        if (!text) return;
        const head = /^# ([123])$/.exec(text);
        if (head) { level = Number(head[1]); return; }
        out.push({ level, text, nr: i + 1 });
    });
    return out;
};
const plain = text => text.toLowerCase().replace(/[^a-zäöüß0-9а-яёіїєґա-ֆçğışöü ]/g, ' ').replace(/\s+/g, ' ').trim();
const SMALL = new Set('der die das den dem des ein eine einen einem einer und oder ist sind was wer wie wo wann warum womit woraus wozu welche welcher welches welchen in im am an auf mit von vom zu zum zur für hat haben man du dir dich ich mich mir es sie er nicht nur kann gibt heißt tier tiere the a is of'.split(' '));
const words = text => new Set(plain(text).split(' ').filter(w => w.length > 2 && !SMALL.has(w)).map(w => w.slice(0, 6)));
const alike = (a, b) => { const all = new Set([...a, ...b]); let both = 0; for (const w of a) if (b.has(w)) both++; return all.size ? both / all.size : 0; };
const keyOf = (id, text) => id === 'stimmt-das' ? text.slice(1) : id === 'logik' ? text.split('|').slice(0, 2).join('|') : text.split('|')[0];
const answerOf = (id, text) => id === 'logik' ? text.split('|')[2] : id === 'geschichten' || id === 'stimmt-das' ? '' : text.split('|')[1] ?? '';

/** One line of German questions */
const checkLine = (id, { level, text, nr }, file) => {
    const form = formOf(id), fields = text.split('|'), at = `${file}:${nr}`;
    if (!level) say(at, 'stands before the first level');
    if (/"/.test(text) || text.replace(/[^„“]/g, '').replace(/„“/g, '')) say(at, 'quotation marks must be „…“');
    if (/ {2}|\s\||\|\s|;\s|\s;/.test(text)) say(at, 'spaces next to a sign or twice');
    if (fields.some(f => !f)) say(at, 'an empty field');
    if (id === 'geschichten') {
        const wanted = level + 2;
        if (fields.length !== wanted) say(at, `${fields.length} sentences instead of ${wanted}`);
        if (new Set(fields).size !== fields.length) say(at, 'a sentence twice');
        for (const f of fields) if (!/[.!?“]$/.test(f)) say(at, `no full stop: ${f}`);
    } else if (fields.length !== form.fields) { say(at, `${fields.length} fields instead of ${form.fields}`); return; }
    if (id === 'stimmt-das' && !/^[+-][A-ZÄÖÜ].*[.!?]$/.test(text)) say(at, 'must be +Sentence. or -Sentence.');
    fields.forEach((f, i) => {
        const most = form.long[i] ?? form.long[0], parts = i === form.wrong ? f.split(';') : [f];
        for (const p of parts) if ([...p].length > most) say(at, `${[...p].length} signs, at most ${most}: ${p}`);
    });
    if (form.wrong !== undefined) {
        const wrong = fields[form.wrong].split(';'), right = fields[form.wrong - 1], all = [right, ...wrong].map(plain);
        if (wrong.length !== form.count) say(at, `${wrong.length} wrong answers instead of ${form.count}`);
        if (new Set([right, ...wrong].map(x => x.trim().toLowerCase())).size !== wrong.length + 1) say(at, `an answer twice: ${all.join(', ')}`);
        const lengths = wrong.map(w => w.length);
        if (right.length > 20 && right.length > 1.7 * Math.max(...lengths)) say(at, `the right answer is much longer than the others: ${right}`);
    }
    if (form === fact || id === 'englisch-reden') {
        if (!/[?!…]\s*[^\s\w?!]*$|[.:!?“…]$/.test(fields[0])) say(at, `no question mark: ${fields[0]}`);
        if (!/[.!?“…]$/.test(fields[3])) say(at, `the explanation has no full stop: ${fields[3]}`);
    }
};

/** Exact repeats in all sets. New questions are also compared with the old ones: a person decides whether they are too close. */
const checkTwins = (id, list, others, near) => {
    const seen = new Map(others.map(o => [plain(keyOf(id, o.text)), o]));
    const all = [...others.map(o => ({ ...o, w: words(keyOf(id, o.text)), a: plain(answerOf(id, o.text)) }))];
    for (const l of list) {
        const key = plain(keyOf(id, l.text)), w = words(keyOf(id, l.text)), a = plain(answerOf(id, l.text));
        const twin = seen.get(key);
        if (twin) say(l.at, `the same question again as in ${twin.at}: ${keyOf(id, l.text)}`);
        else if (near) for (const o of all) {
            const score = alike(w, o.w);
            if (score >= (a && a === o.a ? 0.5 : 0.75) && w.size > 1) { say(l.at, `nearly the same as ${o.at}: ${keyOf(id, l.text)} = ${keyOf(id, o.text)}`); break; }
        }
        seen.set(key, l);
        all.push({ ...l, w, a });
    }
};

const own = process.argv[2], count = list => [1, 2, 3].map(n => list.filter(l => l.level === n).length).join('/');
const load = (file, name) => read(file).map(l => ({ ...l, at: `${name}:${l.nr}` }));
if (own) {
    const id = basename(own, '.txt'), here = join(SETS, `${id}.txt`), list = load(own, basename(own));
    for (const l of list) checkLine(id, l, basename(own));
    checkTwins(id, list, existsSync(here) ? load(here, `sets/${id}.txt`) : [], true);
    console.log(`${id}: ${count(list)} new questions`);
} else {
    let total = 0;
    for (const file of readdirSync(SETS).filter(f => f.endsWith('.txt'))) {
        const id = basename(file, '.txt'), list = load(join(SETS, file), file);
        for (const l of list) checkLine(id, l, file);
        checkTwins(id, list, [], false);
        const missing = [];
        for (const lang of LANGS) {
            // Who is helped in English would only see the answers there
            if (id === 'englisch' && lang === 'en') continue;
            const other = join(SETS, lang, file);
            if (!existsSync(other)) { missing.push(lang); continue; }
            checkTranslation(id, lang, list, load(other, `${lang}/${file}`));
        }
        total += list.length;
        console.log(`${id.padEnd(16)} ${count(list)}${missing.length ? `  no translation: ${missing.join(' ')}` : ''}`);
    }
    // The questions of the text library stand below the texts, only their translations are here
    const texts = readFileSync(join(SETS, '../texte.ts'), 'utf8').split(/\r?\n/).filter(l => l.startsWith('? ')).map(l => ({ level: 0, text: l.slice(2) }));
    for (const lang of LANGS) {
        const other = join(SETS, lang, 'texte.txt');
        if (existsSync(other)) checkTranslation('texte', lang, texts, load(other, `${lang}/texte.txt`)); else console.log('texte            no translation:', lang);
    }
    console.log(`${total} lines in all sets, without help: ${Object.entries(without).map(([lang, n]) => `${lang} ${n}`).join(', ') || 'none'}`);
}

/** A translation has the same lines and signs in the same places. At the end of a level lines may be missing: then these questions have no help. */
function checkTranslation(id, lang, list, other) {
    for (const level of new Set([...list, ...other].map(l => l.level))) {
        const own = list.filter(l => l.level === level), there = other.filter(l => l.level === level), less = own.length - there.length;
        if (less < 0 || (less && !level)) say(`${lang}/${id}`, `level ${level}: ${there.length} lines instead of ${own.length}`);
        else if (less) without[lang] = (without[lang] ?? 0) + less;
        compare(id, lang, own, there);
    }
}
function compare(id, lang, list, other) {
    const signs = text => text.replace(/[^|;]/g, '');
    const own = { ru: /[а-яё]/i, uk: /[а-яіїєґ]/i, en: /[a-z]/i, tr: /[a-zçğıöşü]/i, hy: /[ա-և]/i }[lang], foreign = { ru: /[ա-և]/i, uk: /[ա-ևыэёъ]/i, en: /[а-яա-և]/i, tr: /[а-яա-և]/i, hy: /[а-я]/i }[lang];
    list.forEach((l, i) => {
        const o = other[i];
        if (!o) return;
        if (id === 'englisch') { if (/[|;]/.test(o.text)) say(o.at, 'only one word is wanted here'); }
        else if (signs(o.text) !== signs(l.text)) say(o.at, `other signs than in German: ${o.text} | ${l.text}`);
        if (id === 'stimmt-das' && o.text[0] !== l.text[0]) say(o.at, 'begins with another sign than in German');
        if (o.text.split(/[|;]/).some(f => !f.trim())) say(o.at, 'an empty field');
        if (!own.test(o.text) && /[a-zäöü]{3}/i.test(l.text)) say(o.at, `not translated: ${o.text}`);
        if (foreign.test(o.text)) say(o.at, `letters of another language: ${o.text}`);
        if (id !== 'englisch' && id !== 'stimmt-das' && lang !== 'en' && /[„“][^„“]*$/.test(o.text) && (o.text.match(/[„“”«»"]/g) ?? []).length % 2) say(o.at, `a quotation mark is missing: ${o.text}`);
        const wrong = formOf(id).wrong, fields = o.text.split('|');
        if (wrong !== undefined && fields[wrong]) {
            const all = [fields[wrong - 1], ...fields[wrong].split(';')].map(x => x.trim().toLowerCase());
            if (new Set(all).size !== all.length) say(o.at, `two answers became the same: ${all.join(' / ')}`);
        }
    });
}

console.log(problems.length ? `${problems.length} problems\n${problems.join('\n')}` : 'no problems');
process.exitCode = problems.length ? 1 : 0;
