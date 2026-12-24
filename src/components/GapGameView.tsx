import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { expandedGapData, type GapItem } from '../utils/bigDataStore';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import { Hint } from '../i18n/Translation';

const GapGameView = () => {
    const navigate = useNavigate();
    const [currentItem, setCurrentItem] = useState<GapItem | null>(null);
    const [activeItems, setActiveItems] = useState<GapItem[]>([]);
    const [rounds, setRounds] = useState(1);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [answer, setAnswer] = useState<string | null>(null);
    
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    // Level State
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.gapLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const generateRound = useCallback((index: number, currentActive: GapItem[] = activeItems) => {
        if (index >= currentActive.length) return;
        const next = currentActive[index];
        setCurrentItem({ ...next, options: [...next.options].sort(() => 0.5 - Math.random()) });
        setAnswer(null);
        setShowLevelPicks(false);
    }, [activeItems]);

    const startNextRound = useCallback(() => {
        if (rounds >= 10) {
            const res = trackGeneralGame('gap', 25, true);
            setReward({ sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp, xp: 25 });
            setShowReward(true);
            setPlayerProgress(res.progress);
            return;
        }
        const nextIndex = rounds;
        setRounds(prev => prev + 1);
        generateRound(nextIndex);
    }, [rounds, generateRound]);

    const handleSelectLevel = useCallback((l: number) => {
        setLevel(l);
        setRounds(1);
        setShowReward(false);
        
        // Save level to progress
        const newProgress = setGameLevel('gap', l);
        setPlayerProgress(newProgress);
        const [from, to] = l === 1 ? [0, 30] : l === 2 ? [18, 50] : [36, expandedGapData.length];
        const pool = expandedGapData.slice(from, to);
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        const session = shuffled.slice(0, 10);
        setActiveItems(session);
        
        generateRound(0, session);
        setAnswer(null);
        setShowLevelPicks(false);
    }, [generateRound]);

    const hasInitialized = useRef(false);
    useEffect(() => {
        if (!hasInitialized.current) {
            hasInitialized.current = true;
            setTimeout(() => {
                handleSelectLevel(level);
            }, 0);
        }
    }, [handleSelectLevel, level]);

    const handleSelect = (opt: string, idx: number) => {
        if (answer || !currentItem || showReward) return;

        if (opt === currentItem.answer) {
            soundManager.playCorrect();
            setAnswer(opt);
            setTimeout(() => startNextRound(), 1500);
        } else {
            soundManager.playIncorrect();
            setWrongPick(idx);
            setTimeout(() => setWrongPick(null), 600);
        }
    };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Lücken-Füller" step={rounds} total={10} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="gap"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => currentItem ? setShowLevelPicks(false) : navigate('/')}
                        title="Lücken-Füller"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && currentItem && (
                <div className="play-stage">
                    <h2 className="play-q">Fülle die Lücke!<Hint of="Fülle die Lücke!" /></h2>
                    
                    <div className="sheet sentence">
                        <span className="gap-emoji">{currentItem.emoji}</span>
                        <div className="words-wrap">
                            {currentItem.sentence.map((w: string, i: number) => {
                                const isGap = w === currentItem.answer;
                                return (
                                    <span key={i} className={`s-word ${isGap ? 'gap-active' : ''}`}>
                                        {isGap ? (
                                            <span className="filled-text">
                                                {answer || '\u00a0'}
                                            </span>
                                        ) : w}
                                    </span>
                                );
                            })}
                        </div>
                    </div>

                    <div className="choices choices-words">
                        {currentItem.options.map((opt: string, i: number) => (
                            <motion.button
                                key={`${opt}-${i}`}
                                className={`key choice ${answer === opt ? 'is-right' : wrongPick === i ? 'is-wrong' : ''}`}
                                onClick={() => handleSelect(opt, i)}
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
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default GapGameView;
