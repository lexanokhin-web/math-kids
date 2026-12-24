import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import { Hint } from '../i18n/Translation';

interface ComparisonProblem {
    left: number;
    right: number;
    leftLabel: string | number;
    rightLabel: string | number;
}

const SIGNS = [
    { sign: '>', label: 'größer' },
    { sign: '=', label: 'gleich' },
    { sign: '<', label: 'kleiner' },
] as const;

const ComparisonGameView = () => {
    const navigate = useNavigate();
    const [problem, setProblem] = useState<ComparisonProblem | null>(null);
    const [answer, setAnswer] = useState<'<' | '>' | '=' | null>(null);
    const [result, setResult] = useState<'correct' | 'incorrect' | null>(null);
    const [rounds, setRounds] = useState(1);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    
    // Level State
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.comparisonLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const generateRound = useCallback((currentLevel: number = level) => {
        // Difficulty mapping
        const maxNum = currentLevel === 1 ? 20 : currentLevel === 2 ? 100 : 1000;
        const forceExpression = currentLevel >= 2;
        const expressionChance = currentLevel === 2 ? 0.4 : 0.8;
        
        let lValue, rValue, lExpr, rExpr;
        
        if (forceExpression && Math.random() < expressionChance) {
            // Expression comparison
            const op = Math.random() > 0.5 ? '+' : '-';
            const a = Math.floor(Math.random() * (maxNum / 2)) + 1;
            const b = Math.floor(Math.random() * (maxNum / 2)) + 1;
            lValue = op === '+' ? a + b : Math.abs(a - b);
            lExpr = `${a} ${op} ${b}`;
            
            rValue = Math.floor(Math.random() * maxNum) + 1;
            rExpr = rValue;
        } else {
            // Simple number comparison
            lValue = Math.floor(Math.random() * maxNum) + 1;
            rValue = Math.floor(Math.random() * maxNum) + 1;
            lExpr = lValue;
            rExpr = rValue;
        }

        setProblem({ 
            left: lValue, 
            right: rValue, 
            leftLabel: lExpr, 
            rightLabel: rExpr 
        });
        setAnswer(null);
        setResult(null);
        setShowLevelPicks(false);
    }, [level]);

    const handleSelectLevel = useCallback((l: number) => {
        setLevel(l);
        setRounds(1);
        setShowReward(false);
        
        // Save level to progress
        const newProgress = setGameLevel('comparison', l);
        setPlayerProgress(newProgress);
        
        generateRound(l);
        setShowLevelPicks(false);
    }, [generateRound]);

    useEffect(() => {
        const timer = setTimeout(() => {
            generateRound(level);
        }, 0);
        return () => clearTimeout(timer);
    }, [generateRound, level]);

    const handleCompare = (choice: '<' | '>' | '=') => {
        if (!problem || answer || showReward) return;

        setAnswer(choice);
        const isCorrect = 
            (choice === '<' && problem.left < problem.right) ||
            (choice === '>' && problem.left > problem.right) ||
            (choice === '=' && problem.left === problem.right);

        if (isCorrect) {
            soundManager.playCorrect();
            setResult('correct');
            if (rounds < 10) {
                setTimeout(() => {
                    setRounds(prev => prev + 1);
                    generateRound();
                }, 1000);
            } else {
                const res = trackGeneralGame('comparison', 25, true);
                setReward({
                    sticker: res.unlockedSticker,
                    achievement: res.unlockedAchievement,
                    leveledUp: res.leveledUp,
                    xp: 25
                });
                setShowReward(true);
                setPlayerProgress(res.progress);
            }
        } else {
            soundManager.playIncorrect();
            setResult('incorrect');
            setTimeout(() => {
                setAnswer(null);
                setResult(null);
            }, 1000);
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
                        onClose={() => problem ? setShowLevelPicks(false) : navigate('/')}
                        title="Größer oder Kleiner?"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && problem && (
                <div className="play-stage">
                    <h2 className="play-q">Welches Zeichen passt?<Hint of="Welches Zeichen passt?" /></h2>

                    <div className="sheet compare">
                        <span>{problem.leftLabel}</span>
                        <span className={`answer-slot ${result === 'correct' ? 'is-right' : result === 'incorrect' ? 'is-wrong' : ''}`}>
                            {answer ?? '?'}
                        </span>
                        <span>{problem.rightLabel}</span>
                    </div>

                    <p className="compare-tip"><span aria-hidden>🐊</span> Das Krokodil frisst immer die größere Zahl.</p>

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
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default ComparisonGameView;
