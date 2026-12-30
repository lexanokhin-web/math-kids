import { useEffect, useRef } from 'react';
import { Check, Delete } from 'lucide-react';

interface Props {
    onDigit: (digit: string) => void;
    onErase: () => void;
    onSubmit: () => void;
    /** Something was typed that can be checked */
    ready: boolean;
    /** To the next field or back, with the arrows or a colon on a real keyboard */
    onMove?: (forward: boolean) => void;
    /** No typing on a real keyboard, for example while a dialog is open */
    paused?: boolean;
}

/** Large digit keys, a real keyboard works too */
const Numpad = ({ onDigit, onErase, onSubmit, onMove, ready, paused }: Props) => {
    const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
    const pad = useRef<HTMLDivElement>(null);
    useEffect(() => {
        onKey.current = e => {
            if (paused || e.ctrlKey || e.metaKey || e.altKey) return;
            // What is typed into a field or into a dialog in front is not meant for the task behind it
            if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
            if ([...document.querySelectorAll('[aria-modal=true]')].some(dialog => !dialog.contains(pad.current))) return;
            const other = e.target instanceof HTMLElement && e.target.closest('button, a') && !e.target.closest('.numpad');
            if (/^\d$/.test(e.key)) onDigit(e.key);
            else if (e.key === 'Backspace') onErase();
            else if (e.key === 'Enter' && ready && !other) onSubmit();
            else if (onMove && (e.key === ':' || e.key.startsWith('Arrow'))) onMove(!['ArrowLeft', 'ArrowUp'].includes(e.key));
            else return;
            e.preventDefault();
        };
    });
    useEffect(() => {
        const listener = (e: KeyboardEvent) => onKey.current(e);
        window.addEventListener('keydown', listener);
        return () => window.removeEventListener('keydown', listener);
    }, []);

    return (
        <div className="numpad" ref={pad}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => <button key={d} type="button" className="key" onClick={() => onDigit(d)}>{d}</button>)}
            <button type="button" className="key key-soft" onClick={onErase} aria-label="Löschen"><Delete aria-hidden /></button>
            <button type="button" className="key" onClick={() => onDigit('0')}>0</button>
            <button type="button" className="key key-go" onClick={onSubmit} disabled={!ready} aria-label="Prüfen"><Check aria-hidden /></button>
        </div>
    );
};
export default Numpad;
