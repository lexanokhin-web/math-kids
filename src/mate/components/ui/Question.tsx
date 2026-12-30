import { useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import Ask from '../../../components/ui/Ask';
import { useSpeech } from '../../hooks/useSpeech';
import { useLocalization } from '../../hooks/useLocalization';
import { useRecorded } from '../../../i18n/recorded';
import { speechText } from '../../data/speechText';

interface Props {
    text: string;
    /** What is read aloud, for classes 1 to 4 without a tap */
    say?: string;
    /** Whether the answer was right, null as long as there is none. Colours alone do not tell it to everybody. */
    result?: boolean | null;
    /** Appears after a wrong answer */
    tip?: string;
}

/** km/h and 3/4 stay on one line: a word joiner follows the slash */
const unbroken = (text: string) => text.replace(/\//g, '/\u2060');

/** Foxi asks */
const Question = ({ text, say = text, result = null, tip }: Props) => {
    const { speak, autoSpeak } = useSpeech();
    const { t, lang } = useLocalization();
    const canHear = useRecorded([speechText(say)], lang) !== false;
    useEffect(() => { if (autoSpeak) speak(say); }, [say, autoSpeak, speak]);
    return (
        <Ask>
            <div className="ask-q">
                <h2 className={`play-q ${text.length > 70 ? 'is-long' : ''}`} lang={lang}>{unbroken(text)}</h2>
                {canHear && <button type="button" className="icon-btn" onClick={() => speak(say)} aria-label={lang === 'ru' ? 'Прослушать задание' : 'Aufgabe vorlesen'}><Volume2 aria-hidden /></button>}
            </div>
            <div role="status" lang={lang}>
                {result !== null && <span className="sr-only">{t(result ? 'isRight' : 'isWrong')}</span>}
                {result === false && tip && <p className="mate-hint"><span aria-hidden>💡</span> {tip}</p>}
            </div>
        </Ask>
    );
};
export default Question;
