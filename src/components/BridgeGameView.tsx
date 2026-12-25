import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
import Critter from '../world/Critter';
import { loadWorld } from '../world/state';

const BridgeGameView = () => {
    const navigate = useNavigate();
    const [rounds, setRounds] = useState(1);
    const [problem, setProblem] = useState({ q: '', a: 0 });
    const [options, setOptions] = useState<number[]>([]);
    const [isStepping, setIsStepping] = useState(false);
    const [charPos, setCharPos] = useState(0);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    // Level State
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.bridgeLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const generateProblem = useCallback((currentLevel: number = level) => {
        let a, b, q, ans;
        
        // Progression Logic
        // Difficulty mapping
        if (currentLevel === 1) {
            // Tier 1: Easy (Addition/Subtraction up to 20)
            if (Math.random() > 0.5) {
                a = Math.floor(Math.random() * 10) + 1;
                b = Math.floor(Math.random() * 10) + 1;
                q = `${a} + ${b}`;
                ans = a + b;
            } else {
                a = Math.floor(Math.random() * 15) + 5;
                b = Math.floor(Math.random() * a) + 1;
                q = `${a} - ${b}`;
                ans = a - b;
            }
        } else if (currentLevel === 2) {
            // Tier 2: Medium (Multiplication or Subtraction up to 100)
            if (Math.random() > 0.5) {
                a = Math.floor(Math.random() * 10) + 2;
                b = Math.floor(Math.random() * 8) + 2;
                q = `${a} × ${b}`;
                ans = a * b;
            } else {
                a = Math.floor(Math.random() * 50) + 50;
                b = Math.floor(Math.random() * 40) + 10;
                q = `${a} - ${b}`;
                ans = a - b;
            }
        } else {
            // Tier 3: Hard (Division or Complex mix)
            const res = Math.floor(Math.random() * 12) + 1;
            const divisor = Math.floor(Math.random() * 9) + 2;
            const dividend = res * divisor;
            q = `${dividend} : ${divisor}`;
            ans = res;
        }

        const dist = [ans + 1, ans - 1, ans + 2, Math.floor(ans * 1.5)].filter(v => v !== ans && v >= 0);
        setProblem({ q, a: ans });
        setOptions([ans, ...dist].slice(0, 3).sort(() => 0.5 - Math.random()));
        setIsStepping(false);
        setShowLevelPicks(false);
    }, [level]);

    const startNextRound = useCallback(() => {
        if (rounds >= 10) {
            const res = trackGeneralGame('bridge', 30, true);
            setReward({ sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp, xp: 30 });
            setShowReward(true);
            return;
        }
        setRounds(prev => prev + 1);
        generateProblem();
    }, [rounds, generateProblem]);

    const handleSelectLevel = useCallback((l: number) => {
        setLevel(l);
        setShowReward(false);
        setRounds(1);
        setCharPos(0);
        
        // Save level to progress
        const newProgress = setGameLevel('bridge', l);
        setPlayerProgress(newProgress);
        
        generateProblem(l);
        setShowLevelPicks(false);
    }, [generateProblem]);

    useEffect(() => {
        const timer = setTimeout(() => {
            generateProblem(level);
        }, 0);
        return () => clearTimeout(timer);
    }, [generateProblem, level]);

    const handleAnswer = useCallback((val: number) => {
        if (isStepping || showReward) return;

        if (val === problem.a) {
            soundManager.playCorrect();
            setIsStepping(true);
            setCharPos(prev => prev + 1);
            
            setTimeout(() => {
                startNextRound();
            }, 800);
        } else {
            soundManager.playIncorrect();
            setWrongPick(val);
            setTimeout(() => setWrongPick(null), 600);
        }
    }, [isStepping, showReward, problem.a, startNextRound]);

    const resetGame = () => {
        setShowLevelPicks(true);
        setShowReward(false);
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
                        onClose={() => charPos > 0 ? setShowLevelPicks(false) : navigate('/')}
                        title="Rechen-Brücke"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && problem.q && (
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
                                key={`${opt}-${i}`}
                                className={`key choice ${wrongPick === opt ? 'is-wrong' : ''}`}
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
                onClose={resetGame}
                reward={reward}
            />
        </div>
    );
};

export default BridgeGameView;
