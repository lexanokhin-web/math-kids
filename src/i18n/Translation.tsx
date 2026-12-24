import { useState } from 'react';
import { Languages } from 'lucide-react';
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
    const lines = of.map(t);
    if (lines.some(l => l === null)) return null;
    return (
        <div className="tr-box">
            <button type="button" className="tr-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
                <Languages aria-hidden /> {open ? 'Übersetzung schließen' : 'Übersetzung'}
            </button>
            {open && <div className="tr-text" lang={lang}>{lines.map((l, i) => <p key={i}>{l}</p>)}</div>}
        </div>
    );
};
