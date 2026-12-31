import { inWords } from '../utils/numberWords';
import type { Extra } from './messages';
import { sameStart, soundDistance, soundsOf } from './sounds';

export const EXTRAS: Record<Extra, string[]> = {
    yes: ['ja', 'ja genau', 'genau', 'richtig', 'stimmt', 'ja stimmt'],
    no: ['nein', 'falsch', 'nein falsch', 'stimmt nicht'],
    help: ['hilfe', 'hilf mir', 'ich brauche hilfe', 'tipp', 'einen tipp', 'einen tipp bitte'],
    next: ['weiter', 'nächster satz'],
    back: ['zurück', 'geh zurück', 'zurück bitte'],
    up: ['hoch', 'nach oben', 'wieder hoch', 'rauf'],
    down: ['runter', 'nach unten', 'weiter runter', 'weiter nach unten'],
};

/** What the three levels are called, see utils/levels.ts */
export const LEVEL_FORMS = [['einfach', 'leicht'], ['mittel', 'mittelschwer'], ['schwer', 'schwierig']];

const SIGNS: Record<string, string[]> = {
    '+': ['plus'], '−': ['minus'], '-': ['minus'], '×': ['mal'], '·': ['mal'], ':': ['geteilt', 'geteilt durch'], '÷': ['geteilt', 'geteilt durch'],
    '<': ['kleiner', 'kleiner als'], '>': ['größer', 'größer als'], '=': ['gleich', 'ist gleich'],
    '.': ['punkt'], '?': ['fragezeichen'], '!': ['ausrufezeichen'], ',': ['komma'],
};
const UNITS: Record<string, string> = {
    '€': 'euro', ct: 'cent', mm: 'millimeter', cm: 'zentimeter', dm: 'dezimeter', m: 'meter', km: 'kilometer', mg: 'milligramm', g: 'gramm', kg: 'kilogramm', t: 'tonnen', ml: 'milliliter', l: 'liter', '°C': 'grad', '°': 'grad',
};
/** "eine Minute", but "ein Euro" */
const FEMALE = /^(minute|sekunde|stunde|woche|tonne)/;
const ORDINALS: Record<number, string> = { 1: 'erste', 3: 'dritte', 7: 'siebte', 8: 'achte' };

/** How a number is said, the usual way first. Beginners leave gaps in long numbers, so they are allowed in parts too. */
export const numberForms = (n: number): string[] => {
    if (!Number.isInteger(n) || n < 0 || n > 9999) return [];
    if (n >= 1000) return ['tausend', 'eintausend'].slice(n < 2000 ? 0 : 2).concat(n >= 2000 ? [`${inWords(Math.floor(n / 1000))} tausend`, `${inWords(Math.floor(n / 1000))}tausend`] : []).flatMap(t => (n % 1000 ? numberForms(n % 1000).slice(0, 1).map(rest => `${t} ${rest}`) : [t]));
    if (n >= 100) {
        const hundreds = [inWords(n - (n % 100)), ...(n < 200 ? ['hundert'] : [])];
        return hundreds.flatMap(h => (n % 100 ? numberForms(n % 100).map(rest => `${h} ${rest}`) : [h]));
    }
    const ones = n % 10, word = inWords(n);
    if (n === 2) return [word, 'zwo'];
    if (n > 12 && n < 20) return [word, `${inWords(ones)} zehn`];
    if (n > 20 && ones) return [word, `${ones === 1 ? 'ein' : inWords(ones)} und ${inWords(n - ones)}`];
    return [word];
};

const withUnit = (n: number, unit: string) => (n === 1 ? [`${FEMALE.test(unit) ? 'eine' : 'ein'} ${unit}`] : numberForms(n).map(w => `${w} ${unit}`));
const tidy = (text: string) => text.toLowerCase().replace(/[^a-zäöüß ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Everything a child may say for this answer, in the words of the recogniser. Empty if it cannot be said: a picture, a single letter. */
export const spokenForms = (answer: string): string[] => {
    const text = answer.trim();
    if (SIGNS[text]) return SIGNS[text];
    if (/^\d+$/.test(text)) return numberForms(Number(text));
    if (/^\d+\.$/.test(text)) {
        const n = parseInt(text, 10), nth = ORDINALS[n] ?? `${inWords(n)}${n < 20 ? 'te' : 'ste'}`;
        return [nth, `${nth}n`, ...numberForms(n)];
    }
    const money = /^(\d+),(\d\d) €$/.exec(text);
    if (money) {
        const [euro, cent] = [Number(money[1]), Number(money[2])];
        return cent ? withUnit(euro, 'euro').flatMap(e => numberForms(cent).flatMap(c => [`${e} ${c}`, `${e} ${c} cent`, `${e} und ${c} cent`])) : withUnit(euro, 'euro');
    }
    const measure = /^(\d+) ?([^\d\s]+)$/.exec(text);
    if (measure) {
        const n = Number(measure[1]), unit = UNITS[measure[2]] ?? tidy(measure[2]);
        // The number alone is enough where it is the only one, see `answerForms`
        return unit ? [...withUnit(n, unit), ...numberForms(n)] : [];
    }
    const words = tidy(text.replace(/\d+/g, n => ` ${numberForms(Number(n))[0] ?? ''} `));
    // One letter alone sounds like nothing in particular, and a sound is not said like its name
    if (soundsOf(words.replace(/ /g, '')).length < 2 || /[^\p{L}\p{N}\p{P}\s€°]/u.test(text)) return [];
    const noun = words.replace(/^(der|die|das|ein|eine|einen) (?=\S+$)/, '');
    return noun === words ? [words] : [words, noun];
};

/** A question the way it is read aloud, word by word: "7 + 3 = ?" as "sieben plus drei" */
export const readAloud = (text: string): string[] => tidy(text
    .replace(/(\d) ?[:÷] ?(?=\d)/g, '$1 geteilt durch ').replace(/ ?[+−×·=<>] ?/g, sign => ` ${SIGNS[sign.trim()][0]} `).replace(/(\d) - (?=\d)/g, '$1 minus ')
    .replace(/\d+/g, n => ` ${numberForms(Number(n))[0] ?? ''} `)).replace(/ gleich$/, '').split(' ').filter(Boolean);

/** What may be said for the names in a menu. The others still work where nothing can be said for one of them. */
export const menuForms = (names: string[]): string[][] => {
    const all = names.map(name => spokenForms(name.replace(/&/g, ' und ').replace(/\bABC\b/g, 'a b c')));
    return all.map((forms, i) => forms.filter(form => !all.some((other, j) => j < i && other.includes(form))));
};

const isNumber = (answer: string) => /^\d+$/.test(answer.trim());

/** The forms of all answers of a question, or null where the voice is no help: answers that sound (nearly) the same, letters, pictures. */
export const answerForms = (answers: string[]): string[][] | null => {
    const all = answers.map(spokenForms);
    if (all.length < 2 || all.some(forms => !forms.length)) return null;
    // Numbers are measured, even "sieben", "siebzehn" and "siebzig" are told apart
    const mixed = (i: number, j: number) => !(isNumber(answers[i]) && isNumber(answers[j])) && (!soundDistance(all[i][0], all[j][0]) || sameStart(all[i][0], all[j][0]));
    if (all.some((_, i) => all.some((_, j) => j < i && mixed(i, j)))) return null;
    // "7 €" and "7 ct": here only the whole answer counts
    return all.map((forms, i) => forms.filter(f => !all.some((other, j) => j !== i && other.includes(f))));
};
