import { audioId } from './id';
import { getComfort } from '../utils/comfort';

/** Languages with recordings. The app only plays these, it never uses the voice of the browser or the device. */
export type VoiceLang = 'de' | 'ru' | 'uk' | 'en' | 'tr';
const VOICES: readonly string[] = ['de', 'ru', 'uk', 'en', 'tr'];
export const hasVoice = (lang: string): lang is VoiceLang => VOICES.includes(lang);

// Each file is one string of ids, eight characters per recording
const FILES: Record<VoiceLang, () => Promise<{ default: string }>> = {
    de: () => import('./index/de.json'),
    ru: () => import('./index/ru.json'),
    uk: () => import('./index/uk.json'),
    en: () => import('./index/en.json'),
    tr: () => import('./index/tr.json'),
};
const known: Partial<Record<VoiceLang, Set<string>>> = {};
let words: Record<string, number[]> | null = null;

/** Loads the list of recordings early, so that a tap can start the sound at once (iOS needs that) */
export const prepareVoice = async (lang: string) => {
    if (!hasVoice(lang) || known[lang]) return;
    try {
        const ids = (await FILES[lang]()).default;
        known[lang] = new Set(ids.match(/.{8}/g));
    } catch { /* offline: tried again at the next tap */ }
};
export const prepareWords = async () => {
    try { words ??= (await import('./index/words.json')).default as Record<string, number[]>; } catch { /* no highlighting */ }
};

let audio: HTMLAudioElement | null = null;
let run = 0;
let frame = 0;
let waiting: (() => void) | undefined;

let speaking = false;
const watchers = new Set<() => void>();
const setSpeaking = (now: boolean) => { if (now !== speaking) { speaking = now; watchers.forEach(fn => fn()); } };
export const isSpeaking = () => speaking;
/** The microphone does not listen while the app itself speaks, see src/speech/listener.ts */
export const watchSpeaking = (fn: () => void) => { watchers.add(fn); return () => { watchers.delete(fn); }; };

/** On a phone the open microphone makes every sound quieter, so it closes before the first word */
interface Microphone {
    /** Returns how long the voice has to wait for that (ms) */
    letGo: () => number;
    comeBack: () => Promise<boolean>;
}
let microphone: Microphone | undefined;
export const beforeSpeaking = (m: Microphone) => { microphone = m; };

// Safari only plays what was started by a finger once. After the first tap the voice may also answer to a spoken word.
window.addEventListener('click', () => { if (!audio) (audio = new Audio()).load(); }, { capture: true, once: true });

/** Also tells whoever was listening that the reading is over */
export const stopSpeech = () => {
    run += 1;
    setSpeaking(false);
    cancelAnimationFrame(frame);
    audio?.pause();
    const ended = waiting;
    waiting = undefined;
    ended?.();
};

/** Browsers keep recordings for a year. Raise the number of a language by one after its texts were recorded again, so that they fetch the new sound. */
const EDITION: Record<VoiceLang, number> = { de: 3, en: 3, ru: 1, uk: 1, tr: 1 };
const fileOf = (id: string, lang: VoiceLang) => `/audio/${lang}/${id}.mp3?${EDITION[lang]}`;
const urlOf = (text: string, lang: VoiceLang) => {
    const id = audioId(text);
    return known[lang]?.has(id) ? fileOf(id, lang) : null;
};
/** All recordings of a language, to load them for use without internet */
export const recordingUrls = async (lang: VoiceLang) => {
    await prepareVoice(lang);
    return [...known[lang] ?? []].map(id => fileOf(id, lang));
};

/** Players ask for parts of a file, which cannot be stored. Fetching it whole once makes it work offline. */
const keep = (url: string) => { if (navigator.serviceWorker?.controller) fetch(url).catch(() => {}); };

interface Options {
    onEnd?: () => void;
    /** Index of the word being read, for texts with word times */
    onWord?: (index: number) => void;
    /** There is no recording or it cannot be played. Comes after onEnd. */
    onFail?: () => void;
}

/** Reads the texts one after the other. Stops whatever was being read before. */
export const play = (texts: string[], lang: VoiceLang, { onEnd, onWord, onFail }: Options = {}) => {
    stopSpeech();
    const mine = run;
    waiting = onEnd;
    const start = () => {
        const fail = () => { if (mine === run) { stopSpeech(); onFail?.(); } };
        const parts = texts.filter(t => urlOf(t, lang));
        if (import.meta.env.DEV && parts.length < texts.length) console.warn(`No ${lang} recording:`, texts.filter(t => !parts.includes(t)));
        if (parts.length === 0) { fail(); return; }
        const urls = parts.map(t => urlOf(t, lang)!);
        const player = (audio ??= new Audio());
        const wait = microphone?.letGo() ?? 0;
        setSpeaking(true);
        const next = (i: number) => {
            if (mine !== run) return;
            if (i === urls.length) { stopSpeech(); return; }
            const times = onWord && words?.[audioId(parts[i])];
            player.onended = () => next(i + 1);
            player.onerror = fail;
            player.src = urls[i];
            const { speed, volume } = getComfort();
            // A new file starts with the default speed
            player.defaultPlaybackRate = player.playbackRate = speed;
            player.volume = volume / 100;
            const go = (refused: (e: unknown) => void) => { if (mine === run) player.play().then(() => keep(urls[i]), refused); };
            // The file is already on its way. Before the first touch of the page Chrome only lets it speak while the microphone is open.
            if (wait && i === 0) setTimeout(go, wait, () => void microphone!.comeBack().then(back => { if (back) go(fail); else fail(); }));
            else go(fail);
            if (!onWord || !times) return;
            let shown = -1;
            const follow = () => {
                if (mine !== run) return;
                const ms = player.currentTime * 1000;
                let word = -1;
                while (word + 1 < times.length && times[word + 1] <= ms) word += 1;
                if (word !== shown) { shown = word; onWord(word); }
                frame = requestAnimationFrame(follow);
            };
            follow();
        };
        next(0);
    };
    if (known[lang]) start();
    else void prepareVoice(lang).then(() => { if (mine === run) start(); });
};
