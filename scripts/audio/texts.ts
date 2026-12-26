// Lists every text the app reads aloud, as JSON on stdout. Run by record.py, take.py and list.py.
import { audioId } from '../../src/audio/id';
import { TEXTS } from '../../src/quiz/texte';
import { thinking } from '../../src/quiz/logik';
import { QUIZZES } from '../../src/quiz/registry';
import { setTasks } from '../quiz/all';
import { storyTexts } from '../../src/quiz/math';
import { inWords } from '../../src/utils/numberWords';
import { PLACES, STORIES } from '../../src/world/places';
import * as s from '../../src/utils/syllablesData';
import { artikelKlasse2List, wortartenKlasse2List } from '../../src/data/grundwortschatzKlasse2';
import { getSmartGermanTime } from '../../src/utils/germanTime';
import { allGrades } from '../../src/mate/data/topics';
import { translate } from '../../src/mate/hooks/useLocalization';
import { speechText } from '../../src/mate/data/speechText';
import de from '../../src/i18n/texts/de.json';
import ru from '../../src/i18n/texts/ru.json';
import uk from '../../src/i18n/texts/uk.json';
import en from '../../src/i18n/texts/en.json';
import tr from '../../src/i18n/texts/tr.json';

interface Item { lang: string; id: string; text: string; /** Where it is heard */ part: string; /** The story or friend it belongs to */ head?: string; words: boolean; story: boolean; english: boolean }
const out: Record<string, Map<string, Item>> = {};
const stats: Record<string, number> = {};
const add = (part: string, lang: string, texts: string[], { timed = false, story = false, english = false, head }: { timed?: boolean; story?: boolean; english?: boolean; head?: string } = {}) => {
    const map = (out[lang] ??= new Map());
    for (const text of texts) if (text && !map.has(text)) { map.set(text, { lang, id: audioId(text), text, part, head, words: timed, story, english }); stats[`${lang} ${part}`] = (stats[`${lang} ${part}`] ?? 0) + 1; }
};

const sentences = [...s.extendedSentences, ...s.lolaSentences, ...s.lolaSentencesLvl2, ...s.lolaStoriesLvl3, ...s.lolaStoriesLvl4];
const chapters = (['home', 'cloud'] as const).flatMap(isle => STORIES[isle].map((c, i) => ({ isle, head: `${i + 1}: ${c.title}`, texts: c.pages.map(p => p.text) })));
// Sentences and stories get the warm voice. Single words get a voice that only knows German and never reads "Hand" in English.
add('sentences', 'de', sentences, { timed: true, story: true });
add('winter', 'de', s.winterSentences, { timed: true, story: true });
add('cards', 'de', [...s.germanPhrases, ...s.generateSyllables(), ...s.twoSyllableWords], { timed: true });
for (const c of chapters) add(c.isle, 'de', c.texts, { story: true, head: c.head });
for (const p of PLACES) add(p.isle, 'de', [p.friend.hello, ...p.friend.lines], { story: true, head: `${p.friend.name} (${p.friend.kind})` });
for (const t of TEXTS) add('library', 'de', [t.title, ...t.paragraphs], { story: true, head: t.title });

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

for (const [id, make] of Object.entries({ ...QUIZZES, logik: thinking })) for (const level of [1, 2, 3]) for (let i = 0; i < 12000; i++) {
    const q = make(level);
    add('questions', 'de', [q.q]);
    if (q.say) add(`quiz ${id}`, 'de', [q.say]);
}
for (const [id, q] of setTasks) {
    add(id === 'englisch-reden' ? 'questions about English' : 'questions', 'de', [q.q], { english: id === 'englisch-reden' });
    if (q.say) add(`quiz ${id}`, q.lang === 'en-GB' ? 'en' : 'de', [q.say]);
}
add('questions', 'de', TEXTS.flatMap(t => t.questions.map(line => line.split('|')[0])));
add('quiz sachaufgaben', 'de', storyTexts());
add('quiz zahlwoerter', 'de', Array.from({ length: 1000 }, (_, n) => inWords(n)));

for (const lang of ['ru', 'de'] as const) for (const g of allGrades) for (const t of g.topics) for (const l of t.levels) for (const e of l.exercises) {
    const q = translate(e.question, lang);
    if (e.type === 'fill-blank') add('olympiad', lang, [speechText(q + '. ' + translate(e.template, lang).replace('___', lang === 'de' ? 'was?' : 'что?'))]);
    else if (e.type === 'true-false') add('olympiad', lang, [speechText(translate(e.statement, lang) + '. ' + translate('isTrueOrFalse', lang))]);
    else add('olympiad', lang, [speechText(q)]);
}

const at = new Map(de.map((text, i) => [text, i]));
for (const [lang, list] of Object.entries({ ru, uk, en, tr })) {
    const inLang = (texts: string[]) => texts.map(text => list[at.get(text) ?? -1]);
    add('sentences', lang, inLang(sentences));
    add('winter', lang, inLang(s.winterSentences));
    for (const c of chapters) add(c.isle, lang, inLang(c.texts), { head: c.head });
    for (const t of TEXTS) add('library', lang, inLang(t.paragraphs), { head: t.title });
}

for (const [lang, map] of Object.entries(out)) {
    const list = [...map.values()];
    if (new Set(list.map(x => x.id)).size !== list.length) throw new Error(`two texts share an id: ${lang}`);
    stats[`${lang} chars`] = list.reduce((n, x) => n + x.text.length, 0);
    stats[`${lang} files`] = list.length;
}
console.error(JSON.stringify(stats, null, 1));
console.log(JSON.stringify(Object.values(out).flatMap(m => [...m.values()])));
