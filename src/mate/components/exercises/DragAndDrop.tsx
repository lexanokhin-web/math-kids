import { useState } from 'react';
import { motion } from 'framer-motion';
import type { DragDropExercise, TaskProps } from '../../data/types';
import { answerSound, soundManager } from '../../../utils/soundManager';
import { shuffle } from '../../data/shuffle';
import { translate, useLocalization } from '../../hooks/useLocalization';
import Question from '../ui/Question';

/** Puts things in order: drag them, or tap two of them to swap */
const DragAndDrop = ({ exercise, onAnswer }: TaskProps<DragDropExercise>) => {
    const { lang } = useLocalization();
    const [items, setItems] = useState(() => shuffle(exercise.items.map((item, id) => ({ id, text: translate(item, lang) }))));
    const [held, setHeld] = useState<number | null>(null);
    const [checked, setChecked] = useState(false);
    const target = exercise.correctOrder.map(o => translate(o, lang));

    const swap = (i: number) => {
        if (checked) return;
        soundManager.playClick();
        if (held === null) { setHeld(i); return; }
        const next = [...items];
        [next[held], next[i]] = [next[i], next[held]];
        setItems(next);
        setHeld(null);
    };
    const drop = (i: number) => {
        if (checked || held === null) return;
        const next = [...items];
        next.splice(i, 0, ...next.splice(held, 1));
        setItems(next);
        setHeld(null);
    };
    const check = () => {
        const right = items.every((item, i) => item.text === target[i]);
        setChecked(true);
        setHeld(null);
        answerSound(right);
        setTimeout(() => onAnswer(right), 1500);
    };

    return <>
        <Question text={translate(exercise.question, lang)} />
        <ol className="order-list" lang={lang}>
            {items.map((item, i) => (
                <motion.li key={item.id} layout transition={{ type: 'spring', stiffness: 400, damping: 28 }}>
                    <button type="button" draggable={!checked} aria-pressed={held === i} className={`key ${checked ? (item.text === target[i] ? 'is-right' : 'is-wrong') : held === i ? 'is-selected' : ''}`}
                        onClick={() => swap(i)} onDragStart={() => setHeld(i)} onDragOver={e => e.preventDefault()} onDrop={() => drop(i)}>
                        <b>{i + 1}</b> {item.text}
                    </button>
                </motion.li>
            ))}
        </ol>
        <p className="note-line" lang={lang}>{lang === 'ru' ? 'Расставь элементы в правильном порядке (перетаскивай или кликай)' : 'Ordne die Elemente in der richtigen Reihenfolge an (ziehen oder klicken)'}</p>
        <button type="button" className="btn btn-primary btn-wide" onClick={check} disabled={checked} lang={lang}>{lang === 'ru' ? 'Проверить порядок ✓' : 'Reihenfolge prüfen ✓'}</button>
    </>;
};
export default DragAndDrop;
