import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Grid2x2, Keyboard, Lightbulb, Trophy } from 'lucide-react';
import type { GameMode, MathProblem } from '../utils/gameLogic';
import { generateProblem, getModeTitle, getSymbol, isVertical } from '../utils/gameLogic';
import { roundOf, type Memory } from '../quiz/core';
import { FEW, memoryOf } from '../quiz/memory';
import { rewardOf, trackGeneralGame, trackMathAnswer, type Achievement } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { choiceTask, useVoice } from '../speech/useVoice';
import GameHeader from './ui/GameHeader';
import MathHint from './MathHint';
import Ask from './ui/Ask';
import Numpad from './ui/Numpad';
import VoiceKey from './ui/VoiceKey';
import RewardCelebration, { type Reward } from './RewardCelebration';

const ROUND_LENGTH = 10;
const XP_PER_ROUND = 10;
const newRound = (mode: GameMode, difficulty: number, memory: Memory) => roundOf(() => generateProblem(mode, difficulty), ROUND_LENGTH, memory);

type InputMode = 'choice' | 'manual';

const HORIZONTAL_TABS = [
    { mode: 'addition', sign: '+', label: 'Plus' },
    { mode: 'subtraction', sign: '−', label: 'Minus' },
    { mode: 'manual', sign: '±', label: 'Gemischt' },
];
const VERTICAL_TABS = [
    { mode: 'verticalAddition', sign: '+', label: 'Plus' },
    { mode: 'verticalSubtraction', sign: '−', label: 'Minus' },
];
/** Older links point to separate "typing" routes; they are the same exercise. */
const TAB_ALIAS: Record<string, string> = { manualAddition: 'addition', manualSubtraction: 'subtraction' };

const readDifficulty = () => {
    const stored = parseInt(localStorage.getItem('mathkids_difficulty') ?? '', 10);
    // Below five there are not enough different tasks
    return Number.isNaN(stored) ? 10 : Math.min(1000, Math.max(5, stored));
};

