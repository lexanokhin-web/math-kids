import { useEffect, useState } from 'react';
import { audioId } from '../audio/id';
import { hasVoice, type VoiceLang } from '../audio/player';

const LISTS: Record<VoiceLang, () => Promise<{ default: string }>> = {
    de: () => import('../audio/index/de.json'),
    ru: () => import('../audio/index/ru.json'),
    uk: () => import('../audio/index/uk.json'),
    en: () => import('../audio/index/en.json'),
    tr: () => import('../audio/index/tr.json'),
};
const known: Partial<Record<VoiceLang, Set<string>>> = {};
const load = async (lang: VoiceLang) => {
    try { known[lang] ??= new Set((await LISTS[lang]()).default.match(/.{8}/g)); } catch { /* offline: no key for now */ }
};
void load('de');

/** Is there a recording? A key that would stay silent is not shown, and it appears by itself once the text is recorded. */
export const useRecorded = (texts: string[], lang: string) => {
    const [, look] = useState(0);
    useEffect(() => {
        if (!hasVoice(lang) || known[lang]) return;
        let here = true;
        void load(lang).then(() => { if (here) look(n => n + 1); });
        return () => { here = false; };
    }, [lang]);
    return hasVoice(lang) && texts.some(t => known[lang]?.has(audioId(t)));
};
