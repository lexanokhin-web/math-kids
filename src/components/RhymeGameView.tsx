import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { expandedRhymeData, type RhymeItem } from '../utils/bigDataStore';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import { Hint } from '../i18n/Translation';

const RhymeGameView = () => {
    const navigate = useNavigate();
    const [currentPair, setCurrentPair] = useState<RhymeItem | null>(null);
    const [options, setOptions] = useState<string[]>([]);
    const [rounds, setRounds] = useState(1);
    const [selected, setSelected] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [activeItems, setActiveItems] = useState<RhymeItem[]>([]);
    
    // Level State
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.rhymeLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const generateRound = useCallback((index: number, currentActive: RhymeItem[] = activeItems) => {
        if (index >= currentActive.length) return;
        const next = currentActive[index];
        setCurrentPair(next);
        
        const rhyme = next.rhyme;
        const dist = [...next.distractors].sort(() => 0.5 - Math.random()).slice(0, 3);
        setOptions([rhyme, ...dist].sort(() => 0.5 - Math.random()));
        
        setSelected(null);
        setIsCorrect(null);
        setShowLevelPicks(false);
    }, [activeItems]);

    const startNextRound = useCallback(() => {
        if (rounds >= 10) {
            const res = trackGeneralGame('rhyme', 25, true);
            setReward({ sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp, xp: 25 });
            setShowReward(true);
            setPlayerProgress(res.progress);
            return;
        }
        const nextIndex = rounds; // index in activeItems
        setRounds(prev => prev + 1);
        generateRound(nextIndex);
    }, [rounds, generateRound]);

    const handleSelectLevel = useCallback((l: number) => {
        setLevel(l);
        setRounds(1);
        setShowReward(false);
        
        // Save level to progress
        const newProgress = setGameLevel('rhyme', l);
        setPlayerProgress(newProgress);
        
        // Map 3 levels to source pool depth
        const [from, to] = l === 1 ? [0, 25] : l === 2 ? [15, 42] : [25, expandedRhymeData.length];
        const pool = expandedRhymeData.slice(from, to);
        
        // For Medium/Hard, we might want to skip the very introductory items too?
        // But user said "nothing delete".
        
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        const session = shuffled.slice(0, 10);
        setActiveItems(session);
        
        generateRound(0, session);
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

    const handleSelect = (opt: string) => {
        if (selected || !currentPair || showReward) return;

        const correct = currentPair.rhyme === opt;
        setSelected(opt);
        setIsCorrect(correct);

        if (correct) {
            soundManager.playCorrect();
            setTimeout(() => startNextRound(), 1500);
        } else {
            soundManager.playIncorrect();
            setTimeout(() => {
                setSelected(null);
                setIsCorrect(null);
            }, 1000);
        }
    };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Reim-Detektiv" step={rounds} total={10} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="rhyme"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => currentPair ? setShowLevelPicks(false) : navigate('/')}
                        title="Reim-Detektiv"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && currentPair && (
                <div className="play-stage">
                    <h2 className="play-q">Was reimt sich?<Hint of="Was reimt sich?" /></h2>
                    
                    <motion.div 
                        className="sheet picture"
                        key={currentPair.word}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                    >
                        <span className="big-emoji">{currentPair.emoji}</span>
                        <span className="word-hint">{currentPair.word}</span>
                    </motion.div>

                    <div className="choices choices-words">
                        {options.map((opt, i) => (
                            <motion.button
                                key={`${opt}-${i}`}
                                className={`key choice ${selected === opt ? (isCorrect ? 'is-right' : 'is-wrong') : ''}`}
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
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default RhymeGameView;
