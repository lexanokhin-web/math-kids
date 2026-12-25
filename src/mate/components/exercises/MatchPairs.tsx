import { useState } from 'react';
import type { MatchPairsExercise, TaskProps } from '../../data/types';
import { shuffle } from '../../../quiz/core';
import { answerSound, soundManager } from '../../../utils/soundManager';
import { useLater } from '../../../utils/useLater';
import { translate, useLocalization } from '../../hooks/useLocalization';
import Question from '../ui/Question';

const MatchPairs = ({ exercise, onAnswer }: TaskProps<MatchPairsExercise>) => {
    const { t, lang } = useLocalization();
    const { later } = useLater();
    const [left, setLeft] = useState<number | null>(null);
    const [matched, setMatched] = useState<number[]>([]);
    const [wrong, setWrong] = useState<number | null>(null);
    const [order] = useState(() => shuffle(exercise.pairs.map((_, i) => i)));

    const pickRight = (i: number) => {
        if (left === null || wrong !== null) return;
        if (left !== i) {
            setWrong(i);
            soundManager.playIncorrect();
            later(() => { setWrong(null); setLeft(null); }, 800);
            return;
        }
        const all = [...matched, i];
        setMatched(all);
        setLeft(null);
        answerSound(true);
        if (all.length === exercise.pairs.length) later(() => onAnswer(true), 600);
    };

    return <>
        <Question text={translate(exercise.question, lang)} />
        <div className="pairs" lang={lang}>
            <div className="pairs-col">
                {exercise.pairs.map((p, i) => <button key={i} type="button" className={`key pair ${matched.includes(i) ? 'is-right' : left === i ? (wrong !== null ? 'is-wrong' : 'is-selected') : ''}`} aria-pressed={left === i} disabled={matched.includes(i)} onClick={() => { if (wrong === null) { soundManager.playClick(); setLeft(i); } }}>{translate(p.left, lang)}</button>)}
            </div>
            <div className="pairs-col">
                {order.map(i => <button key={i} type="button" className={`key pair ${matched.includes(i) ? 'is-right' : wrong === i ? 'is-wrong' : ''}`} disabled={matched.includes(i)} onClick={() => pickRight(i)}>{translate(exercise.pairs[i].right, lang)}</button>)}
            </div>
        </div>
        <span className="mate-stars" role="status">{matched.length} / {exercise.pairs.length} {t('pairs')}</span>
    </>;
};
export default MatchPairs;
