import { useState } from 'react';
import type { MultipleChoiceExercise, TaskProps } from '../../data/types';
import { answerSound } from '../../../utils/soundManager';
import { translate, useLocalization } from '../../hooks/useLocalization';
import Question from '../ui/Question';

const MultipleChoice = ({ exercise, onAnswer }: TaskProps<MultipleChoiceExercise>) => {
    const { lang } = useLocalization();
    const [picked, setPicked] = useState<number | null>(null);
    const options = exercise.options.map(o => translate(o, lang));
    const done = picked !== null, right = picked === exercise.correctIndex;

    const choose = (i: number) => {
        if (done) return;
        setPicked(i);
        answerSound(i === exercise.correctIndex);
        setTimeout(() => onAnswer(i === exercise.correctIndex), 1200);
    };

    return <>
        <Question text={translate(exercise.question, lang)} tip={done && !right && translate(exercise.hint, lang)} />
        <div className={`choices ${options.some(o => o.length > 12) ? 'choices-long' : ''}`} lang={lang}>
            {options.map((o, i) => <button key={i} type="button" className={`key choice ${done && i === exercise.correctIndex ? 'is-right' : i === picked ? 'is-wrong' : ''}`} onClick={() => choose(i)}>{o}</button>)}
        </div>
    </>;
};
export default MultipleChoice;
