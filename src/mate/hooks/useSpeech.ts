import { useCallback, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getAgeGroup } from '../styles/themes';
import { play, stopSpeech } from '../../audio/player';
import { speechText } from '../data/speechText';

/** Reads tasks aloud with our recordings: by itself in grades 1-4, at a tap for older students. */
export function useSpeech() {
    const profile = useGameStore((s) => s.profile);
    const lang = (profile.language === 'de' || profile.language === 'ru') ? profile.language : 'ru';

    const speak = useCallback((text: string) => play([speechText(text)], lang), [lang]);

    useEffect(() => () => stopSpeech(), []);

    return { speak, stop: stopSpeech, autoSpeak: getAgeGroup(profile.currentGrade) === 'kids' };
}
