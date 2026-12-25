import { Mic } from 'lucide-react';
import { Hint } from '../../i18n/Translation';
import type { Problem } from '../../speech/listener';
import type { Voice } from '../../speech/useVoice';

const PROBLEMS: Record<Problem, string> = {
    blocked: 'Das Mikrofon ist gesperrt. Frag bitte einen Erwachsenen.',
    missing: 'Ich finde kein Mikrofon.',
    broken: 'Das Mikrofon geht gerade nicht.',
};

interface Props {
    voice: Voice | null;
    /** What to do when the microphone is off */
    start?: string;
    /** What to do when the microphone is on */
    ask?: string;
    /** Where to confirm an answer Foxi is not sure about */
    confirm?: string;
}

/** Switches the microphone on and off and shows what Foxi hears. Nothing here is ever a mistake. */
const VoiceKey = ({ voice, start = 'Tippe hier und sprich.', ask = 'Ich höre zu.', confirm = 'Sag „Ja“ oder tippe darauf.' }: Props) => {
    if (!voice) return null;
    const { phase, problem, hearing, paused, able, says, toggle } = voice;
    const on = phase === 'on', maybe = on && able && says?.maybe;
    const text = problem ? PROBLEMS[problem]
        : phase === 'starting' ? 'Einen Moment …'
        : !on ? start
        : !able ? 'Hier bitte tippen.'
        : maybe ? confirm
        : says ? 'Wie bitte? Sag es noch einmal.'
        : paused ? 'Ich lese gerade vor.'
        : ask;
    return (
        <div className={`voice ${on && able && !paused ? 'is-on' : ''} ${hearing ? 'is-hearing' : ''}`}>
            <button type="button" className="icon-btn voice-key" aria-pressed={phase !== 'off'} aria-label="Mit der Stimme antworten" onClick={toggle}><Mic aria-hidden /></button>
            <p className="voice-says" role="status">{maybe && <strong>„{maybe}“? </strong>}{text}<Hint of={text} /></p>
        </div>
    );
};
export default VoiceKey;
