import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { rnd, roundOf, type Memory } from '../quiz/core';
import { FEW, memoryOf } from '../quiz/memory';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';

const SIGNS = [
    { sign: '>', label: 'größer' },
    { sign: '=', label: 'gleich' },
    { sign: '<', label: 'kleiner' },
] as const;

/** Level 1: numbers up to 20, then up to 100 and 1000 with sums and differences on the left */
const newProblem = (level: number) => {
    const max = [20, 100, 1000][level - 1];
    let left = rnd(1, max), leftLabel = String(left);
    if (Math.random() < [0, 0.4, 0.8][level - 1]) {
        const x = rnd(1, max / 2), y = rnd(1, max / 2);
        // The larger number first, so that no result is below zero
        [leftLabel, left] = Math.random() < 0.5 ? [`${x} + ${y}`, x + y] : [`${Math.max(x, y)} − ${Math.min(x, y)}`, Math.abs(x - y)];
    }
    // By chance alone both sides would hardly ever be equal
    const right = Math.random() < 0.18 ? left : rnd(1, max);
    return { key: `${leftLabel}|${right}`, left, right, leftLabel, rightLabel: String(right) };
};
const newRound = (level: number, memory: Memory) => roundOf(() => newProblem(level), 10, memory);

const ComparisonGameView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().comparisonLevel);
    const [memory] = useState(() => memoryOf(`comparison`, FEW));
    const [problems, setProblems] = useState(() => newRound(level, memory));
    const [rounds, setRounds] = useState(1);
    const problem = problems[rounds - 1];
    const [answer, setAnswer] = useState<'<' | '>' | '=' | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const rightSign = problem.left < problem.right ? '<' : problem.left > problem.right ? '>' : '=';
    const result = answer && (answer === rightSign ? 'correct' : 'incorrect');

    const restart = (l: number) => {
        stop();
        setLevel(l);
        setProblems(newRound(l, memory));
        setRounds(1);
        setAnswer(null);
    };

    const handleSelectLevel = (l: number) => {
        setGameLevel('comparison', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const startNextRound = () => {
        memory.add(problem.key);
        if (rounds < 10) {
            setRounds(rounds + 1);
            setAnswer(null);
            return;
        }
        setReward(rewardOf(trackGeneralGame('comparison', 25)));
        setShowReward(true);
    };

    const handleCompare = (choice: '<' | '>' | '=') => {
        if (answer || showReward) return;
        setAnswer(choice);

        if (choice === rightSign) {
            soundManager.playCorrect();
            later(startNextRound, 1000);
        } else {
            soundManager.playIncorrect();
            later(() => setAnswer(null), 1000);
        }
    };

    return (
        <div className="play" data-subject="math">
            <GameHeader title="Größer oder kleiner" step={rounds} total={10} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="comparison"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => setShowLevelPicks(false)}
                        title="Größer oder Kleiner?"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Welches Zeichen passt?"><p className="ask-says">Das Krokodil frisst immer die größere Zahl.</p></Ask>

                    <div className="sheet compare">
                        <span>{problem.leftLabel}</span>
                        <span className={`answer-slot ${result === 'correct' ? 'is-right' : result === 'incorrect' ? 'is-wrong' : ''}`}>
                            {answer ?? '?'}
                        </span>
                        <span>{problem.rightLabel}</span>
                    </div>

                    <div className="choices choices-3">
                        {SIGNS.map(({ sign, label }) => (
                            <button
                                key={sign}
                                type="button"
                                className={`key choice ${answer === sign ? (result === 'correct' ? 'is-right' : 'is-wrong') : ''}`}
                                onClick={() => handleCompare(sign)}
                            >
                                {sign}
                                <small>{label}</small>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <RewardCelebration 
                show={showReward}
                onClose={() => {
                    setShowReward(false);
                    restart(level);
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default ComparisonGameView;
