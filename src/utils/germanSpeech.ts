import { play, prepareVoice } from '../audio/player';

void prepareVoice('de');

/** Reads aloud with our recordings */
export const speakGerman = (text: string | string[], onEnd?: () => void, lang: 'de-DE' | 'en-GB' = 'de-DE') =>
    play(typeof text === 'string' ? [text] : text, lang === 'de-DE' ? 'de' : 'en', { onEnd });
