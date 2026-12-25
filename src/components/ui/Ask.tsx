import { type ReactNode, useEffect, useRef, useState } from 'react';
import { loadWorld } from '../../world/state';
import Critter, { type CritterKind, type Mood } from '../../world/Critter';
import { Hint } from '../../i18n/Translation';
import { PRAISE, TRY, pick } from '../../data/cheer';
import { GAME_SOUND } from '../../utils/soundManager';

interface Props {
    /** What Foxi asks */
    text?: string;
    /** Anything else for the speech bubble, below the question */
    children?: ReactNode;
    /** Tap on Foxi, for example to ask for a tip */
    onFoxi?: () => void;
    foxiLabel?: string;
    /** Set by games that decide themselves how Foxi feels */
    mood?: Mood;
    kind?: CritterKind;
}

/** Foxi stands behind the sheet of paper and asks the question. He hears whether an answer was right. */
const Ask = ({ text, children, onFoxi, foxiLabel, mood, kind = 'fox' }: Props) => {
    const [heard, setHeard] = useState<{ mood: Mood; says: string; nr: number }>({ mood: 'idle', says: '', nr: 0 });
    const [outfit] = useState(() => loadWorld().outfit);
    const timer = useRef(0);
    const own = mood !== undefined;
    useEffect(() => {
        const hear = (e: Event) => {
            const good = (e as CustomEvent<boolean>).detail;
            setHeard(h => ({ mood: good ? 'happy' : 'think', says: own ? '' : pick(good ? PRAISE : TRY), nr: h.nr + 1 }));
            clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setHeard(h => ({ ...h, mood: 'idle', says: '' })), 2400);
        };
        window.addEventListener(GAME_SOUND, hear);
        return () => { window.removeEventListener(GAME_SOUND, hear); clearTimeout(timer.current); };
    }, [own]);

    const now = mood ?? heard.mood;
    const foxi = <span key={heard.nr} className={heard.nr === 0 ? '' : now === 'happy' ? 'hop' : now === 'think' ? 'nod' : ''}><Critter kind={kind} mood={now} outfit={outfit} /></span>;
    const cheer = !own && <p className={`ask-cheer is-${now}`} role="status">{heard.says}</p>;
    return (
        <div className={`ask ${text || children ? '' : 'is-quiet'}`}>
            {onFoxi ? <button type="button" className="ask-foxi" onClick={onFoxi} aria-label={foxiLabel}>{foxi}</button> : <span className="ask-foxi">{foxi}</span>}
            {text || children ? <div className="ask-bubble">
                {text && <h2 className="play-q">{text}<Hint of={text} /></h2>}
                {children}
                {cheer}
            </div> : cheer}
        </div>
    );
};
export default Ask;
