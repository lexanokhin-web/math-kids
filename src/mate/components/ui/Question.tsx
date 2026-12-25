import { useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import Ask from '../../../components/ui/Ask';
import { useSpeech } from '../../hooks/useSpeech';
import { useLocalization } from '../../hooks/useLocalization';

/** Foxi asks. `say` is what is read aloud, for classes 1 to 4 without a tap. The tip appears after a wrong answer. */
const Question = ({ text, say = text, tip }: { text: string; say?: string; tip?: string | false }) => {
    const { speak, autoSpeak } = useSpeech();
    const { lang } = useLocalization();
    useEffect(() => { if (autoSpeak) speak(say); }, [say, autoSpeak, speak]);
    return (
        <Ask>
            <div className="mate-q">
                <h2 className="play-q" lang={lang}>{text}</h2>
                <button type="button" className="icon-btn" onClick={() => speak(say)} aria-label={lang === 'ru' ? 'Прослушать задание' : 'Aufgabe vorlesen'}><Volume2 aria-hidden /></button>
            </div>
            {tip && <p className="mate-hint" role="status" lang={lang}><span aria-hidden>💡</span> {tip}</p>}
        </Ask>
    );
};
export default Question;
