import { Mic } from 'lucide-react';
import { Hint } from '../../i18n/Translation';
import type { Problem } from '../../speech/listener';
import { canHear, couldHear, showVoiceHelp, useSpeechStore } from '../../speech/store';
import { useSign, type Voice } from '../../speech/useVoice';

const PROBLEMS: Record<Problem, string> = {
    blocked: 'Das Mikrofon ist gesperrt. Frag bitte einen Erwachsenen.',
    missing: 'Ich finde kein Mikrofon.',
    broken: 'Das Mikrofon geht gerade nicht.',
};
const OFFERS = { answer: 'Du kannst auch sprechen.', read: 'Du kannst auch laut vorlesen.' };

/** The same key before a grown-up has switched the voice on: it shows how it works and leads to the switch */
const Offer = ({ kind }: { kind: keyof typeof OFFERS }) => {
    const { on, ready, percent, seen } = useSpeechStore();
    if (!couldHear()) return null;
    // A moment later the microphone is here
    if (on && canHear() && ready === null) return <div className="voice" />;
    const text = percent !== null ? `Foxi lernt zuhören: ${percent} %` : seen && !on ? null : OFFERS[kind];
    return (
        <div className="voice is-offer">
            <button type="button" className="icon-btn voice-key" aria-label="Mit der Stimme antworten" onClick={() => showVoiceHelp(kind)}><Mic aria-hidden /></button>
            {text && <p className="voice-says">{text}<Hint of={text} /></p>}
        </div>
    );
};

interface Props {
    voice: Voice | null;
    /** What this game could hear, if a grown-up switches the voice on. Without it nothing is shown until then. */
    offer?: keyof typeof OFFERS;
    /** What to do when the microphone is off */
    start?: string;
    /** What to do when the microphone is on */
    ask?: string;
    /** Where to confirm an answer Foxi is not sure about */
    confirm?: string;
}

/** Switches the microphone on and off and shows what Foxi hears. Nothing here is ever a mistake. */
const VoiceKey = ({ voice, offer, start = 'Tippe hier und sprich.', ask, confirm = 'Sag „Ja“ oder tippe darauf.' }: Props) => {
    useSign(voice !== null);
    if (!voice) return offer ? <Offer kind={offer} /> : null;
    const { phase, problem, hearing, paused, able, says, toggle, menu } = voice;
    const on = phase === 'on', maybe = on && able && says?.maybe;
    const text = problem ? PROBLEMS[problem]
        : phase === 'starting' ? 'Einen Moment …'
        : !on ? start
        : !able ? menu ? 'Hier tippen oder „Zurück“ sagen.' : 'Hier bitte tippen.'
        : maybe ? confirm
        : says ? 'Wie bitte? Sag es noch einmal.'
        : paused ? 'Ich lese gerade vor.'
        : ask ?? (menu ? 'Sag die Antwort oder „Zurück“.' : 'Ich höre zu.');
    return (
        <div className={`voice ${on && (able || menu) && !paused ? 'is-on' : ''} ${hearing ? 'is-hearing' : ''} ${able || problem ? '' : 'is-hand'}`}>
            <button type="button" className="icon-btn voice-key" aria-pressed={phase !== 'off'} aria-label="Mit der Stimme antworten" onClick={toggle}><Mic aria-hidden /></button>
            <p className="voice-says" role="status">{maybe && <strong>„{maybe}“? </strong>}{text}<Hint of={text} /></p>
        </div>
    );
};
export default VoiceKey;
