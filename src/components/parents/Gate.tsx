import { useState, type FormEvent } from 'react';
import { rnd } from '../../quiz/core';
import { Both } from '../../i18n/Translation';

/** Hard to do in the head for a child in primary school. No lock, but nothing gets deleted by playing around. */
const newSum = () => [rnd(12, 19), rnd(6, 9)];

const Gate = ({ onPass, title = 'Diese Seite ist für Erwachsene.' }: { onPass: () => void; title?: string }) => {
    const [[a, b], setSum] = useState(newSum);
    const [value, setValue] = useState('');
    const [wrong, setWrong] = useState(false);
    const check = (e: FormEvent) => {
        e.preventDefault();
        if (Number(value) === a * b) { onPass(); return; }
        setWrong(true);
        setValue('');
        setSum(newSum());
    };
    return (
        <form className="panel" onSubmit={check}>
            <h2><Both>{title}</Both></h2>
            <label className="field">
                <span><Both>{`Wie viel ist ${a} × ${b}?`}</Both></span>
                <input type="number" inputMode="numeric" autoComplete="off" value={value} onChange={e => setValue(e.target.value)} />
            </label>
            <p className="gate-wrong" role="status">{wrong && <Both>Das stimmt nicht. Hol bitte einen Erwachsenen.</Both>}</p>
            <button type="submit" className="btn btn-primary btn-wide" disabled={!value}><span><Both>Weiter</Both></span></button>
        </form>
    );
};

export default Gate;
