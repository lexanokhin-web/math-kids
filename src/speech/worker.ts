// Listens on this device in a thread of its own. The sound stays in memory for one utterance and is thrown away then.
import createVosk, { type Model, type Recognizer, type Vosk } from '@lichess-org/vosk-browser/dist/vosk.worker.js';
import { mayGoOn, NOISE, numberList, understand, understandWish, wishList, wordList, type Word } from './hearing';
import type { Extra, FromWorker, Task, ToWorker, Verdict } from './messages';
import { EXTRAS, numberForms } from './phrases';
import { follow } from './reading';
import { isAlike, soundDistance } from './sounds';
import { makeVocabulary } from './vocabulary';

const page = self as unknown as { postMessage(message: FromWorker): void; onmessage: ((e: MessageEvent<ToWorker>) => void) | null };
const tell = (message: FromWorker) => page.postMessage(message);

/** The model learned from grown-ups. Played a little slower, the higher voice of a child sounds more like one. Deep voices are still understood. */
const LOWER = 1.2;
/** All times in pieces of 0.1 s, see microphone.worklet.ts */
const BEFORE = 4, RIGHT_AFTER = 3, OVER_AFTER = 10, LONGEST = 80;

let vosk: Vosk;
let model: Model;
let vocabulary: ReturnType<typeof makeVocabulary>;
let rate = 48000;

