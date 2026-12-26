import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { getRandomMultiplicationExercise } from '../data/multiplication';
import { rewardOf, trackMultiplicationAnswer } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { choiceTask, useVoice } from '../speech/useVoice';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
import VoiceKey from './ui/VoiceKey';
import RewardCelebration, { type Reward } from './RewardCelebration';

const ROUND_LENGTH = 10;

const MultiplicationRound = ({ level }: { level: number }) => {
    const navigate = useNavigate();
    const [exercise, setExercise] = useState(() => getRandomMultiplicationExercise(level));
    const [step, setStep] = useState(1);
    const [wrongPicks, setWrongPicks] = useState<string[]>([]);
    const [solved, setSolved] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [collected, setCollected] = useState({ xp: 0, leveledUp: false });
    const [reward, setReward] = useState<Reward | null>(null);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const correct = exercise.options?.[exercise.correctIndex ?? -1];

    const loadTask = (nextStep: number) => {
        setStep(nextStep);
        setExercise(getRandomMultiplicationExercise(level));
        setWrongPicks([]);
        setSolved(false);
        setShowHint(false);
    };

    const handleAnswer = (option: string) => {
        if (solved || reward) return;

        if (option !== correct) {
            soundManager.playIncorrect();
            setWrongPicks(picks => [...picks, option]);
            if (wrongPicks.length >= 1) setShowHint(true);
            return;
        }

        soundManager.playCorrect();
        setSolved(true);
        const result = rewardOf(trackMultiplicationAnswer(step === ROUND_LENGTH));
        // Rewards are collected and shown once at the end, so nothing interrupts the round
        const next = { ...result, xp: collected.xp + result.xp, leveledUp: collected.leveledUp || result.leveledUp };
        setCollected(next);

        timer.current = window.setTimeout(() => {
            if (step === ROUND_LENGTH) {
                soundManager.playLevelUp();
                setReward(next);
            } else {
                loadTask(step + 1);
            }
        }, 700);
    };

    const options = exercise.options;
    const spoken = useMemo(() => (options && correct ? choiceTask(options, correct) : 'no'), [options, correct]);
    const voice = useVoice({
        task: solved || reward ? null : spoken,
        round: step,
        onAnswer: (answer, sure) => { if (sure && options && !wrongPicks.includes(options[answer])) handleAnswer(options[answer]); },
        extras: { help: () => setShowHint(true) },
        nameOf: answer => options?.[answer] ?? '',
    });

    const [question, solvedQuestion] = [exercise.question.de, exercise.question.de.replace('?', correct ?? '?')];

    return (
        <div className="play math-play" data-subject="math">
            <GameHeader title="Malrechnen" step={step} total={ROUND_LENGTH} onBack={() => navigate('/game/multiplication')} />

            <div className="play-stage">
                <Ask voice={<VoiceKey voice={voice} offer={spoken === 'no' ? undefined : 'answer'} />}>
                    {exercise.hint && (showHint ? (
                        <div className="hint" role="note">
                            <Lightbulb aria-hidden />
                            <p>{exercise.hint.de}</p>
                        </div>
                    ) : (
                        <button type="button" className="btn btn-quiet" onClick={() => setShowHint(true)}>
                            <Lightbulb aria-hidden /> Hilfe
                        </button>
                    ))}
                </Ask>

                <motion.div
                    key={`${step}-${exercise.id}`}
                    className="sheet"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <div className="sum" aria-live="polite">{solved ? solvedQuestion : question}</div>
                </motion.div>
            </div>

            <div className="choices">
                {options?.map((option, i) => {
                    const wrong = wrongPicks.includes(option);
                    return (
                        <button
                            key={i}
                            type="button"
                            className={`key choice ${solved && option === correct ? 'is-right' : wrong ? 'is-wrong' : ''}`}
                            disabled={wrong}
                            onClick={() => handleAnswer(option)}
                        >
                            {option}
                        </button>
                    );
                })}
            </div>

            <RewardCelebration
                voice
                onBack={() => navigate('/game/multiplication')}
                show={reward !== null}
                reward={reward}
                onClose={() => {
                    setReward(null);
                    setCollected({ xp: 0, leveledUp: false });
                    loadTask(1);
                }}
            />
        </div>
    );
};

const MultiplicationGameView = () => {
    const { levelId } = useParams<{ levelId: string }>();
    const level = Math.min(3, Math.max(1, parseInt(levelId ?? '1', 10) || 1));
    return <MultiplicationRound key={level} level={level} />;
};

export default MultiplicationGameView;
