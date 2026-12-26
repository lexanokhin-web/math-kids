// Every word a child can say in the app. Used by pack.mjs.
import { TEXTS } from '../../src/quiz/texte';
import { thinking } from '../../src/quiz/logik';
import { QUIZZES } from '../../src/quiz/registry';
import { setTasks } from '../quiz/all';
import { PLACES, STORIES } from '../../src/world/places';
import * as reading from '../../src/utils/syllablesData';
import { SUBJECTS } from '../../src/data/catalog';
import { artikelKlasse2List, wortartenKlasse2List } from '../../src/data/grundwortschatzKlasse2';
import { TIMES_LEVELS } from '../../src/utils/levels';
import { EXTRAS, LEVEL_FORMS, menuForms, spokenForms } from '../../src/speech/phrases';
import { NOISE, wishList, wordList } from '../../src/speech/hearing';
import { NEXT_FORMS } from '../../src/speech/messages';

const words = new Set<string>();
const add = (text: string) => text.toLowerCase().match(/[a-zäöüß]+/g)?.forEach(w => words.add(w));

// The same tasks every time: the file with the model changes only when the texts do
let dice = 1;
Math.random = () => (dice = (dice * 48271) % 2147483647) / 2147483647;
const answers = (options: string[] = []) => options.forEach(o => { add(o); spokenForms(o).forEach(add); });
for (const make of [...Object.values(QUIZZES), thinking]) for (const level of [1, 2, 3]) for (let i = 0; i < 2000; i++) answers(make(level).options);
for (const [id, task] of setTasks) if (!id.startsWith('englisch')) answers(task.options);
// Every list of texts in this file is for reading aloud
for (const list of Object.values(reading)) if (Array.isArray(list)) list.forEach(t => { if (typeof t === 'string') add(t); });
for (const t of TEXTS) [t.title, ...t.paragraphs].forEach(add);
for (const chapters of Object.values(STORIES)) for (const c of chapters) c.pages.forEach(p => add(p.text));
for (const p of PLACES) [p.friend.name, p.friend.hello, ...p.friend.lines].forEach(add);
for (const w of artikelKlasse2List) [w.word, w.gender, w.plural].forEach(add);
for (const w of wortartenKlasse2List) add(w.word);
for (let n = 0; n <= 1000; n++) spokenForms(String(n)).forEach(add);
[...wordList([]), ...wishList([], [])].filter(t => t !== NOISE).forEach(add);
// The names of everything that can be opened
menuForms([...SUBJECTS.flatMap(s => [s.title, ...s.groups.flatMap(g => g.games.map(game => game.title))]), ...TIMES_LEVELS.map(l => l.title), 'Mathe-Olympiade']).flat().forEach(add);
[...Object.values(EXTRAS), ...LEVEL_FORMS, NEXT_FORMS].flat().forEach(add);

export default [...words];
