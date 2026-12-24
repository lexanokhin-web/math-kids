import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import { Hint } from '../i18n/Translation';

interface SequenceProblem {
    sequence: (number | null)[];
    answer: number;
}

const SequenceGameView = () => {
    const navigate = useNavigate();
    const [currentSeq, setCurrentSeq] = useState<SequenceProblem | null>(null);
    const [options, setOptions] = useState<number[]>([]);
    const [rounds, setRounds] = useState(1);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [selected, setSelected] = useState<number | null>(null);
    
    // Level State
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.sequenceLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const generateProblem = useCallback((currentLevel: number = level) => {
        let start, step, sequence, answer;
        
        // Difficulty logic
        // Difficulty mapping
        if (currentLevel === 1) {
            // Tier 1: Easy (Step 1 or 2, start up to 10)
            start = Math.floor(Math.random() * 10) + 1;
            step = Math.random() < 0.5 ? 1 : 2;
            sequence = [start, start + step, start + step * 2, null];
            answer = start + step * 3;
        } else if (currentLevel === 2) {
            // Tier 2: Medium (Subtractions or Addition up to 100)
            if (Math.random() < 0.5) {
                // Add up to 100
                start = Math.floor(Math.random() * 50) + 1;
                step = Math.floor(Math.random() * 5) + 2;
                sequence = [start, start + step, start + step * 2, null];
                answer = start + step * 3;
            } else {
                // Subtract
                start = Math.floor(Math.random() * 100) + 30;
                step = Math.floor(Math.random() * 5) + 2;
                sequence = [start, start - step, start - step * 2, null];
                answer = start - step * 3;
            }
        } else {
            // Tier 3: Hard (Geometric or Complex)
            start = Math.floor(Math.random() * 6) + 2;
            const mult = Math.random() < 0.5 ? 2 : 3;
            sequence = [start, start * mult, start * mult * mult, null];
            answer = start * mult * mult * mult;
        }

        const distractors = [answer + 2, answer - 1, answer + 5, Math.floor(answer * 1.2)].filter(v => v !== answer);
        setCurrentSeq({ sequence, answer });
        setOptions([answer, ...distractors].slice(0, 3).sort(() => 0.5 - Math.random()));
        setSelected(null);
        setShowLevelPicks(false);
    }, [level]);

    const startNextRound = useCallback(() => {
        if (rounds >= 10) {
            const res = trackGeneralGame('sequence', 25, true);
            setReward({ sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp, xp: 25 });
            setShowReward(true);
            return;
        }
        setRounds(prev => prev + 1);
        generateProblem();
    }, [rounds, generateProblem]);

    const hasInitialized = useRef(false);
    useEffect(() => {
        if (!hasInitialized.current) {
            hasInitialized.current = true;
            setTimeout(() => {
                generateProblem(level);
            }, 0);
        }
    }, [generateProblem, level]);

    const handleSelectLevel = (l: number) => {
        setLevel(l);
        setShowReward(false);
        setRounds(1);
        
        // Save level to progress
        const newProgress = setGameLevel('sequence', l);
        setPlayerProgress(newProgress);
        
        generateProblem(l);
        setShowLevelPicks(false);
    };

    const handleSelect = (val: number) => {
        if (selected !== null || !currentSeq || showReward) return;
        setSelected(val);
        if (val === currentSeq.answer) {
            soundManager.playCorrect();
            setTimeout(() => startNextRound(), 1500);
        } else {
            soundManager.playIncorrect();
            setTimeout(() => setSelected(null), 1000);
        }
    };

    const resetGame = () => {
        setShowLevelPicks(true);
        setShowReward(false);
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
                        onClose={() => currentSeq ? setShowLevelPicks(false) : navigate('/')}
                        title="Zahlen-Schlange"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && currentSeq && (
                <div className="play-stage">
                    <h2 className="play-q">Was kommt als Nächstes?<Hint of="Was kommt als Nächstes?" /></h2>
                    
                    <div className="sheet sequence-trail">
                        {currentSeq.sequence.map((n, i) => (
                            <motion.div
                                key={`step-${i}-${n}`}
                                className={`seq-step ${n === null ? (selected === currentSeq.answer ? 'is-right' : 'missing') : ''}`}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                {n === null ? (selected && selected === currentSeq.answer ? selected : '?') : n}
                            </motion.div>
                        ))}
                    </div>

                    <div className="choices choices-3">
                        {options.map((opt, i) => (
                            <motion.button
                                key={`${opt}-${i}`}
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
                onClose={resetGame}
                reward={reward}
            />
        </div>
    );
};

export default SequenceGameView;
