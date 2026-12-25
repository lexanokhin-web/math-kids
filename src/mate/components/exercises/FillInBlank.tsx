import { Fragment, useEffect, useRef, useState } from 'react';
import type { FillBlankExercise, TaskProps } from '../../data/types';
import Numpad from '../../../components/ui/Numpad';
import { answerSound, soundManager } from '../../../utils/soundManager';
import { useLater } from '../../../utils/useLater';
import { isRightAnswer } from '../../data/answer';
import { translate, useLocalization } from '../../hooks/useLocalization';
import Question from '../ui/Question';

const FillInBlank = ({ exercise, onAnswer }: TaskProps<FillBlankExercise>) => {
    const { t, lang } = useLocalization();
    const { later } = useLater();
    const [value, setValue] = useState('');
    const [result, setResult] = useState<boolean | null>(null);
    const input = useRef<HTMLInputElement>(null);
    const question = translate(exercise.question, lang), template = translate(exercise.template, lang), answer = translate(exercise.correctAnswer, lang);
    // Whole numbers have large keys, everything else needs a keyboard
    const digits = /^\d{1,6}$/.test(answer);
    useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);

    const check = () => {
        if (!value.trim() || result !== null) return;
        const right = isRightAnswer(value, answer, template);
        setResult(right);
        answerSound(right);
        // A tip needs time to be read
        later(() => onAnswer(right), right || !exercise.hint ? 1500 : 4000);
    };
    const state = result === null ? (value ? 'is-typed' : '') : result ? 'is-right' : 'is-wrong';
    const parts = template.split('___');

    return <>
        <Question text={question} say={question + '. ' + template.replace('___', lang === 'de' ? 'was?' : 'что?')} result={result} tip={translate(exercise.hint, lang)} />
        <div className="sheet" lang={lang}>
            <div className={`task-line ${template.length > 26 ? 'is-long' : ''}`}>
                {parts.map((part, i) => <Fragment key={i}>
                    {part.trim() && <span>{part.trim()}</span>}
                    {i < parts.length - 1 && (digits || result !== null
                        ? <span className={`mate-blank ${state}`} role="status">{result === false ? answer : value || '?'}</span>
                        : <input ref={i === 0 ? input : undefined} className={`mate-blank ${state}`} type="text" inputMode={/^[\d.,]+$/.test(answer) ? 'decimal' : 'text'} value={value} onChange={e => setValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && check()} placeholder="?" autoComplete="off" aria-label={t('answer')} />)}
                </Fragment>)}
            </div>
        </div>
        {digits
            ? <Numpad onDigit={d => { if (result === null) { soundManager.playClick(); setValue(v => (v.length < 7 ? v + d : v)); } }} onErase={() => { if (result === null) setValue(v => v.slice(0, -1)); }} onSubmit={check} ready={Boolean(value) && result === null} />
            : <button type="button" className="btn btn-primary btn-wide" onClick={check} disabled={!value.trim() || result !== null}>{t('check')}</button>}
    </>;
};
export default FillInBlank;
