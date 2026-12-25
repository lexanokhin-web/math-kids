import { useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import Ask from '../../../components/ui/Ask';
import { useSpeech } from '../../hooks/useSpeech';
import { useLocalization } from '../../hooks/useLocalization';

interface Props {
    text: string;
    /** What is read aloud, for classes 1 to 4 without a tap */
    say?: string;
    /** Whether the answer was right, null as long as there is none. Colours alone do not tell it to everybody. */
    result?: boolean | null;
    /** Appears after a wrong answer */
    tip?: string;
}

/** Foxi asks */
const Question = ({ text, say = text, result = null, tip }: Props) => {
    const { speak, autoSpeak } = useSpeech();
    const { t, lang } = useLocalization();
    useEffect(() => { if (autoSpeak) speak(say); }, [say, autoSpeak, speak]);
    return (
        <Ask>
            <div className="ask-q">
                <h2 className="play-q" lang={lang}>{text}</h2>
                <button type="button" className="icon-btn" onClick={() => speak(say)} aria-label={lang === 'ru' ? 'Прослушать задание' : 'Aufgabe vorlesen'}><Volume2 aria-hidden /></button>
            </div>
            <div role="status" lang={lang}>
                {result !== null && <span className="sr-only">{t(result ? 'isRight' : 'isWrong')}</span>}
                {result === false && tip && <p className="mate-hint"><span aria-hidden>💡</span> {tip}</p>}
            </div>
        </Ask>
    );
};
export default Question;
