import { useState } from 'react';
import { rnd } from '../../quiz/core';
import { Both } from '../../i18n/Translation';
import Numpad from '../ui/Numpad';

/** Hard to do in the head for a child in primary school. No lock, but nothing gets deleted by playing around. */
const newSum = () => [rnd(12, 19), rnd(6, 9)];

/** With its own digits: the keyboard of a tablet would cover the page, and an iPad asks later whether the typing should be undone */
const Gate = ({ onPass, title = 'Diese Seite ist für Erwachsene.' }: { onPass: () => void; title?: string }) => {
    const [[a, b], setSum] = useState(newSum);
    const [value, setValue] = useState('');
    const [wrong, setWrong] = useState(false);
    const check = () => {
        if (Number(value) === a * b) { onPass(); return; }
        setWrong(true);
        setValue('');
        setSum(newSum());
    };
    return (
        <section className="panel gate">
            <div>
                <h2><Both>{title}</Both></h2>
                <div className="field">
                    <span><Both>{`Wie viel ist ${a} × ${b}?`}</Both></span>
                    <output className="gate-value" aria-label="Antwort">{value}</output>
                </div>
                <p className="gate-wrong" role="status">{wrong && !value && <Both>Das stimmt nicht. Hol bitte einen Erwachsenen.</Both>}</p>
            </div>
            <Numpad onDigit={d => setValue(v => (v + d).slice(0, 3))} onErase={() => setValue(v => v.slice(0, -1))} onSubmit={check} ready={value !== ''} />
        </section>
    );
};

export default Gate;
