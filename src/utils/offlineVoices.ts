import { useSyncExternalStore } from 'react';
import { recordingUrls, type VoiceLang } from '../audio/player';

/** Same name as in vite.config.ts: the service worker answers from here and stores what the page fetches */
const CACHE = 'recordings';
const AT_ONCE = 6;

interface Job { lang: VoiceLang; done: number; total: number }
interface State {
    job: Job | null;
    /** Languages that are completely on this device */
    ready: VoiceLang[];
    failed: VoiceLang | null;
}
let state: State = { job: null, ready: [], failed: null };
const listeners = new Set<() => void>();
const update = (change: Partial<State>) => { state = { ...state, ...change }; listeners.forEach(fn => fn()); };
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
/** Goes on while the child plays in other parts of the app */
export const useOfflineVoices = () => useSyncExternalStore(subscribe, () => state);

/** Only with a service worker can anything be played without internet */
export const canStoreVoices = () => 'caches' in window && !!navigator.serviceWorker?.controller;

/** What is still missing of a language. Sound that was recorded again or belongs to no text any more is thrown away here. */
const missing = async (lang: VoiceLang) => {
    const cache = await caches.open(CACHE);
    const have = new Set((await cache.keys()).map(r => { const { pathname, search } = new URL(r.url); return pathname + search; }));
    const all = await recordingUrls(lang), wanted = new Set(all);
    // Without internet the list may not be there
    if (all.length) await Promise.all([...have].filter(url => url.startsWith(`/audio/${lang}/`) && !wanted.has(url)).map(url => cache.delete(url)));
    return { all, todo: all.filter(url => !have.has(url)) };
};

export const checkVoices = async (langs: VoiceLang[]) => {
    try {
        const found = await Promise.all(langs.map(async lang => ({ lang, ...await missing(lang) })));
        update({ ready: found.filter(f => f.all.length && !f.todo.length).map(f => f.lang) });
    } catch { /* blocked storage */ }
};

/** Raised by every start and stop: whatever still arrives from before is ignored */
let run = 0;
export const stopVoices = () => { run += 1; update({ job: null }); };

export const loadVoices = async (lang: VoiceLang) => {
    if (state.job) return;
    const mine = ++run;
    const current = () => mine === run;
    update({ job: { lang, done: 0, total: 1 }, failed: null });
    try {
        // Asks the browser not to clear this storage when space gets low
        void navigator.storage?.persist?.().catch(() => {});
        const { all, todo } = await missing(lang);
        if (!all.length) throw new Error('no list of recordings');
        let done = all.length - todo.length;
        const show = () => { if (current()) update({ job: { lang, done, total: all.length } }); };
        show();
        const queue = [...todo];
        const work = async () => {
            for (let url = queue.shift(); url && current(); url = queue.shift()) {
                const answer = await fetch(url);
                if (!answer.ok) throw new Error(`${answer.status}`);
                await answer.arrayBuffer();
                done += 1;
                if (done % 10 === 0) show();
            }
        };
        await Promise.all(Array.from({ length: AT_ONCE }, work));
        // The last ones are still being written
        let left = todo.length;
        for (let tries = 0; left && tries < 20 && current(); tries++) {
            if (tries) await new Promise(r => setTimeout(r, 250));
            left = (await missing(lang)).todo.length;
        }
        if (current()) update(left ? { job: null, failed: lang } : { job: null, ready: [...state.ready, lang] });
    } catch {
        if (!current()) return;
        stopVoices();
        update({ failed: lang });
    }
};

export const deleteVoices = async (lang: VoiceLang) => {
    const cache = await caches.open(CACHE);
    await Promise.all((await cache.keys()).filter(r => new URL(r.url).pathname.startsWith(`/audio/${lang}/`)).map(r => cache.delete(r)));
    update({ ready: state.ready.filter(l => l !== lang) });
};
