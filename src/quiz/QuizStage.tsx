import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Volume2 } from 'lucide-react';
import Ask from '../components/ui/Ask';
import NextKey from '../components/ui/NextKey';
import VoiceKey from '../components/ui/VoiceKey';
import { PRAISE, TRY, pick } from '../data/cheer';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import { NEXT } from '../speech/messages';
import { choiceTask, timeToRead, useGoOn, useVoice } from '../speech/useVoice';
import QuizVisual from './QuizVisual';
import { shuffle, type Question } from './core';
import { addTexts, useTranslation } from '../i18n/language';
import { Hint, PhraseHint, TranslateKey } from '../i18n/Translation';
import { useRecorded } from '../i18n/recorded';
import quizTexts from '../i18n/texts/quiz.json';
import Emoji from '../components/ui/Emoji';

addTexts(quizTexts);
const ASK = 'Tippe mich an, wenn du einen Tipp brauchst.';
// Said until the child has asked Foxi once
let knowsTips = false;

interface Props {
    question: Question;
    /** Called once the question is solved */
    onDone: (hadMistake: boolean) => void;
    /** Can the answers be spoken? Not where they sound alike, like the endings of verbs. */
    voice?: boolean;
}

/** One question with its answers and Foxi, who reacts to every tap. Give it a new `key` for each question. */
const QuizStage = ({ question, onDone, voice: canSay = true }: Props) => {
    const [wrong, setWrong] = useState<string[]>([]);
    const [solved, setSolved] = useState(false);
    const [placed, setPlaced] = useState<number[]>([]);
    const [shake, setShake] = useState<number | null>(null);
    const [says, setSays] = useState<string | null>(null);
    const [mistakes, setMistakes] = useState(0);
    const [helped, setHelped] = useState(false);
    const timers = useRef<number[]>([]), left = useRef(false);
    const { order, options, explain } = question, { lang } = useTranslation();
    // German first: what a task means is shown only after a tap on the key
    const hasHelp = Boolean(question.help) && lang !== 'de', help = helped ? question.help : undefined, plain = !hasHelp || helped;
    // New questions have no recording at first: a key that stays silent is not shown
    const canHear = useRecorded([question.q], 'de') !== false, canHearTask = useRecorded([question.say ?? ''], question.lang === 'en-GB' ? 'en' : 'de') !== false;
    const tiles = useMemo(() => {
        const list = (order ?? []).map((text, i) => ({ text, i }));
        let mixed = shuffle(list);
        for (let n = 0; n < 8 && mixed.every((t, i) => t.i === i); n++) mixed = shuffle(list);
        return mixed;
    }, [order]);
    useEffect(() => { const list = timers.current; return () => list.forEach(clearTimeout); }, []);

    const giveTip = () => { if (!solved) setSays(question.hint ?? 'Du schaffst das! Lies noch einmal in Ruhe.'); };
    const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
    // The voice, a finger and the time may all say it at once
    const goOn = () => { if (!left.current) { left.current = true; onDone(mistakes > 0); } };
    const finish = () => {
        setSolved(true); soundManager.playCorrect(); setSays(explain ?? pick(PRAISE));
        if (!explain) later(goOn, 1100);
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

    const spoken = useMemo(() => (options && question.answer ? choiceTask(options, question.answer, [question.q, question.big, question.text].filter(text => text !== undefined)) : 'no'), [options, question]);
    const listens = canSay && !order;
    const voice = useVoice({
        use: listens,
        task: !solved ? spoken : explain ? NEXT : null,
        onAnswer: (answer, sure) => {
            if (!sure || !options) return;
            if (solved) goOn(); else choose(options[answer]);
        },
        extras: { help: solved ? undefined : giveTip },
        nameOf: answer => options?.[answer] ?? '',
    });
    const pause = timeToRead(explain ?? ''), goes = useGoOn(solved && Boolean(explain), goOn, pause);

    const long = Boolean(order?.some(o => o.length > 14)) || Boolean(options?.some(o => o.length > 13));
    const longest = Math.max(0, ...(options ?? []).flatMap(o => o.split(/[\s-]/).map(w => w.length)));
    const signs = options?.every(o => o.length <= 3) ?? false;
    const reading = help?.reading, helpKey = hasHelp && !(order && solved) && <TranslateKey short open={helped} onClick={() => setHelped(!helped)} />;
    const gap = (text: string) => text.split('__').flatMap((part, i) => (i ? [<span key={i} className={`gap ${solved ? 'is-right' : ''}`}>{solved ? question.answer : '\u00a0'}</span>, part] : [part]));

    return (
        <div className="play-stage quiz-stage">
            <Ask text={question.q} help={!plain ? <></> : help?.ask ? <PhraseHint of={[help.ask]} /> : <Hint of={question.q} as={help?.q} />} onSay={canHear ? () => speakGerman(question.q) : undefined} mood={solved ? 'happy' : mistakes ? 'think' : 'idle'} foxiLabel="Foxi um einen Tipp bitten" onFoxi={() => { knowsTips = true; giveTip(); }} voice={listens ? <VoiceKey voice={voice} offer={spoken === 'no' ? undefined : 'answer'} ask={goes ? 'Gleich geht es weiter.' : solved && explain ? 'Sag „Weiter“.' : undefined} /> : undefined}>
                <p className={`ask-says ${solved ? 'is-right' : says ? '' : 'is-invite'}`} role="status">{says ? <>{says}<Hint of={says} as={solved ? help?.explain : undefined} /></> : !knowsTips && <>{ASK}<Hint of={ASK} /></>}</p>
                {helpKey}
            </Ask>
            {(question.big || question.text || question.emoji || question.visual || order) && (
                <div className={`sheet quiz-sheet ${order ? 'is-order' : ''} ${long ? 'is-long' : ''}`}>
                    {question.emoji && <span className="quiz-emoji" aria-hidden><Emoji of={question.emoji} /></span>}
                    {question.visual && <QuizVisual v={question.visual} />}
                    {question.big && <p className={`quiz-big ${question.big.length > 13 ? 'is-small' : ''}`}>{solved && question.answer && question.big.includes('?') && !question.big.includes('→') ? question.big.replace('?', question.answer) : question.big.includes('__') && !question.big.includes('___') ? gap(question.big) : question.big}{help?.big && <Hint of={question.big} as={help.big} />}</p>}
                    {question.text && <p className="quiz-text">{question.text.includes('__') && !question.text.includes('___') ? gap(question.text) : question.text}{help?.text && <Hint of={question.text} as={help.text} />}{help?.sentences && <PhraseHint of={help.sentences} />}{reading && <Hint of={question.text} as={reading[0]} />}</p>}
                    {/* Whole sentences take much room: only the next empty line is shown */}
                    {order && order.slice(0, long ? placed.length + 1 : undefined).map((_, i) => <span key={i} className={`slot ${placed[i] !== undefined ? 'is-full' : ''} ${solved ? 'is-right' : ''}`}>{placed[i] !== undefined ? order[placed[i]] : '\u00a0'}</span>)}
                    {question.say && question.say !== question.q && canHearTask && (solved || !order) && <button type="button" className="icon-btn quiz-say" aria-label="Vorlesen" onClick={() => speakGerman(question.say!, undefined, question.lang)}><Volume2 aria-hidden /></button>}
                </div>
            )}
            {options && (
                <div style={{ '--word': longest } as CSSProperties} className={`choices choices-words ${longest > 7 && !long ? 'has-long-word' : ''} ${long ? 'choices-long' : signs && options.length === 3 ? 'choices-3' : ''}`}>
                    {options.map(o => <button type="button" key={o} className={`key choice ${solved && o === question.answer ? 'is-right' : wrong.includes(o) ? 'is-wrong' : ''}`} disabled={wrong.includes(o)} onClick={() => choose(o)}><span className="choice-word">{o}</span>{help && <Hint of={o} as={help.options?.[o]} />}</button>)}
                </div>
            )}
            {order && (
                <div className={`order-tiles ${long ? 'is-long' : ''}`}>
                    {tiles.map(({ text, i }) => <button type="button" key={i} className={`key ${placed.includes(i) ? 'is-used' : ''} ${shake === i ? 'is-wrong' : ''}`} onClick={() => place(i)}>{text}{reading && <Hint of={text} as={reading[i]} />}</button>)}
                </div>
            )}
            {solved && explain && <NextKey className="quiz-next" autoFocus goes={goes} ms={pause} onClick={goOn} />}
        </div>
    );
};
export default QuizStage;
