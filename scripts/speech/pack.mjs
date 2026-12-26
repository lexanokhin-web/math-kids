// Makes the file with the speech model that parents can load. usage: node scripts/speech/pack.mjs <folder>
// <folder> is the unpacked "vosk-model-small-de-0.15" (46 MB, Apache-2.0) from https://alphacephei.com/vosk/models
// The original knows 223 000 words. Here it keeps those of the app and the most frequent ones, and its numbers get 12 bits instead of 32.
// Needed again when new texts bring new words. The script lists those that not even the original knows: they are passed over while reading.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { packNumbers, readWords, trimGraph, writeWords } from './kaldi.mjs';

const FREQUENT = 40000, BITS = 12;
const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), model = process.argv[2];
if (!model) throw new Error('Which folder has the unpacked model?');
const read = file => readFileSync(join(model, file));

const load = async file => {
    const { outputFiles } = await build({ entryPoints: [join(root, file)], bundle: true, write: false, platform: 'node', format: 'esm', loader: { '.json': 'json', '.txt': 'text' } });
    return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
};
const { default: said } = await load('scripts/speech/words.ts'), { makeVocabulary } = await load('src/speech/vocabulary.ts');

const { ids, rare } = readWords(read('graph/Gr.fst'));
const keep = new Set([...rare].sort((a, b) => a[1] - b[1]).slice(0, FREQUENT).map(([id]) => id));
for (const word of [...said, '[unk]', '!SIL', '<eps>', '#0', '<s>', '</s>']) if (ids.has(word)) keep.add(ids.get(word));
const kept = new Map([...ids].filter(([, id]) => keep.has(id)));
// Long words are heard in parts
const { spell } = makeVocabulary([...kept.keys()]), unknown = said.filter(w => !spell(w));
console.log(`${said.length} words in the app, ${kept.size} in the model`);
console.log(`not to be recognised: ${unknown.length}: ${unknown.join(' ')}`);

const files = {
    'am/final.mdl': packNumbers(read('am/final.mdl'), BITS),
    'conf/mfcc.conf': read('conf/mfcc.conf'),
    // Children speak slowly, "fünfund … dreißig": wait a little longer before the answer counts as finished
    'conf/model.conf': Buffer.from(read('conf/model.conf').toString().replace(/(rule2\.min-trailing-silence)=.*/, '$1=0.8')),
    'graph/HCLr.fst': trimGraph(read('graph/HCLr.fst'), keep).file,
    'graph/Gr.fst': writeWords(kept),
    'graph/disambig_tid.int': read('graph/disambig_tid.int'),
    'graph/phones/word_boundary.int': read('graph/phones/word_boundary.int'),
    'ivector/final.dubm': read('ivector/final.dubm'),
    'ivector/final.ie': packNumbers(read('ivector/final.ie'), BITS),
    'ivector/final.mat': read('ivector/final.mat'),
    'ivector/global_cmvn.stats': read('ivector/global_cmvn.stats'),
    'ivector/online_cmvn.conf': read('ivector/online_cmvn.conf'),
    'ivector/splice.conf': read('ivector/splice.conf'),
    'words.txt': Buffer.from([...kept.keys()].join('\n')),
};
// One file: length of the list, the list as JSON, then everything one after the other. See src/speech/worker.ts
const list = Buffer.from(JSON.stringify(Object.entries(files).map(([name, data]) => [name, data.length]))), size = Buffer.alloc(4);
size.writeUInt32LE(list.length);
const packed = gzipSync(Buffer.concat([size, list, ...Object.values(files)]), { level: 9 });
const name = `de-${createHash('sha256').update(packed).digest('hex').slice(0, 10)}.bin`, out = join(root, 'public/speech');
mkdirSync(out, { recursive: true });
for (const old of readdirSync(out)) if (/^de-.*\.bin$/.test(old)) rmSync(join(out, old));
writeFileSync(join(out, name), packed);
writeFileSync(join(root, 'src/speech/model.json'), `${JSON.stringify({ file: `/speech/${name}`, size: packed.length })}\n`);
console.log(`${name}: ${(packed.length / 1e6).toFixed(1)} MB`);
