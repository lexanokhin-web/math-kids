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

/** Steps of one, two, five or ten, then forwards or backwards up to 100, then doubling and tripling */
const newProblem = (level: number) => {
    let start: number, next: (n: number) => number, mistake: number;
    if (level === 3) {
        // Doubling, tripling, doubling and one more or less, or steps that grow
        const factor = rnd(2, 3), more = rnd(-1, 1), grow = Math.random() < 0.4, first = rnd(1, 6);
        start = grow ? rnd(1, 30) : rnd(3, factor === 2 ? 25 : 12);
        let step = first;
        next = grow ? n => n + step++ : n => n * factor + more;
        const [b, c] = grow ? [start + first, start + 2 * first + 1] : [next(start), next(next(start))];
        mistake = c + (c - b); // the last step once more
    } else {
        const back = level === 2 && Math.random() < 0.5;
        const step = (back ? -1 : 1) * (level === 1 ? pick([1, 1, 2, 2, 5, 10]) : rnd(2, 9));
        start = level === 1 ? rnd(0, 30) : back ? rnd(30, 100) : rnd(1, 50);
        next = n => n + step;
        mistake = start + step * 4; // one number too far
    }
    const trail = [start];
    while (trail.length < 4) trail.push(next(trail[trail.length - 1]));
    const answer = trail.pop()!;
    return { key: trail.join(), sequence: [...trail, null], answer, options: numOptions(answer, [mistake], 1, 0, 3).map(Number) };
};
const newRound = (level: number, memory: Memory) => roundOf(() => newProblem(level), 10, memory);

const SequenceGameView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().sequenceLevel);
    const [memory] = useState(() => memoryOf('sequence', FEW));
    const [sequences, setSequences] = useState(() => newRound(level, memory));
    const [rounds, setRounds] = useState(1);
    const currentSeq = sequences[rounds - 1];
    const [selected, setSelected] = useState<number | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const { options } = currentSeq;

    const restart = (l: number) => {
        stop();
        setLevel(l);
        setSequences(newRound(l, memory));
        setRounds(1);
        setSelected(null);
    };

    const handleSelectLevel = (l: number) => {
        setGameLevel('sequence', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const startNextRound = () => {
        memory.add(currentSeq.key);
        if (rounds < 10) {
            setRounds(rounds + 1);
            setSelected(null);
            return;
        }
        setReward(rewardOf(trackGeneralGame('sequence', 25)));
        setShowReward(true);
    };

    const handleSelect = (val: number) => {
        if (selected !== null || showReward) return;
        setSelected(val);
        if (val === currentSeq.answer) {
            soundManager.playCorrect();
            later(startNextRound, 1500);
        } else {
            soundManager.playIncorrect();
            later(() => setSelected(null), 1000);
        }
    };

    return (
        <div className="play" data-subject="math">
            <GameHeader title="Zahlen-Schlange" step={rounds} total={10} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="sequence"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => setShowLevelPicks(false)}
                        title="Zahlen-Schlange"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Was kommt als Nächstes?" />
                    
                    <div className="sheet sequence-trail">
                        {currentSeq.sequence.map((n, i) => (
                            <motion.div
                                key={`step-${i}-${n}`}
                                className={`seq-step ${n === null ? (selected === currentSeq.answer ? 'is-right' : 'missing') : ''}`}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                {n ?? (selected === currentSeq.answer ? selected : '?')}
                            </motion.div>
                        ))}
                    </div>

                    <div className="choices choices-3">
                        {options.map((opt, i) => (
                            <motion.button
                                key={i}
                                className={`key choice ${selected === opt ? (opt === currentSeq.answer ? 'is-right' : 'is-wrong') : ''}`}
                                onClick={() => handleSelect(opt)}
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

export default SequenceGameView;
