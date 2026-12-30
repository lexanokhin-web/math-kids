// Checks the tasks of the maths olympiad. usage: node scripts/mate/check.mjs [show]
// At least 100 different tasks in every level, no task twice in a round, every answer worked out again from the German text.
// "show" also prints one round of every level. The levels are shared out between a few processes.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';

const PARTS = 4, dir = mkdtempSync(join(tmpdir(), 'mate-')), file = join(dir, 'check.cjs');
await build({ entryPoints: [join(import.meta.dirname, 'check.ts')], bundle: true, platform: 'node', outfile: file, logLevel: 'error' });
const run = part => new Promise(done => {
    const child = spawn(process.execPath, [file, process.argv[2] ?? 'count', String(part), String(PARTS)], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    child.stdout.setEncoding('utf8').on('data', d => { out += d; });
    child.on('close', code => done({ out, code }));
});
const all = await Promise.all(Array.from({ length: PARTS }, (_, i) => run(i)));
rmSync(dir, { recursive: true });
const sums = [], unused = [];
for (const { out } of all) for (const line of out.split('\n')) if (line.startsWith('{"levels"')) { const s = JSON.parse(line); sums.push(s); unused.push(new Set(s.unused)); } else if (line) console.log(line);
const total = name => sums.reduce((n, s) => n + s[name], 0);
const idle = [...unused[0] ?? []].filter(r => unused.every(u => u.has(r)));
if (idle.length) console.log(`rules that no task needed:\n  ${idle.join('\n  ')}`);
console.log(`${sums[0]?.levels} levels, at least ${Math.min(...sums.map(s => s.least))} different tasks in each, ${total('unsolved')} written tasks without a rule, ${total('problems') || 'no'} problems`);
process.exitCode = total('problems') || all.some(a => a.code) ? 1 : 0;
