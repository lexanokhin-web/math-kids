import { play, prepareVoice } from '../audio/player';

void prepareVoice('de');

/** Reads aloud: a recording where there is one, otherwise the voice of the device */
export const speakGerman = (text: string | string[], onEnd?: () => void, lang: 'de-DE' | 'en-GB' = 'de-DE') => {
    const parts = typeof text === 'string' ? [text] : text;
    play(parts, lang === 'de-DE' ? 'de' : 'en', { onEnd, fallback: () => speakOnDevice(parts.join(' '), onEnd, lang) });
};

const speakOnDevice = (text: string, onEnd?: () => void, lang: 'de-DE' | 'en-GB' = 'de-DE') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (onEnd) onEnd();
        return;
    }

    try {
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        // Slightly slower, clear pace perfect for primary school (2. Klasse)
        utterance.rate = 0.82;
        utterance.pitch = 1.05;

        // Try to pick a natural German voice if available
        const voices = window.speechSynthesis.getVoices();
        const deVoices = voices.filter(v => v.lang.startsWith(lang.slice(0, 2)));
        const bestVoice = deVoices.find(v => 
            v.name.includes('Natural') || 
            v.name.includes('Google') || 
            v.name.includes('Hedda') || 
            v.name.includes('Katja') || 
            v.name.includes('Marlene') ||
            v.name.includes('Conrad')
        ) || deVoices[0];

        if (bestVoice) {
            utterance.voice = bestVoice;
        }

        if (onEnd) {
            utterance.onend = () => onEnd();
            utterance.onerror = () => onEnd();
        }

        window.speechSynthesis.speak(utterance);
    } catch (e) {
        console.warn('Speech synthesis error:', e);
        if (onEnd) onEnd();
    }
};
