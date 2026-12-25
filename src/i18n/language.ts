import { useEffect, useSyncExternalStore } from 'react';
import uiTexts from './texts/ui.json';

/** Languages for the help below the German text. The tasks themselves always stay German. */
export const LANGUAGES = [
    { id: 'de', name: 'Nur Deutsch' },
    { id: 'ru', name: 'Русский' },
    { id: 'uk', name: 'Українська' },
    { id: 'en', name: 'English' },
    { id: 'tr', name: 'Türkçe' },
    { id: 'hy', name: 'Հայերեն' },
] as const;
export type Lang = (typeof LANGUAGES)[number]['id'];
type Helper = Exclude<Lang, 'de'>;

const KEY = 'mathkids_lang';
// Each file holds the translations in the same order as de.json
const FILES: Record<Helper, () => Promise<{ default: string[] }>> = {
    ru: () => import('./texts/ru.json'),
    uk: () => import('./texts/uk.json'),
    en: () => import('./texts/en.json'),
    tr: () => import('./texts/tr.json'),
    hy: () => import('./texts/hy.json'),
};
const loaded: Partial<Record<Helper, Map<string, string>>> = {};
type Texts = Record<string, Record<Helper, string>>;
const ui: Texts = { ...uiTexts };
/** Help for pages that are loaded later, so that the start stays small */
export const addTexts = (texts: Texts) => {
    Object.assign(ui, texts);
    for (const id of Object.keys(loaded) as Helper[]) for (const [text, t] of Object.entries(texts)) loaded[id]?.set(text, t[id]);
};
const loading = new Set<Helper>();
const listeners = new Set<() => void>();

const isLang = (id: string | null): id is Lang => LANGUAGES.some(l => l.id === id);
const stored = localStorage.getItem(KEY);
// Russian was the only translation before, so it stays the default
let lang: Lang = isLang(stored) ? stored : 'ru';
let version = 0;
const notify = () => { version += 1; listeners.forEach(fn => fn()); };

export const setLanguage = (next: Lang) => {
    lang = next;
    localStorage.setItem(KEY, next);
    notify();
};

const load = async (id: Helper) => {
    if (loaded[id] || loading.has(id)) return;
    loading.add(id);
    try {
        const [de, own] = await Promise.all([import('./texts/de.json'), FILES[id]()]);
        loaded[id] = new Map([
            ...de.default.map((text, i): [string, string] => [text, own.default[i]]),
            ...Object.entries(ui).map(([text, t]): [string, string] => [text, t[id]]),
        ]);
        notify();
    } catch {
        // Offline before the file was cached: the app works in German, the next screen tries again
    } finally {
        loading.delete(id);
    }
};

/** Numbers are stored as {n}, so one translation serves every task of a kind */
const find = (map: Map<string, string>, text: string) => {
    const direct = map.get(text);
    if (direct) return direct;
    const numbers = text.match(/\d+/g);
    return numbers ? map.get(text.replace(/\d+/g, '{n}'))?.replace(/\{n\}/g, () => numbers.shift() ?? '') : undefined;
};

// Outside of the hook: a new function per render would sign every line of help off and on again each time
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const currentVersion = () => version;

export const useTranslation = () => {
    useSyncExternalStore(subscribe, currentVersion);
    useEffect(() => { if (lang !== 'de') void load(lang); });
    const map = lang === 'de' ? undefined : loaded[lang];
    return {
        lang,
        /** The translation, or null if there is none or only German is wanted */
        t: (text: string): string | null => {
            const found = map && find(map, text);
            return found && found !== text ? found : null;
        },
    };
};
