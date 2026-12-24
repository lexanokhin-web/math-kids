import { useEffect, useState } from 'react';
import { Languages, Volume2 } from 'lucide-react';
import { hasVoice, play, prepareVoice, stopSpeech } from '../audio/player';
import { useTranslation } from './language';

/** Small line below a German instruction */
export const Hint = ({ of }: { of: string }) => {
    const { lang, t } = useTranslation();
    const text = t(of);
    return text ? <span className="tr-hint" lang={lang}>{text}</span> : null;
};

/** For reading texts: the child reads German first and opens the translation when needed */
export const TranslateButton = ({ of }: { of: string[] }) => {
    const { lang, t } = useTranslation();
    const [open, setOpen] = useState(false);
    useEffect(() => { void prepareVoice(lang); }, [lang]);
    const lines = of.map(t).filter(l => l !== null);
    if (lines.length < of.length) return null;
    // Without a recording the translation is only shown: few devices have voices for all these languages
    const listen = () => { if (hasVoice(lang)) play(lines, lang, { fallback: () => {} }); };
    const toggle = () => { if (open) stopSpeech(); setOpen(!open); };
    return (
        <div className="tr-box">
            <button type="button" className="tr-btn" aria-expanded={open} onClick={toggle}>
                <Languages aria-hidden /> {open ? 'Übersetzung schließen' : 'Übersetzung'}
            </button>
            {open && hasVoice(lang) && <button type="button" className="tr-btn tr-say" aria-label="Übersetzung vorlesen" onClick={listen}><Volume2 aria-hidden /></button>}
            {open && <div className="tr-text" lang={lang}>{lines.map((l, i) => <p key={i}>{l}</p>)}</div>}
        </div>
    );
};
