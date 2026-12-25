import { useEffect } from 'react';
import { useVoiceMenu, type Choice } from '../../speech/useVoice';
import { isCalm } from '../../utils/comfort';
import VoiceKey from './VoiceKey';

interface Props {
    /** Everything that can be opened here by its name */
    choices: Choice[];
    ask: string;
    /** The name Foxi is not sure about. The page marks it with "is-maybe". */
    onMaybe?: (name: string | null) => void;
    /** Above the page instead of below it, where the buttons are at the bottom */
    top?: boolean;
}

/** The microphone of a page where something is chosen. It stays in view while the page moves. Only if a grown-up wants the voice there. */
const VoiceMenu = ({ choices, ask, onMaybe, top }: Props) => {
    const { voice, maybe } = useVoiceMenu(choices);
    useEffect(() => {
        onMaybe?.(maybe);
        if (!maybe) return;
        // A moment later the mark is there
        const timer = setTimeout(() => document.querySelector('.is-maybe')?.scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' }), 50);
        return () => clearTimeout(timer);
    }, [maybe, onMaybe]);
    return voice && <div className={`voice-bar ${top ? 'is-top' : ''}`}><VoiceKey voice={voice} ask={ask} /></div>;
};
export default VoiceMenu;
