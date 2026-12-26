import { useSyncExternalStore } from 'react';
import wasmUrl from '@lichess-org/vosk-browser/dist/vosk.wasm?url';
import MODEL from './model.json';
import workletUrl from './microphone.worklet.ts?worker&url';
import workerUrl from './worker.ts?worker&url';

/** Answers with the voice are off until a grown-up switches them on. The menu is a second step: there the microphone goes on together with the app. */
const KEY = 'mathkids_voice_answers', MENU_KEY = 'mathkids_voice_menu', AUTO_KEY = 'mathkids_voice_auto', SEEN_KEY = 'mathkids_voice_seen';
/** Same name as in vite.config.ts: the service worker answers from here */
const CACHE = 'speech';
const SMALL = [wasmUrl, workletUrl, workerUrl];
/** `model` can be an older one, see `checkSpeech` */
export const PARTS = { model: MODEL.file, wasm: wasmUrl, worklet: workletUrl, worker: workerUrl };
/** The small files are about 1 MB on their way */
export const MEGABYTES = Math.ceil((MODEL.size + 1e6) / 1e6);

interface State {
    on: boolean;
    /** Games are chosen with the voice too */
    menu: boolean;
    /** After a spoken answer the next task comes by itself */
    auto: boolean;
    /** The window that shows how it works is open: for games where the answer is said, or for reading aloud */
    help: 'answer' | 'read' | null;
    /** It was open once. From then on the games show only the key. */
    seen: boolean;
    /** Everything is on this device, null = not looked yet */
    ready: boolean | null;
    /** It works, but there is a newer model with the words of new texts */
    old: boolean;
    /** 0 to 100 while loading */
    percent: number | null;
    failed: boolean;
}
let state: State = { on: localStorage.getItem(KEY) === 'true', menu: localStorage.getItem(MENU_KEY) === 'true', auto: localStorage.getItem(AUTO_KEY) !== 'false', help: null, seen: localStorage.getItem(SEEN_KEY) === 'true', ready: null, old: false, percent: null, failed: false };
const listeners = new Set<() => void>();
const update = (change: Partial<State>) => { state = { ...state, ...change }; listeners.forEach(fn => fn()); };
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const useSpeechStore = () => useSyncExternalStore(subscribe, () => state);
export const hearsMenu = () => state.on && state.menu;

/** Has this browser a microphone, a thread for the recogniser and a place to keep it without internet? */
export const couldHear = () => 'caches' in window && 'serviceWorker' in navigator && !!navigator.mediaDevices?.getUserMedia
    && 'AudioWorkletNode' in window && 'DecompressionStream' in window && 'WebAssembly' in window;
/** On the first visit it takes a moment until the app is stored on the device */
export const canHear = () => couldHear() && !!navigator.serviceWorker.controller;
navigator.serviceWorker?.addEventListener('controllerchange', () => update({}));

const keep = async (cache: Cache, url: string, signal?: AbortSignal, count?: (bytes: number) => void) => {
    // With "?load" the service worker lets it pass, so that nothing is stored twice and stopping really stops
    const answer = await fetch(`${url}?load`, { signal, cache: 'no-store' });
    if (!answer.ok || !answer.body) throw new Error(`${answer.status}`);
    const headers = new Headers(answer.headers);
    for (const name of ['content-encoding', 'content-length', 'vary']) headers.delete(name);
    const body = count ? answer.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({ transform: (part, to) => { count(part.length); to.enqueue(part); } })) : answer.body;
    await cache.put(url, new Response(body, { headers }));
};

/**
 * Is everything here? After an update of the app its small parts are new, they come without asking.
 * The model is big: the old one stays in use until a grown-up loads the new one. If its format ever changes, it needs another folder.
 */
export const checkSpeech = async (loaded = false) => {
    if ((state.percent !== null && !loaded) || !('caches' in window)) return;
    try {
        if (!await caches.has(CACHE)) { update({ ready: false }); return; }
        const cache = await caches.open(CACHE), stored = (await cache.keys()).map(r => new URL(r.url).pathname);
        const model = stored.includes(MODEL.file) ? MODEL.file : stored.filter(url => url.startsWith('/speech/')).at(-1);
        if (!model) { update({ ready: false }); return; }
        await Promise.all(SMALL.filter(url => !stored.includes(url)).map(url => keep(cache, url)));
        PARTS.model = model;
        update({ ready: true, old: model !== MODEL.file, percent: null });
        await Promise.all(stored.filter(url => url !== model && !SMALL.includes(url)).map(url => cache.delete(url)));
    } catch { update({ ready: false, percent: null }); }
};

let loading: AbortController | null = null;
export const stopSpeechLoad = () => { loading?.abort(); loading = null; update({ percent: null }); };
export const loadSpeech = async () => {
    if (loading) return;
    const mine = (loading = new AbortController());
    update({ percent: 0, failed: false });
    try {
        // Asks the browser not to clear this storage when space gets low
        void navigator.storage?.persist?.().catch(() => {});
        const cache = await caches.open(CACHE);
        let bytes = 0;
        await Promise.all([
            ...SMALL.map(url => keep(cache, url, mine.signal)),
            keep(cache, MODEL.file, mine.signal, n => {
                bytes += n;
                const percent = Math.min(99, Math.floor((bytes / MODEL.size) * 100));
                if (loading === mine && percent !== state.percent) update({ percent });
            }),
        ]);
        if (loading === mine) { loading = null; await checkSpeech(true); }
    } catch {
        if (loading === mine) { loading = null; mine.abort(); update({ percent: null, failed: true }); }
    }
};

export const showVoiceHelp = (help: State['help']) => {
    if (help) localStorage.setItem(SEEN_KEY, 'true');
    update({ help, seen: state.seen || help !== null });
};
export const setVoiceAuto = (auto: boolean) => {
    localStorage.setItem(AUTO_KEY, String(auto));
    update({ auto });
};
export const setVoiceMenu = (menu: boolean) => {
    localStorage.setItem(MENU_KEY, String(menu));
    update({ menu });
};
export const setVoiceAnswers = (on: boolean) => {
    localStorage.setItem(KEY, String(on));
    update({ on });
    // A microphone that goes on by itself is chosen anew every time
    if (!on) setVoiceMenu(false);
};
export const deleteSpeech = async () => {
    setVoiceAnswers(false);
    await caches.delete(CACHE);
    update({ ready: false, old: false });
};
