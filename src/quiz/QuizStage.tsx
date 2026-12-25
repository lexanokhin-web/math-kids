import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import Critter from '../world/Critter';
import { loadWorld } from '../world/state';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import QuizVisual from './QuizVisual';
import { pick, shuffle, type Question } from './core';
import { Hint } from '../i18n/Translation';

const ASK = 'Tippe mich an, wenn du einen Tipp brauchst.';
const PRAISE = ['Super!', 'Genau!', 'Klasse!', 'Richtig!', 'Toll gemacht!', 'Du kannst das!'];
const TRY = ['Fast! Probier es noch einmal.', 'Schau noch mal genau hin.', 'Nicht schlimm. Noch ein Versuch!'];

interface Props { question: Question; /** Called once the question is solved */ onDone: (hadMistake: boolean) => void }

/** One question with its answers and Foxi, who reacts to every tap. Give it a new `key` for each question. */
const QuizStage = ({ question, onDone }: Props) => {
    const [wrong, setWrong] = useState<string[]>([]);
    const [solved, setSolved] = useState(false);
    const [placed, setPlaced] = useState<number[]>([]);
    const [shake, setShake] = useState<number | null>(null);
    const [says, setSays] = useState<string | null>(null);
    const [mistakes, setMistakes] = useState(0);
    const [outfit] = useState(() => loadWorld().outfit);
    const timers = useRef<number[]>([]);
    const { order, options } = question;
    const tiles = useMemo(() => {
        const list = (order ?? []).map((text, i) => ({ text, i }));
        let mixed = shuffle(list);
        for (let n = 0; n < 8 && mixed.every((t, i) => t.i === i); n++) mixed = shuffle(list);
        return mixed;
    }, [order]);
    useEffect(() => { const list = timers.current; return () => list.forEach(clearTimeout); }, []);

    const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
    const finish = () => {
        setSolved(true); soundManager.playCorrect(); setSays(question.explain ?? pick(PRAISE));
        if (!question.explain) later(() => onDone(mistakes > 0), 1100);
    };
    const miss = () => { soundManager.playIncorrect(); setMistakes(m => m + 1); setSays(question.hint ?? pick(TRY)); };

    const choose = (option: string) => {
        if (solved || wrong.includes(option)) return;
        if (option === question.answer) finish();
        else { setWrong([...wrong, option]); miss(); }
    };
    const place = (i: number) => {
        if (solved || placed.includes(i)) return;
        // Equal words may be used in either position
        const next = placed.length;
        if (order![i] !== order![next]) { setShake(i); later(() => setShake(null), 450); miss(); return; }
        const now = [...placed, i];
        setPlaced(now);
        if (now.length === order!.length) finish(); else soundManager.playClick();
    };

    const long = Boolean(order?.some(o => o.length > 14)) || Boolean(options?.some(o => o.length > 13));
    const signs = options?.every(o => o.length <= 3) ?? false;
    const gap = (text: string) => text.split('__').flatMap((part, i) => (i ? [<span key={i} className={`gap ${solved ? 'is-right' : ''}`}>{solved ? question.answer : '\u00a0'}</span>, part] : [part]));

    return (
        <div className="play-stage quiz-stage">
            <div className="quiz-q">
                <h2 className="play-q">{question.q}<Hint of={question.q} /></h2>
                <button type="button" className="icon-btn" aria-label="Frage vorlesen" onClick={() => speakGerman(question.q)}><Volume2 aria-hidden /></button>
            </div>
            {(question.big || question.text || question.emoji || question.visual || order) && (
                <div className={`sheet quiz-sheet ${order ? 'is-order' : ''} ${long ? 'is-long' : ''}`}>
                    {question.emoji && <span className="quiz-emoji" aria-hidden>{question.emoji}</span>}
                    {question.visual && <QuizVisual v={question.visual} />}
                    {question.big && <p className={`quiz-big ${question.big.length > 13 ? 'is-small' : ''}`}>{solved && question.answer && question.big.includes('?') && !question.big.includes('→') ? question.big.replace('?', question.answer) : question.big.includes('__') && !question.big.includes('___') ? gap(question.big) : question.big}</p>}
                    {question.text && <p className="quiz-text">{question.text.includes('__') && !question.text.includes('___') ? gap(question.text) : question.text}</p>}
                    {order && order.map((_, i) => <span key={i} className={`slot ${placed[i] !== undefined ? 'is-full' : ''} ${solved ? 'is-right' : ''}`}>{placed[i] !== undefined ? order[placed[i]] : '\u00a0'}</span>)}
                    {question.say && question.say !== question.q && (solved || !order) && <button type="button" className="icon-btn quiz-say" aria-label="Vorlesen" onClick={() => speakGerman(question.say!, undefined, question.lang)}><Volume2 aria-hidden /></button>}
                </div>
            )}
            {options && (
                <div className={`choices choices-words ${long ? 'choices-long' : signs && options.length === 3 ? 'choices-3' : ''}`}>
                    {options.map(o => <button type="button" key={o} className={`key choice ${solved && o === question.answer ? 'is-right' : wrong.includes(o) ? 'is-wrong' : ''}`} disabled={wrong.includes(o)} onClick={() => choose(o)}>{o}</button>)}
                </div>
            )}
            {order && (
                <div className={`order-tiles ${long ? 'is-long' : ''}`}>
                    {tiles.map(({ text, i }) => <button type="button" key={i} className={`key ${placed.includes(i) ? 'is-used' : ''} ${shake === i ? 'is-wrong' : ''}`} onClick={() => place(i)}>{text}</button>)}
                </div>
            )}
            <div className="coach">
                <button type="button" className="coach-fox" aria-label="Foxi um einen Tipp bitten" onClick={() => { if (!solved) setSays(question.hint ?? 'Du schaffst das! Lies noch einmal in Ruhe.'); }}>
                    <span key={`${solved}${mistakes}`} className={solved ? 'hop' : mistakes ? 'nod' : ''}><Critter kind="fox" mood={solved ? 'happy' : mistakes ? 'think' : 'idle'} outfit={outfit} /></span>
                </button>
                <p className={`coach-says ${solved ? 'is-right' : ''}`} role="status">{says ?? <>{ASK}<Hint of={ASK} /></>}</p>
                {solved && question.explain && <button type="button" className="btn btn-primary" onClick={() => onDone(mistakes > 0)}>Weiter</button>}
            </div>
        </div>
    );
};
export default QuizStage;
