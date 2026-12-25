// Paints all pictures of the app from the 3D models and writes them to public/images.
//   1. start the dev server   2. node scripts/art/render.mjs [http://localhost:5173] [word in the file names]
// Needs Google Chrome, no packages. A picture of your own with the same name can simply replace a painted one.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const [base = 'http://localhost:5173', only = '', part = '0/1'] = process.argv.slice(2);
const OUT = join(import.meta.dirname, '../../public');
const CHROME = process.env.CHROME ?? { win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ?? 'google-chrome';

const FRIENDS = { mouse: 'mika', rabbit: 'hoppel', bear: 'bruno', frog: 'fritz', panda: 'pia', owl: 'olga', pig: 'rosa', koala: 'kiki', cat: 'mimi', penguin: 'pepe', hedgehog: 'ida', dragon: 'dilo' };
const HOUSES = { house: 'haus', garden: 'garten', bakery: 'baeckerei', pond: 'teich', playground: 'spielplatz', library: 'buecherei', icecream: 'eisdiele', treehouse: 'baumhaus', windmill: 'muehle', lighthouse: 'leuchtturm', observatory: 'sternwarte', castle: 'schloss' };
const ITEMS = ['🌷', '🍄', '🌲', '🌳', '🌴', '🪨', '🐚', '🦋', '🐞', '🎈', '🏮', '⛲', '🛶', '⛵', '🦢', '⛺', '🎠', '🌈', '🧀', '🌻', '🥨', '🪷', '🪁', '📚', '🍦', '🌿', '🎐', '⚓', '🔭', '🎉'];
const CLOTHES = { scarf: 'neck', bow: 'neck', cape: 'neck', medal: 'neck', glasses: 'face', sunglasses: 'face', stars: 'face', party: 'hat', cap: 'hat', flowers: 'hat', pirate: 'hat', wizard: 'hat', astronaut: 'hat', crown: 'hat' };

// The second island, all in one folder that is not part of the first download (see vite.config.ts)
const CLOUD_FRIENDS = { sheep: 'lotte', hippo: 'hugo', duck: 'emma', elephant: 'toni', lion: 'leo', dog: 'paul', raccoon: 'klecks', turtle: 'trudi', monkey: 'coco', sloth: 'gustav', giraffe: 'greta', unicorn: 'stella' };
const CLOUD_HOUSES = { woolhouse: 'wollstube', teahouse: 'teehaus', post: 'post', bath: 'badehaus', music: 'musik', flight: 'flugschule', atelier: 'malwerkstatt', greenhouse: 'gewaechshaus', circus: 'zirkus', clocktower: 'uhrturm', wheel: 'riesenrad', palace: 'palast' };
const CLOUD_ITEMS = ['☁️', '🍭', '💎', '🐝', '🕊️', '🌟', '🌙', '🧸', '🚀', '🛸', '🧶', '🫖', '💌', '🪣', '🥁', '🦴', '🎨', '🌵', '🍌', '⏰', '🍿', '🪄'];
const CLOUD_CLOTHES = { beanie: 'hat', hearts: 'face', pilot: 'hat', rainbow: 'neck', horn: 'hat', wings: 'neck' };

const jobs = [];
const add = (file, job, name, arg) => jobs.push([file, job, name, arg]);
const fox = { width: 560, height: 600, quality: 0.8 }, friend = { width: 308, height: 330, quality: 0.76 };
for (const [name, mood, pose] of [['steht', 'idle', 'stand'], ['jubelt', 'happy', 'cheer'], ['denkt', 'think', 'think'], ['winkt', 'happy', 'wave'], ['zeigt', 'idle', 'point']]) add(`images/foxi/foxi-${name}.webp`, 'figures', 'figure', { mood, pose, neutral: true, shot: fox });
for (const [id, slot] of Object.entries(CLOTHES)) add(`images/foxi/kleid-${id}.webp`, 'figures', 'figure', { neutral: true, outfit: { [slot]: id }, only: true, shot: fox });
for (const [kind, name] of Object.entries(FRIENDS)) for (const [end, mood, pose] of [['', 'idle', 'stand'], ['-froh', 'happy', 'cheer'], ['-denkt', 'think', 'think']]) add(`images/freunde/freund-${name}${end}.webp`, 'figures', 'figure', { kind, mood, pose, shot: friend });
for (const [id, name] of Object.entries(HOUSES)) for (const stage of [1, 2, 3]) add(`images/bau/bau-${name}-${stage}.webp`, 'buildings', 'place', { id, stage, shot: { width: 340, height: 340, quality: 0.74 } });
ITEMS.forEach((item, i) => add(`images/deko/deko-${i + 1}.webp`, 'things', 'item', { item, shot: { width: 180, height: 180, quality: 0.78 } }));
for (const [id, slot] of Object.entries(CLOUD_CLOTHES)) add(`images/wolken/kleid-${id}.webp`, 'figures', 'figure', { neutral: true, outfit: { [slot]: id }, only: true, shot: fox });
for (const [kind, name] of Object.entries(CLOUD_FRIENDS)) for (const [end, mood, pose] of [['', 'idle', 'stand'], ['-froh', 'happy', 'cheer'], ['-denkt', 'think', 'think']]) add(`images/wolken/freund-${name}${end}.webp`, 'figures', 'figure', { kind, mood, pose, shot: friend });
for (const [id, name] of Object.entries(CLOUD_HOUSES)) for (const stage of [1, 2, 3]) add(`images/wolken/bau-${name}-${stage}.webp`, 'buildings', 'place', { id, stage, shot: { width: 340, height: 340, quality: 0.74 } });
for (const [name, height] of [['ballon', 700], ['insel', 420], ['wolke', 420], ['wolke-froh', 420], ['regenbogen', 420]]) add(`images/wolken/${name}.webp`, 'journey', 'scene', { name, shot: { width: 560, height, quality: 0.78 } });
CLOUD_ITEMS.forEach((item, i) => add(`images/wolken/deko-${i + 1}.webp`, 'things', 'item', { item, shot: { width: 180, height: 180, quality: 0.78 } }));
for (const name of ['gans', 'qualle', 'kamm', 'buerste', 'esel', 'erbse', 'bohne']) add(`images/wort/wort-${name}.webp`, 'words', 'word', { name, shot: { width: 220, height: 220, quality: 0.8 } });
add('images/menue/wiese.webp', 'games', 'meadow', { shot: { width: 1600, height: 440, quality: 0.72 } });
add('images/menue/wolke.webp', 'games', 'sky', { shot: { width: 360, height: 220, quality: 0.7 } });
// Icons for the home screen, the first two with round corners. The ones for the browser tab are drawn by hand, see favicon.svg.
for (const [name, size, more] of [['pwa-192x192', 192, { round: 0.225 }], ['pwa-512x512', 512, { round: 0.225 }], ['apple-touch-icon', 180], ['pwa-maskable-512x512', 512, { eye: [0, 1.66, 9], look: [0.02, 1.66, 0], fov: 14.9 }]]) add(`${name}.png`, 'figures', 'icon', { shot: { width: size, height: size, ...more } });
add('images/foxi/app-icon.webp', 'figures', 'icon', { shot: { width: 144, height: 144, round: 0.225, type: 'image/webp' } });

// Foxi's islands for the start page, until the child has seen the own one
const home = Object.fromEntries(Object.keys(HOUSES).map(id => [id, 2])), upTo = (n, stage) => Object.fromEntries(Object.keys(CLOUD_HOUSES).slice(0, n).map(id => [id, stage]));
const ISLANDS = {
    'wolken-sturm': { isle: 'cloud', built: home, decor: [], story: 5, cloud: { decor: [], story: 1 } },
    'wolken-mitte': { isle: 'cloud', built: { ...home, ...upTo(6, 1) }, decor: [], story: 5, cloud: { decor: [{ id: 1, item: '🍭', x: 150, y: 512 }], story: 3 } },
    'wolken-fertig': { isle: 'cloud', built: { ...home, ...upTo(12, 2) }, decor: [], story: 5, cloud: { decor: [{ id: 1, item: '🍭', x: 150, y: 512 }, { id: 2, item: '🎈', x: 262, y: 516 }, { id: 3, item: '🌟', x: 250, y: 470 }], story: 5 } },
    'insel-sturm': { built: {}, decor: [], story: 1 },
    'insel-mitte': { built: Object.fromEntries(Object.keys(HOUSES).slice(0, 6).map(id => [id, 1])), decor: [{ id: 1, item: '⛵', x: 364, y: 548 }], story: 2 },
    'insel-fertig': { built: Object.fromEntries(Object.keys(HOUSES).map(id => [id, 2])), decor: [{ id: 1, item: '⛵', x: 364, y: 548 }, { id: 2, item: '🌈', x: 118, y: 330 }, { id: 3, item: '⛲', x: 262, y: 502 }], story: 5 },
};

const fileOf = name => `images/${name.startsWith('wolken') ? 'wolken' : 'insel'}/${name}.webp`;

const profile = mkdtempSync(join(tmpdir(), 'mathkids-art-')), port = 9400 + (process.pid % 200);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));
try {
    let page;
    for (let i = 0; i < 100 && !page; i++) { await wait(150); page = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(`${base}/scripts/art/index.html`)}`, { method: 'PUT' }).then(r => r.json()).catch(() => undefined); }
    const ws = new WebSocket(page.webSocketDebuggerUrl), open = new Map();
    await new Promise(r => { ws.onopen = r; });
    let id = 0;
    ws.onmessage = e => { const m = JSON.parse(e.data); open.get(m.id)?.(m); open.delete(m.id); };
    const run = async expression => {
        const m = await new Promise(r => { open.set(++id, r); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
        if (m.error || m.result.exceptionDetails) throw new Error(m.error?.message ?? m.result.exceptionDetails.exception?.description ?? 'failed');
        return m.result.result.value;
    };
    for (let i = 0; i < 300 && !(await run('!!window.studio').catch(() => false)); i++) await wait(200);
    for (const name of JSON.parse(await run(`studio.run('games', 'names')`))) add(`images/${name.startsWith('menue') ? 'menue' : 'spiele'}/${name}.webp`, 'games', 'scene', { name, shot: name.startsWith('menue') ? { width: 112, height: 112, quality: 0.8 } : { width: 384, height: 256, quality: 0.76 } });

    const [mine, all] = part.split('/').map(Number), list = jobs.filter(([file]) => file.includes(only)).filter((_, i) => i % all === mine);
    let sum = 0;
    for (const [file, job, name, arg] of list) {
        const url = await run(`studio.run(${JSON.stringify(job)}, ${JSON.stringify(name)}, ${JSON.stringify(arg)})`), data = Buffer.from(url.split(',')[1], 'base64'), to = join(OUT, file);
        mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, data); sum += data.length;
    }
    for (const [name, world] of Object.entries(ISLANDS)) if (mine === 0 && fileOf(name).includes(only)) {
        const go = JSON.stringify({ spent: 0, bag: {}, clothes: [], outfit: {}, wish: null, ...world });
        await run(`localStorage.setItem('mathkids_world', ${JSON.stringify(go)}); localStorage.setItem('mathkids_lang', 'none'); location.href = '/insel?insel=3d&hell'`);
        await wait(500);
        let there = false;
        for (let i = 0; i < 300 && !there; i++) { await wait(200); there = await run("!!document.querySelector('.isle3d.is-there') && !!window.island").catch(() => false); }
        if (!there) throw new Error('The 3D island did not start');
        await wait(1500);
        const data = Buffer.from((await run('window.island.picture(1000, 620, 0.78)')).split(',')[1], 'base64'), to = join(OUT, fileOf(name));
        mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, data); sum += data.length;
    }
    console.log(`${list.length} pictures, ${Math.round(sum / 1024)} KB`);
    ws.close();
} finally {
    chrome.kill();
    await wait(600);
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* the system cleans up later */ }
}