const MathGame = ({ gameMode }: { gameMode: GameMode }) => {
    const navigate = useNavigate();
    const vertical = isVertical(gameMode);

    const [difficulty] = useState(readDifficulty);
    const [inputMode, setInputMode] = useState<InputMode>(() =>
        (localStorage.getItem('mathkids_input_mode') as InputMode | null) ??
        (gameMode.startsWith('manual') ? 'manual' : 'choice')
    );
    const [memory] = useState(() => memoryOf('plusminus', FEW));
    const [problems, setProblems] = useState<MathProblem[]>(() => newRound(gameMode, difficulty, memory));
    const [taskId, setTaskId] = useState(0);
    const [step, setStep] = useState(1);
    const problem = problems[step - 1];
    const [typed, setTyped] = useState('');
    const [wrongPicks, setWrongPicks] = useState<number[]>([]);
    const [mistakes, setMistakes] = useState(0);
    const [solved, setSolved] = useState(false);
    const [shake, setShake] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);
    const [toast, setToast] = useState<Achievement | null>(null);
    const timers = useRef<number[]>([]);
    /** What the answers of this round brought; the window at the end shows it */
    const gained = useRef({ xp: 0, leveledUp: false });

    useEffect(() => {
        const pending = timers.current;
        return () => pending.forEach(clearTimeout);
    }, []);

    const later = (fn: () => void, ms: number) => {
        timers.current.push(window.setTimeout(fn, ms));
    };

    const nextProblem = () => {
        setTaskId(id => id + 1);
        setTyped('');
        setWrongPicks([]);
        setMistakes(0);
        setSolved(false);
        setShowHint(false);
    };

    const handleAnswer = (answer: number) => {
        if (solved || shake || reward) return;

        if (answer !== problem.correctAnswer) {
            soundManager.playIncorrect();
            setShake(true);
            setWrongPicks(picks => [...picks, answer]);
            setMistakes(mistakes + 1);
            // Help arrives by itself on the second mistake
            if (mistakes + 1 >= 2) setShowHint(true);
            later(() => {
                setShake(false);
                setTyped('');
            }, 600);
            return;
        }

        soundManager.playCorrect();
        setSolved(true);
        memory.add(problem.key);
        const answerResult = trackMathAnswer(step === ROUND_LENGTH);
        gained.current.xp += answerResult.xp;
        gained.current.leveledUp ||= answerResult.leveledUp;

        if (step === ROUND_LENGTH) {
            const round = rewardOf(trackGeneralGame('math', XP_PER_ROUND, false));
            const { xp, leveledUp } = gained.current;
            later(() => {
                soundManager.playLevelUp();
                setReward({ ...round, xp: xp + round.xp, leveledUp: leveledUp || round.leveledUp });
            }, 700);
            return;
        }

        if (answerResult.unlockedAchievement) {
            setToast(answerResult.unlockedAchievement);
            later(() => setToast(null), 3000);
        }
        later(() => {
            setStep(step + 1);
            nextProblem();
        }, 700);
    };

    const submit = () => {
        if (typed) handleAnswer(parseInt(typed, 10));
    };

    const spoken = useMemo(() => {
        const { firstNumber, secondNumber, result, operation, missing } = problem, [a, b, c] = (['first', 'second', 'result'] as const).map((place, i) => (place === missing ? '' : [firstNumber, secondNumber, result][i]));
        const asks = [`${a} ${operation} ${b} = ${c}`];
        return inputMode === 'choice' ? choiceTask(problem.options.map(String), String(problem.correctAnswer), asks) : { kind: 'number' as const, upTo: Math.max(20, difficulty), right: problem.correctAnswer, asks };
    }, [problem, inputMode, difficulty]);
    const voice = useVoice({
        task: solved || shake || reward ? null : spoken,
        round: taskId,
        onAnswer: (answer, sure) => {
            if (inputMode === 'choice') { if (sure && !wrongPicks.includes(problem.options[answer])) handleAnswer(problem.options[answer]); return; }
            // Another number is only written down: the child sees it and decides
            setTyped(String(answer));
            if (sure) handleAnswer(answer);
        },
        extras: { yes: inputMode === 'manual' ? submit : undefined, no: () => setTyped(''), help: () => setShowHint(true) },
        nameOf: answer => String(inputMode === 'choice' ? problem.options[answer] : answer),
    });

    const pressDigit = (digit: string) => {
        if (solved || shake) return;
        soundManager.playClick();
        voice?.forget();
        setTyped(value => (value.length >= 4 ? value : value + digit));
    };

    const erase = () => {
        if (solved || shake) return;
        voice?.forget();
        setTyped(value => value.slice(0, -1));
    };

    const switchInput = (mode: InputMode) => {
        setInputMode(mode);
        setTyped('');
        localStorage.setItem('mathkids_input_mode', mode);
    };

    const restart = useCallback(() => {
        gained.current = { xp: 0, leveledUp: false };
        setReward(null);
        setStep(1);
        setProblems(newRound(gameMode, difficulty, memory));
        setTaskId(id => id + 1);
        setTyped('');
        setWrongPicks([]);
        setMistakes(0);
        setSolved(false);
        setShowHint(false);
    }, [gameMode, difficulty, memory]);

    const answerText = solved ? String(problem.correctAnswer) : typed || '?';
    const answerClass = `answer-slot ${solved ? 'is-right' : shake ? 'is-wrong' : typed ? 'is-typed' : ''}`;
    const symbol = getSymbol(gameMode, problem) === '-' ? '−' : '+';
    const activeTab = TAB_ALIAS[gameMode] ?? gameMode;
    const columns = Math.max(String(problem.firstNumber).length, String(problem.secondNumber).length, String(problem.correctAnswer).length);

    const digitCells = (value: string) =>
        value.padStart(columns, ' ').split('').map((digit, i) => <span key={i}>{digit.trim()}</span>);

    return (
        <div className="play math-play" data-subject="math">
            <GameHeader title={getModeTitle(gameMode)} step={step} total={ROUND_LENGTH}>
                <div className="segmented" role="group" aria-label="Rechenart">
                    {(vertical ? VERTICAL_TABS : HORIZONTAL_TABS).map(tab => (
                        <button
                            key={tab.mode}
                            type="button"
                            aria-pressed={activeTab === tab.mode}
                            aria-label={tab.label}
                            title={tab.label}
                            onClick={() => navigate(`/game/${tab.mode}`, { replace: true })}
                        >
                            <span className="sign" aria-hidden>{tab.sign}</span>
                        </button>
                    ))}
                </div>
                <div className="segmented" role="group" aria-label="Antworten">
                    <button type="button" aria-pressed={inputMode === 'choice'} onClick={() => switchInput('choice')}>
                        <Grid2x2 aria-hidden /> Wählen
                    </button>
                    <button type="button" aria-pressed={inputMode === 'manual'} onClick={() => switchInput('manual')}>
                        <Keyboard aria-hidden /> Tippen
                    </button>
                </div>
            </GameHeader>

            <div className="play-stage">
                <Ask voice={<VoiceKey voice={voice} offer="answer" confirm={inputMode === 'manual' ? 'Sag „Ja“ oder tippe auf den Haken.' : undefined} />}>
                    {showHint ? (
                        <MathHint {...problem.hint} />
                    ) : (
                        <button type="button" className="btn btn-quiet" onClick={() => setShowHint(true)}>
                            <Lightbulb aria-hidden /> Hilfe
                        </button>
                    )}
                </Ask>

                <motion.div
                    key={taskId}
                    className="sheet"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    {vertical ? (
                        <div className="sum-vertical">
                            <div><i />{digitCells(String(problem.firstNumber))}</div>
                            <div><i>{symbol}</i>{digitCells(String(problem.secondNumber))}</div>
                            <div className={answerClass} aria-live="polite"><i />{digitCells(answerText)}</div>
                        </div>
                    ) : (
                        <div className="sum">
                            {(['first', 'second', 'result'] as const).map((place, i) => (
                                <Fragment key={place}>
                                    {i > 0 && <span className="op">{i === 1 ? symbol : '='}</span>}
                                    {place === problem.missing
                                        ? <span className={answerClass} aria-live="polite">{answerText}</span>
                                        : <span>{[problem.firstNumber, problem.secondNumber, problem.result][i]}</span>}
                                </Fragment>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>

            {inputMode === 'choice' ? (
                <div className="choices">
                    {problem.options.map((option, index) => {
                        const wrong = wrongPicks.includes(option);
                        const right = solved && option === problem.correctAnswer;
                        return (
                            <button
                                key={index}
                                type="button"
                                className={`key choice ${right ? 'is-right' : wrong ? 'is-wrong' : ''}`}
                                disabled={wrong}
                                onClick={() => handleAnswer(option)}
                            >
                                {option}
                            </button>
                        );
                    })}
                </div>
            ) : (
                <Numpad onDigit={pressDigit} onErase={erase} onSubmit={submit} ready={Boolean(typed) && !solved} paused={reward !== null} />
            )}

            <AnimatePresence>
                {toast && (
                    <motion.div
                        className="toast"
                        role="status"
                        initial={{ y: -80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -80, opacity: 0 }}
                    >
                        <Trophy aria-hidden /> {toast.title}
                    </motion.div>
                )}
            </AnimatePresence>

            <RewardCelebration show={reward !== null} reward={reward} onClose={restart} voice />
        </div>
    );
};

const MODES: GameMode[] = [
    'addition', 'subtraction', 'verticalAddition', 'verticalSubtraction',
    'manual', 'manualAddition', 'manualSubtraction',
];

const GameView = () => {
    const { mode } = useParams<{ mode: string }>();
    const gameMode = MODES.find(m => m === mode) ?? 'addition';
    // A new key gives every exercise type a fresh round
    return <MathGame key={gameMode} gameMode={gameMode} />;
};

export default GameView;
