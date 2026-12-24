import { useCallback, useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getAgeGroup } from '../styles/themes';
import { play, stopSpeech } from '../../audio/player';
import { speechText } from '../data/speechText';

/**
 * Hook for reading aloud: a recording where there is one, otherwise the voice of the device.
 * Auto-speaks for kids (grades 1-4), manual for older students.
 */
export function useSpeech() {
    const profile = useGameStore((s) => s.profile);
    const grade = profile.currentGrade;
    const lang = (profile.language === 'de' || profile.language === 'ru') ? profile.language : 'ru';
    const ageGroup = getAgeGroup(grade);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    const speakOnDevice = useCallback((clean: string) => {
        if (!('speechSynthesis' in window)) return;

        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = lang === 'de' ? 'de-DE' : 'ru-RU';

        const voices = window.speechSynthesis.getVoices();
        const ruVoices = voices.filter((v) => v.lang.startsWith('ru'));
        const deVoices = voices.filter((v) => v.lang.startsWith('de'));
        const targetVoices = lang === 'de' ? deVoices : ruVoices;

        const maleNames = ['pavel', 'dmitri', 'dmitry', 'maxim', 'yuri', 'andrey', 'aleksei', 'sergei', 'male', 'marcus', 'stefan', 'hans', 'klaus'];
        const femaleNames = ['irina', 'milena', 'marina', 'svetlana', 'female', 'woman', 'elena', 'natasha', 'anna', 'katja', 'julia', 'marlene'];

        // 1st priority: named male voice for target language
        let chosen = targetVoices.find((v) =>
            maleNames.some((name) => v.name.toLowerCase().includes(name))
        );
        // 2nd priority: any voice for target language that is NOT female-sounding
        if (!chosen) {
            chosen = targetVoices.find((v) =>
                !femaleNames.some((name) => v.name.toLowerCase().includes(name))
            );
        }
        // 3rd: first available voice for target language
        if (!chosen && targetVoices.length) chosen = targetVoices[0];
        if (chosen) utterance.voice = chosen;

        // Deep male voice settings per age group
        if (ageGroup === 'kids') {
            utterance.rate = 0.85;
            utterance.pitch = 0.9;   // Deep but friendly
        } else if (ageGroup === 'teen') {
            utterance.rate = 0.95;
            utterance.pitch = 0.85;
        } else {
            utterance.rate = 1.0;
            utterance.pitch = 0.8;   // Deepest for seniors
        }

        utterance.volume = 1.0;

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    }, [ageGroup, lang]);

    const speak = useCallback((text: string) => {
        const clean = speechText(text);
        play([clean], lang, { fallback: () => speakOnDevice(clean) });
    }, [lang, speakOnDevice]);

    const stop = useCallback(() => stopSpeech(), []);

    // Auto-speak flag for kids
    const autoSpeak = ageGroup === 'kids';

    // Cleanup on unmount
    useEffect(() => {
        return () => stopSpeech();
    }, []);

    return { speak, stop, autoSpeak };
}
