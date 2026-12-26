import { useEffect, useState } from 'react';
import { Languages, X, Volume2 } from 'lucide-react';
import { hasVoice, play, prepareVoice, stopSpeech } from '../audio/player';
import { fill, type Phrase } from '../quiz/core';
import { useTranslation } from './language';
import { useRecorded } from './recorded';

/** Small line below a German text. `as`: a task from a set brings its own translation. */
export const Hint = ({ of, as }: { of: string; as?: string }) => {
    const { lang, t } = useTranslation();
    const text = as && lang !== 'de' ? as : t(of);
    return text && text !== of ? <span className="tr-hint" lang={lang}>{text}</span> : null;
};

/** The same below a text that was put together from sentences with blanks */
export const PhraseHint = ({ of }: { of: Phrase[] }) => {
    const { lang, t } = useTranslation();
    const parts = of.map(phrase => { const own = t(phrase.of); return own && fill({ ...phrase, of: own }, value => t(value) ?? value); });
    return parts.every(Boolean) ? <span className="tr-hint" lang={lang}>{parts.join(' ')}</span> : null;
};

/** A German text with the translation right below it */
export const Both = ({ children }: { children: string }) => <>{children}<Hint of={children} /></>;

/** The child reads German first and opens the translation when needed */
export const TranslateKey = ({ open, short = false, onClick }: { open: boolean; short?: boolean; onClick: () => void }) => (
    <button type="button" className="tr-btn" aria-expanded={open} onClick={onClick}>
        {open && short ? <X aria-hidden /> : <Languages aria-hidden />} {open && !short ? 'Übersetzung schließen' : 'Übersetzung'}
    </button>
);

/** For reading texts */
export const TranslateButton = ({ of }: { of: string[] }) => {
    const { lang, t } = useTranslation();
    const [open, setOpen] = useState(false);
    useEffect(() => { void prepareVoice(lang); }, [lang]);
    const lines = of.map(t).filter(l => l !== null);
    const recorded = useRecorded(lines, lang);
    if (lines.length < of.length) return null;
    const listen = () => { if (hasVoice(lang)) play(lines, lang); };
    const toggle = () => { if (open) stopSpeech(); setOpen(!open); };
    return (
        <div className="tr-box">
            <TranslateKey open={open} onClick={toggle} />
            {open && recorded && <button type="button" className="tr-btn tr-say" aria-label="Übersetzung vorlesen" onClick={listen}><Volume2 aria-hidden /></button>}
            {open && <div className="tr-text" lang={lang}>{lines.map((l, i) => <p key={i}>{l}</p>)}</div>}
        </div>
    );
};
