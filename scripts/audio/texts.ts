// Lists every text the app reads aloud, as JSON on stdout. Run by record.py.
// Not listed: word problems with random numbers. The device voice reads those.
import { audioId } from '../../src/audio/id';
import { TEXTS } from '../../src/quiz/texte';
import { QUIZZES } from '../../src/quiz/registry';
import { inWords } from '../../src/quiz/math';
import { CHAPTERS, PLACES } from '../../src/world/places';
import * as s from '../../src/utils/syllablesData';
import { artikelKlasse2List, wortartenKlasse2List } from '../../src/data/grundwortschatzKlasse2';
import { getSmartGermanTime } from '../../src/components/ClockGameView';
import { allGrades } from '../../src/mate/data/topics';
import { translate } from '../../src/mate/hooks/useLocalization';
import { speechText } from '../../src/mate/data/speechText';
import de from '../../src/i18n/texts/de.json';
import ru from '../../src/i18n/texts/ru.json';
import uk from '../../src/i18n/texts/uk.json';
import en from '../../src/i18n/texts/en.json';
import tr from '../../src/i18n/texts/tr.json';

const out: Record<string, Map<string, { lang: string; id: string; text: string; words: boolean; story: boolean; english: boolean }>> = {};
const stats: Record<string, number> = {};
// Higher maths (logarithms, factorials, derivatives ...) is never read well, so it gets no recording
const HIGHER = /log|lim|sin|cos|tan|[₀-₉!^′∫∑∞πΔ]|\b[A-Z]\(|\bf\(/;
const addMath = (lang: string, text: string) => { if (!HIGHER.test(text.replace(/\d!\s*[/=·×+−-]|\d!(?=\S)/g, '^'))) add('olympiad', lang, [text]); };
const add = (part: string, lang: string, texts: string[], timed = false, story = false, english = false) => {
    const map = (out[lang] ??= new Map());
    for (const text of texts) if (text && !map.has(text)) { map.set(text, { lang, id: audioId(text), text, words: timed, story, english }); stats[`${lang} ${part}`] = (stats[`${lang} ${part}`] ?? 0) + 1; }
};

const sentences = [...s.extendedSentences, ...s.lolaSentences, ...s.lolaSentencesLvl2, ...s.elsaAnnaSentences, ...s.lolaStoriesLvl3, ...s.lolaStoriesLvl4];
const story = CHAPTERS.flatMap(c => c.pages.map(p => p.text));
// Sentences and stories get the warm voice. Single words get a voice that only knows German and never reads "Hand" in English.
add('sentences', 'de', sentences, true, true);
add('cards', 'de', [...s.germanPhrases, ...s.generateSyllables(), ...s.twoSyllableWords], true);
add('island', 'de', [...story, ...PLACES.flatMap(p => [p.friend.hello, ...p.friend.lines])], false, true);
add('library', 'de', TEXTS.flatMap(t => [t.title, ...t.paragraphs]), false, true);

add('artikel', 'de', artikelKlasse2List.flatMap(w => [w.word, `${w.gender} ${w.word}. Mehrzahl: ${w.plural}`]));
add('artikel', 'de', ['der', 'die', 'das'].map(g => `Nicht ${g}, versuche es noch einmal!`));
add('wortarten', 'de', wortartenKlasse2List.flatMap(w => [w.word, `Richtig! ${w.word} ist ein ${w.type === 'nomen' ? 'Nomen' : w.type === 'verb' ? 'Verb' : 'Adjektiv'}.`]));
add('wortarten', 'de', ['Nicht ganz, probiere eine andere Spalte!']);

for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 5) add('clock', 'de', [getSmartGermanTime(h, m).spokenText]);
    add('clock', 'de', [`Stelle die Uhr auf ${h} Uhr`, `Super! ${h} Uhr zeigt auf die ${h % 12 || 12}.`]);
}
add('clock', 'de', ['Stelle die Uhr auf 24 Uhr', 'Super! 24 Uhr zeigt auf die 12.']);
for (let h = 1; h <= 12; h++) add('clock', 'de', [`Richtig! ${h} Uhr und ${h + 12} Uhr.`]);

for (const [id, make] of Object.entries(QUIZZES)) for (const level of [1, 2, 3]) for (let i = 0; i < 12000; i++) {
    const q = make(level);
    add('questions', 'de', [q.q], false, false, id === 'englisch-reden');
    if (q.say && id !== 'sachaufgaben') add(`quiz ${id}`, q.lang === 'en-GB' ? 'en' : 'de', [q.say]);
}
add('questions', 'de', TEXTS.flatMap(t => t.questions.map(q => q.q)));
add('quiz zahlwoerter', 'de', Array.from({ length: 1000 }, (_, n) => inWords(n)));

for (const lang of ['ru', 'de'] as const) for (const g of allGrades) for (const t of g.topics) for (const l of t.levels) for (const e of l.exercises) {
    const q = translate(e.question, lang);
    if (e.type === 'fill-blank') addMath(lang, speechText(q + '. ' + translate(e.template, lang).replace('___', lang === 'de' ? 'was?' : 'что?')));
    else if (e.type === 'true-false') addMath(lang, speechText(translate(e.statement, lang) + '. ' + translate('isTrueOrFalse', lang)));
    else addMath(lang, speechText(q));
}

const at = new Map(de.map((text, i) => [text, i]));
for (const [lang, list] of Object.entries({ ru, uk, en, tr })) add('translations', lang, [...sentences, ...story, ...TEXTS.flatMap(t => t.paragraphs)].map(text => list[at.get(text) ?? -1]));

for (const [lang, map] of Object.entries(out)) {
    const list = [...map.values()];
    if (new Set(list.map(x => x.id)).size !== list.length) throw new Error(`two texts share an id: ${lang}`);
    stats[`${lang} chars`] = list.reduce((n, x) => n + x.text.length, 0);
    stats[`${lang} files`] = list.length;
}
console.error(JSON.stringify(stats, null, 1));
console.log(JSON.stringify(Object.values(out).flatMap(m => [...m.values()])));
