import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { numOptions, pick, rnd, roundOf, type Memory } from '../quiz/core';
import { FEW, memoryOf } from '../quiz/memory';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
import Critter from '../world/Critter';
import { loadWorld } from '../world/state';

type Task = [text: string, answer: number];
const minus = (from: [number, number], take: (x: number) => [number, number]): Task => {
    const x = rnd(...from), y = rnd(...take(x));
    return [`${x} - ${y}`, x - y];
};
/** Up to 20, then times tables and up to 100, then division */
const TASKS: (() => Task)[][] = [
    [() => { const x = rnd(1, 10), y = rnd(1, 10); return [`${x} + ${y}`, x + y]; }, () => minus([5, 19], x => [1, x])],
    [() => { const x = rnd(2, 10), y = rnd(2, 9); return [`${x} × ${y}`, x * y]; }, () => minus([50, 99], () => [10, 49])],
    [() => { const x = rnd(1, 10), y = rnd(2, 10); return [`${x * y} : ${y}`, x]; }, () => { const x = rnd(3, 9), y = rnd(11, 19); return [`${x} × ${y}`, x * y]; }],
];
const newProblem = (level: number) => {
    const [q, a] = pick(TASKS[level - 1])();
    return { key: q, q, a, options: numOptions(a, [pick([a - 10, a + 10])], 1, 0, 3).map(Number) };
};
const newRound = (level: number, memory: Memory) => roundOf(() => newProblem(level), 10, memory);

const BridgeGameView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().bridgeLevel);
    const [memory] = useState(() => memoryOf('bridge', FEW));
    const [problems, setProblems] = useState(() => newRound(level, memory));
    const [rounds, setRounds] = useState(1);
    const problem = problems[rounds - 1];
    const [isStepping, setIsStepping] = useState(false);
    const [charPos, setCharPos] = useState(0);
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const { options } = problem;

    const restart = (l: number) => {
        stop();
        setLevel(l);
        setProblems(newRound(l, memory));
        setRounds(1);
        setCharPos(0);
        setIsStepping(false);
        setWrongPick(null);
    };

    const handleSelectLevel = (l: number) => {
        setGameLevel('bridge', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const startNextRound = () => {
        memory.add(problem.key);
        if (rounds < 10) {
            setRounds(rounds + 1);
            setIsStepping(false);
            return;
        }
        setReward(rewardOf(trackGeneralGame('bridge', 30)));
        setShowReward(true);
    };

    const handleAnswer = (val: number) => {
        if (isStepping || showReward) return;

        if (val === problem.a) {
            soundManager.playCorrect();
            setIsStepping(true);
            setCharPos(charPos + 1);
            later(startNextRound, 800);
        } else {
            soundManager.playIncorrect();
            setWrongPick(val);
            later(() => setWrongPick(null), 600);
        }
    };

    const [outfit] = useState(() => loadWorld().outfit);

    return (
        <div className="play" data-subject="math">
            <GameHeader title="Rechen-Brücke" step={rounds} total={10} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="bridge"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => setShowLevelPicks(false)}
                        title="Rechen-Brücke"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Baue die Brücke!" />
                    
                    <div className="sheet bridge-task">{problem.q.replace('-', '−')} = ?</div>

                    <div className="bridge-scene" aria-hidden>
                        <div className="cliff left">⛰️</div>
                        <div className="water">🌊</div>
                        <div className="cliff right">🏝️</div>

                        <div className="bridge-path">
                            {Array.from({ length: 11 }).map((_, i) => (
                                <div key={i} className={`plank ${i < charPos ? 'solid' : i === charPos ? 'active' : ''}`} />
                            ))}
                            
                            <motion.div 
                                className="character"
                                animate={{ 
                                    left: `${((charPos + 0.5) / 11) * 100}%`,
                                }}
                                transition={{ type: 'spring', damping: 15 }}
                            >
                                <Critter kind="fox" mood={isStepping ? 'happy' : 'idle'} outfit={outfit} />
                            </motion.div>
                        </div>
                    </div>

                    <div className="choices choices-3">
                        {options.map((opt, i) => (
                            <motion.button
                                key={i}
                                className={`key choice ${isStepping && opt === problem.a ? 'is-right' : wrongPick === opt ? 'is-wrong' : ''}`}
                                onClick={() => handleAnswer(opt)}
                            >
                                {opt}
                            </motion.button>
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

export default BridgeGameView;