const get = async (url: string) => {
    const answer = await fetch(url);
    if (!answer.ok || !answer.body) throw new Error(`${answer.status} ${url}`);
    return answer;
};
/** The file made by scripts/speech/pack.mjs */
const load = async (modelUrl: string, wasmUrl: string) => {
    const [wasm, packed] = await Promise.all([get(wasmUrl).then(a => a.arrayBuffer()), get(modelUrl)]);
    vosk = await createVosk({ wasmBinary: wasm, print: () => {}, printErr: () => {} });
    vosk.SetLogLevel(-1);
    const all = new Uint8Array(await new Response(packed.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const text = (from: number, to: number) => new TextDecoder().decode(all.subarray(from, to));
    let at = 4 + new DataView(all.buffer).getUint32(0, true);
    const files: string[] = [];
    for (const [name, size] of JSON.parse(text(4, at)) as [string, number][]) {
        if (name === 'words.txt') vocabulary = makeVocabulary(text(at, at + size).split('\n'));
        else {
            const path = `/model/${name}`;
            vosk.FS.mkdirTree(path.slice(0, path.lastIndexOf('/')));
            // Without a copy of its own
            vosk.FS.writeFile(path, all.subarray(at, at + size), { canOwn: true });
            files.push(path);
        }
        at += size;
    }
    model = new vosk.Model('/model');
    // It has read everything now
    files.forEach(f => vosk.FS.unlink(f));
};

let buffer = 0;
let room = 0;
/** True at the end of an utterance */
const give = (to: Recognizer, sound: Float32Array) => {
    if (sound.length > room) { if (room) vosk._free(buffer); room = sound.length; buffer = vosk._malloc(room * 4); }
    const heap = vosk.HEAPF32, at = buffer >> 2;
    for (let i = 0; i < sound.length; i++) heap[at + i] = sound[i] * 32768;
    return to.AcceptWaveform(buffer, sound.length);
};
const wordsOf = (json: string) => (JSON.parse(json) as { result?: Word[] }).result ?? [];

/** The task as the recogniser needs it */
interface Job {
    id: number;
    phrases: string;
    /** Behind the forms of the `count` answers come those of the extras */
    answers?: Answers;
    /** Long words are heard in parts, `of` says which word of the text a part belongs to */
    text?: { parts: (string | null)[]; of: number[]; count: number; read: number; shown: number; words: Answers };
}
interface Answers { forms: string[][]; count: number; extras: Extra[]; right: number | null; typed: boolean }
const prepare = (id: number, task: Task): Job | null => {
    const { extras = [] } = task, known = (list: string[]) => [...new Set(list.flatMap(form => vocabulary.spell(form) ?? []))];
    if (task.kind === 'reading') {
        const parts = task.words.flatMap((word, i) => (vocabulary.spell(word)?.split(' ') ?? [null]).map(part => ({ part: part || null, i })));
        const text = parts.flatMap(p => p.part ?? []);
        if (!text.length) return null;
        // A word that sounds like one of the text belongs to the text
        const forms = extras.map(name => known(EXTRAS[name]).filter(form => !text.some(word => soundDistance(form, word) <= 1.5)));
        return {
            id, phrases: JSON.stringify(wordList([[text.join(' ')], ...forms], { weight: 4, others: text })),
            text: { parts: parts.map(p => p.part), of: parts.map(p => p.i), count: task.words.length, read: 0, shown: 0, words: { forms, count: 0, extras, right: null, typed: false } },
        };
    }
    if (task.kind === 'answers' && task.right === null) {
        const forms = task.forms.map(list => [...new Set(list.flatMap(form => vocabulary.spell(form) ?? vocabulary.spellAround(form, NOISE)))]), more = extras.map(name => known(EXTRAS[name]));
        return { id, phrases: JSON.stringify(wishList(forms, more)), answers: { forms: [...forms, ...more], count: forms.length, extras, right: null, typed: false } };
    }
    const { right } = task, typed = task.kind === 'number', forms = typed ? Array.from({ length: task.upTo + 1 }, (_, n) => numberForms(n)) : task.forms.map(known);
    if (!forms.every(list => list.length)) return null;
    // Where an answer sounds like "ja", only the answer counts. "nein" and "neun" are told apart.
    const more = extras.map(name => known(EXTRAS[name]).filter(word => typed || name === 'no' ? !forms.flat().includes(word) : !forms.flat().some(form => soundDistance(form, word) <= 1.5)));
    const phrases = task.kind === 'number' ? numberList(task.right, task.upTo, more) : wordList([...forms, ...more]);
    return { id, phrases: JSON.stringify(phrases), answers: { forms: [...forms, ...more], count: forms.length, extras, right, typed } };
};

let job: Job | null = null;
interface Utterance { recognizer: Recognizer; pieces: Float32Array[]; quiet: number; loud: number }
let now: Utterance | null = null;
/** How loud the room is when nobody speaks */
let floor = 0.002;
let before: Float32Array[] = [];
let loudBefore = false;

const listenAt = (told: number) => {
    // The recogniser works with 16 kHz and cannot be told less
    const recognizer = new vosk.Recognizer(model, Math.max(16000, Math.round(told / 100) * 100), job!.phrases);
    recognizer.SetWords(true);
    return recognizer;
};
const end = (over = true) => {
    if (!now) return;
    now.recognizer.delete();
    now = null;
    if (over) tell({ type: 'hearing', on: false });
};

const report = (verdict: Verdict, answer: number | null, { count, right }: Answers) => {
    // Where one word is only offered, like "weiter", everything else is just talk
    if (count < 2 && (verdict === 'wrong' || verdict === 'maybe' || verdict === 'nothing')) return;
    tell({ type: 'heard', id: job!.id, verdict, answer });
    // In a menu the page may stay as it is, if the child names what is open already
    if (verdict === 'right' && right !== null) job = null;
};
const hearing = ({ right, count }: Answers) => (right === null && count ? understandWish : understand);
const judge = (words: Word[], task: Answers, pieces: Float32Array[]) => {
    const { forms, count, extras, right, typed } = task, find = hearing(task), first = find(words, forms, count);
    if (right !== null && first.answer === right) { report('right', right, task); return; }
    // Not the right answer: listen once more, now without the lower voice
    const again = listenAt(rate);
    for (const piece of pieces) if (give(again, piece)) break;
    const second = find(wordsOf(again.FinalResult()), forms, count);
    again.delete();
    if (right !== null && second.answer === right) { report('right', right, task); return; }
    const answer = first.answer ?? second.answer;
    if (answer === null) {
        // Much longer than any answer: people are talking to each other
        const most = Math.max(0, ...forms.slice(0, count).map(list => list[0]?.split(' ').length ?? 0));
        if (pieces.length < 25 + 8 * most) report('nothing', null, task);
        return;
    }
    // In a menu a name heard twice is enough: nothing is counted there, and whatever was not meant is hardly ever the same name twice
    const [less, more] = [first.sure, second.sure].sort((a, b) => a - b), clear = first.answer === second.answer && more >= 0.9 && less >= (right === null && count ? 0.6 : 0.9);
    if (answer >= count) report(clear ? extras[answer - count] : 'nothing', null, task);
    else if (right === null) report(clear ? 'right' : 'maybe', answer, task);
    else report(clear && !typed && !isAlike(forms[right][0], forms[answer][0]) ? 'wrong' : 'maybe', answer, task);
};

const readOn = (text: NonNullable<Job['text']>, heard: string, over: boolean) => {
    const at = follow(text.parts, text.read, heard.split(' '));
    const shown = at === text.parts.length ? text.count : text.of[at];
    if (shown > text.shown) { text.shown = shown; tell({ type: 'read', id: job!.id, count: shown }); }
    if (over) text.read = Math.max(text.read, at);
    if (shown === text.count) { end(); job = null; }
};

const finish = (json: string) => {
    const words = wordsOf(json), { pieces, loud } = now!;
    end(false);
    if (job?.text) {
        const { text } = job, { read } = text;
        readOn(text, words.map(w => w.word).join(' '), true);
        // Nothing of the text was read: perhaps "weiter" or "zurück"
        if (text.read === read && words.length && text.words.extras.length) judge(words, text.words, pieces);
    } else if (job?.answers && words.length) judge(words, job.answers, pieces);
    // Listening twice takes a moment on a phone, Foxi is still busy until here
    tell({ type: 'hearing', on: false });
    // A fan or a street: this is how loud the room is
    if (!words.length) floor = Math.max(floor, (loud / pieces.length) * 0.8);
};

const hear = (sound: Float32Array, level: number) => {
    const { recognizer, pieces } = now!;
    pieces.push(sound);
    now!.loud += level;
    now!.quiet = level > Math.max(0.004, floor * 2) ? 0 : now!.quiet + 1;
    if (give(recognizer, sound)) { finish(recognizer.Result()); return; }
    const partial = () => (JSON.parse(recognizer.PartialResult()) as { partial?: string }).partial ?? '';
    if (job?.text) readOn(job.text, partial(), false);
    else if (now!.quiet >= RIGHT_AFTER && job?.answers) {
        const { forms, right, count } = job.answers, text = partial(), { answer } = hearing(job.answers)(text.split(' ').map(word => ({ word, conf: 1 })), forms, count);
        if (answer !== null && (answer >= count || (right === null ? !mayGoOn(text, forms, answer) : answer === right))) { finish(recognizer.FinalResult()); return; }
    }
    if (now && (now.quiet >= OVER_AFTER || pieces.length >= LONGEST)) finish(recognizer.FinalResult());
};

const onSound = (sound: Float32Array) => {
    let sum = 0;
    for (const x of sound) sum += x * x;
    const level = Math.sqrt(sum / sound.length);
    if (now) { hear(sound, level); return; }
    floor = level < floor ? (floor + level) / 2 : Math.min(level, floor * 1.03 + 1e-5);
    before = [...before, sound].slice(-BEFORE);
    // One loud piece alone is a knock or a click
    const loud = level > Math.max(0.006, floor * 3), speaks = loud && loudBefore;
    loudBefore = loud;
    if (!job || !speaks) return;
    now = { recognizer: listenAt(rate / LOWER), pieces: [], quiet: 0, loud: 0 };
    tell({ type: 'hearing', on: true });
    const start = before;
    before = [];
    for (const piece of start) { if (now) hear(piece, level); }
};

const safely = (work: () => void) => { try { work(); } catch (e) { job = null; now = null; tell({ type: 'broken', reason: String(e) }); } };
page.onmessage = ({ data }) => {
    if (data.type === 'load') load(data.model, data.wasm).then(() => tell({ type: 'ready' }), e => tell({ type: 'broken', reason: String(e) }));
    else if (data.type === 'microphone') { rate = data.rate; data.port.onmessage = e => safely(() => onSound(e.data as Float32Array)); }
    else safely(() => {
        end();
        job = data.task && prepare(data.id, data.task);
        if (data.task) tell({ type: 'able', id: data.id, able: job !== null });
    });
};
