import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { TaskProps, TrueFalseExercise } from '../../data/types';
import { answerSound } from '../../../utils/soundManager';
import { translate, useLocalization } from '../../hooks/useLocalization';
import Question from '../ui/Question';

const TrueFalse = ({ exercise, onAnswer }: TaskProps<TrueFalseExercise>) => {
    const { t, lang } = useLocalization();
    const [picked, setPicked] = useState<boolean | null>(null);
    const statement = translate(exercise.statement, lang), done = picked !== null;

    const choose = (choice: boolean) => {
        if (done) return;
        setPicked(choice);
        answerSound(choice === exercise.isTrue);
        setTimeout(() => onAnswer(choice === exercise.isTrue), 1200);
    };
    const key = (value: boolean) => (
        <button type="button" className={`key choice ${done && value === exercise.isTrue ? 'is-right' : picked === value ? 'is-wrong' : ''}`} onClick={() => choose(value)}>
            <span>{value ? <Check aria-hidden /> : <X aria-hidden />} {t(value ? 'truth' : 'lie')}</span>
        </button>
    );

    return <>
        <Question text={translate(exercise.question, lang)} say={statement + '. ' + translate('isTrueOrFalse', lang)} tip={done && picked !== exercise.isTrue && translate(exercise.hint, lang)} />
        <div className="sheet" lang={lang}><p className={`task-line ${statement.length > 24 ? 'is-long' : ''}`}><span>{statement}</span></p></div>
        <div className="choices" lang={lang}>{key(true)}{key(false)}</div>
    </>;
};
export default TrueFalse;
