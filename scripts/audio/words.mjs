// When does every word of a recording start? Marked by the recogniser of the voice answers. Run by take.py for German texts.
// usage: node scripts/audio/words.mjs <folder> <part> <of>     <folder> has texts.json with [id, text] and the sound as <id>.pcm, 24 kHz, 16 bit
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { voskEngine } from '../speech/vosk-plugin.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), [folder, part, of] = process.argv.slice(2);
/** The recogniser needs a moment of quiet around the words */
const RATE = 24000, BEFORE = 0.3, AFTER = 0.5, PIECE = 4800;

const engine = { name: 'vosk', setup: b => b.onLoad({ filter: /vosk\.worker\.js$/ }, a => ({ contents: voskEngine().transform.call({ error: m => { throw new Error(m); } }, readFileSync(a.path, 'utf8'), a.path.replaceAll('\\', '/')).code, loader: 'js' })) };
const bundled = join(folder, `recogniser-${part}.mjs`);
await build({
    stdin: { contents: `export { default as createVosk } from '@lichess-org/vosk-browser/dist/vosk.worker.js'; export { makeVocabulary } from './src/speech/vocabulary'; export { readingWords } from './src/speech/reading';`, resolveDir: root, loader: 'ts' },
    bundle: true, platform: 'node', format: 'esm', outfile: bundled, plugins: [engine], logLevel: 'error',
});
globalThis.self = { location: { href: 'http://localhost/' } };
const { createVosk, makeVocabulary, readingWords } = await import(`file:///${bundled.replaceAll('\\', '/')}`);

// The file made by scripts/speech/pack.mjs, opened as in src/speech/worker.ts
const vosk = await createVosk({ wasmBinary: readFileSync(join(root, 'node_modules/@lichess-org/vosk-browser/dist/vosk.wasm')), print: () => {}, printErr: () => {} });
vosk.SetLogLevel(-1);
const packed = gunzipSync(readFileSync(join(root, 'public', JSON.parse(readFileSync(join(root, 'src/speech/model.json'), 'utf8')).file)));
let at = 4 + packed.readUInt32LE(0), vocabulary;
for (const [name, size] of JSON.parse(packed.toString('utf8', 4, at))) {
    if (name === 'words.txt') vocabulary = makeVocabulary(packed.toString('utf8', at, at + size).split('\n'));
    else {
        const path = `/model/${name}`;
        vosk.FS.mkdirTree(path.slice(0, path.lastIndexOf('/')));
        vosk.FS.writeFile(path, packed.subarray(at, at + size));
    }
    at += size;
}
const model = new vosk.Model('/model');

const listen = (sound, phrase) => {
    const recognizer = new vosk.Recognizer(model, RATE, JSON.stringify([phrase, '[unk]'])), buffer = vosk._malloc(sound.length * 4), heard = [];
    recognizer.SetWords(true);
    vosk.HEAPF32.set(sound, buffer >> 2);
    for (let i = 0; i < sound.length; i += PIECE) if (recognizer.AcceptWaveform(buffer + i * 4, Math.min(PIECE, sound.length - i))) heard.push(...JSON.parse(recognizer.Result()).result ?? []);
    heard.push(...JSON.parse(recognizer.FinalResult()).result ?? []);
    vosk._free(buffer);
    recognizer.delete();
    return heard;
};
/** Finds the words of the text among the heard ones: the longest common order */
const match = (text, heard) => {
    const most = Array.from({ length: text.length + 1 }, () => new Uint16Array(heard.length + 1)), found = Array(text.length).fill(null);
    for (let i = text.length - 1; i >= 0; i--) for (let j = heard.length - 1; j >= 0; j--) most[i][j] = text[i] === heard[j].word ? most[i + 1][j + 1] + 1 : Math.max(most[i + 1][j], most[i][j + 1]);
    for (let i = 0, j = 0; i < text.length && j < heard.length;) {
        if (text[i] === heard[j].word) found[i++] = heard[j++];
        else if (most[i + 1][j] >= most[i][j + 1]) i++;
        else j++;
    }
    return found;
};

/** The pauses of a recording, each with start and end in seconds */
const pausesOf = sound => {
    const loud = Array.from({ length: Math.floor(sound.length / 240) }, (_, i) => sound.subarray(i * 240, i * 240 + 240).reduce((sum, v) => sum + v * v, 0));
    // 32 dB below the voice, for 150 ms and longer
    const quiet = [...loud].sort((a, b) => a - b)[Math.floor(loud.length * 0.95)] / 1600, pauses = [];
    for (let i = 0, from = 0; i < loud.length; i++) if (loud[i] >= quiet) {
        if (i - from >= 15) pauses.push([from / 100, i / 100]);
        from = i + 1;
    }
    return pauses;
};

const result = {};
let count = 0, unheard = 0;
for (const [id, text] of JSON.parse(readFileSync(join(folder, 'texts.json'), 'utf8')).filter((_, i) => i % of === +part)) {
    const pcm = readFileSync(join(folder, `${id}.pcm`)), length = pcm.length / 2, sound = new Float32Array(length + (BEFORE + AFTER) * RATE);
    for (let i = 0; i < sound.length; i++) sound[i] = Math.random() * 6 - 3;
    for (let i = 0; i < length; i++) sound[BEFORE * RATE + i] += pcm.readInt16LE(i * 2);
    // Long words are heard in parts, names may be unknown
    const words = readingWords(text), parts = words.flatMap((word, i) => (vocabulary.spell(word)?.split(' ') ?? [null]).map(part => ({ part, i })));
    const known = parts.filter(p => p.part), found = match(known.map(p => p.part), listen(sound, parts.map(p => p.part ?? '[unk]').join(' ')));
    const start = Array(words.length).fill(null), end = Array(words.length).fill(null);
    known.forEach(({ i }, k) => {
        if (!found[k]) return;
        start[i] ??= found[k].start - BEFORE;
        end[i] = found[k].end - BEFORE;
    });
    // Words that were not heard share the time between their neighbours by their length
    const guessed = start.map(s => s === null);
    for (let i = 0; i < words.length; i++) {
        if (start[i] !== null) continue;
        let next = i + 1;
        while (next < words.length && start[next] === null) next++;
        const from = i ? end[i - 1] : 0, to = Math.max(from, start[next] ?? length / RATE - 0.3), size = words.slice(i, next).map(w => w.length + 1), all = size.reduce((a, b) => a + b);
        for (let k = i, before = 0; k < next; before += size[k - i], k++) {
            start[k] = from + (to - from) * before / all;
            end[k] = to;
            unheard++;
        }
    }
    // A word that would light up in a pause waits until it can be heard
    for (const [from, to] of pausesOf(sound.subarray(BEFORE * RATE, BEFORE * RATE + length))) {
        const last = start.findLastIndex(s => s < to);
        if (start[last] > from - (guessed[last] ? 0.3 : 0.06)) start[last] = to - 0.03;
    }
    count += words.length;
    result[id] = start.map((s, i) => Math.max(0, Math.round(1000 * Math.max(...start.slice(0, i + 1)))));
}
writeFileSync(join(folder, `words-${part}.json`), JSON.stringify(result));
console.log(`${Object.keys(result).length} texts, ${count} words, ${unheard} of them placed by their length`);
process.exit(0);
