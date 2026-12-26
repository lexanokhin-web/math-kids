import type { Lang } from '../i18n/language';
import { lines } from './core';
import { MIX, WORLD, toMix, toSet, type GameId, type QuizSet } from './sets';

const GERMAN = import.meta.glob<string>('./sets/*.txt', { query: '?raw', import: 'default' });
const HELP = import.meta.glob<string>('./sets/*/*.txt', { query: '?raw', import: 'default' });
/** Without internet it may be missing: then the German text stands alone */
const loadHelp = async (id: string, lang: Lang) => HELP[`./sets/${lang}/${id}.txt`]?.().catch(() => undefined);

/** The questions of a game and what they mean in the help language */
export const loadSet = async (id: GameId, lang: Lang): Promise<QuizSet> => {
    if (id === MIX) return toMix(await Promise.all(WORLD.map(topic => loadSet(topic, lang))));
    const [german, help] = await Promise.all([GERMAN[`./sets/${id}.txt`](), loadHelp(id, lang)]);
    return toSet(id, german, help, lang);
};

/** The questions of the text library in the help language, in the order of TEXTS */
export const loadTextHelp = async (lang: Lang) => lines(await loadHelp('texte', lang) ?? '');

/** The service worker keeps what was loaded once, so afterwards everything is there without internet */
export const loadAllHelp = async (lang: Lang) => { await Promise.all(Object.entries(HELP).filter(([path]) => path.startsWith(`./sets/${lang}/`)).map(([, load]) => load().catch(() => ''))); };
