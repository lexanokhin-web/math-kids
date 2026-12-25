import { useState } from 'react';
import type { MultipleChoiceExercise, TaskProps } from '../../data/types';
import { shuffle } from '../../../quiz/core';
import { answerSound } from '../../../utils/soundManager';
import { useLater } from '../../../utils/useLater';
import { translate, useLocalization } from '../../hooks/useLocalization';
import Question from '../ui/Question';

const MultipleChoice = ({ exercise, onAnswer }: TaskProps<MultipleChoiceExercise>) => {
    const { lang } = useLocalization();
    const { later } = useLater();
    // In the lists the right answer is the first one far too often
    const [order] = useState(() => shuffle(exercise.options.map((_, i) => i)));
    const [picked, setPicked] = useState<number | null>(null);
    const options = exercise.options.map(o => translate(o, lang));
    const done = picked !== null, right = picked === exercise.correctIndex;

    const choose = (i: number) => {
        if (done) return;
        const correct = i === exercise.correctIndex;
        setPicked(i);
        answerSound(correct);
        // A tip needs time to be read
        later(() => onAnswer(correct), correct || !exercise.hint ? 1200 : 4000);
    };

    return <>
        <Question text={translate(exercise.question, lang)} result={done ? right : null} tip={translate(exercise.hint, lang)} />
        <div className={`choices ${options.some(o => o.length > 12) ? 'choices-long' : ''}`} lang={lang}>
            {order.map(i => <button key={i} type="button" className={`key choice ${done && i === exercise.correctIndex ? 'is-right' : i === picked ? 'is-wrong' : ''}`} onClick={() => choose(i)}>{options[i]}</button>)}
        </div>
    </>;
};
export default MultipleChoice;
