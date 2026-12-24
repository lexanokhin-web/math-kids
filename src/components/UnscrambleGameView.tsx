import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { expandedUnscrambleData, type UnscrambleItem } from '../utils/bigDataStore';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import { Hint } from '../i18n/Translation';

const UnscrambleGameView = () => {
    const navigate = useNavigate();
    const [currentWord, setCurrentWord] = useState<UnscrambleItem | null>(null);
    const [activeItems, setActiveItems] = useState<UnscrambleItem[]>([]);
    const [assembled, setAssembled] = useState<string[]>([]);
    const [options, setOptions] = useState<string[]>([]);
    const [rounds, setRounds] = useState(1);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    // Level State
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.unscrambleLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const generateRound = useCallback((index: number, currentActive: UnscrambleItem[] = activeItems) => {
        if (index >= currentActive.length) return;
        const next = currentActive[index];
        setCurrentWord(next);
        setOptions([...next.word.split('')].sort(() => 0.5 - Math.random()));
        setAssembled([]);
        setShowLevelPicks(false);
    }, [activeItems]);

    const startNextRound = useCallback(() => {
        if (rounds >= 10) {
            const res = trackGeneralGame('unscramble', 30, true);
            setReward({ sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp, xp: 30 });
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
        setShowReward(false);
        setRounds(1);
        
        // Save level to progress
        const newProgress = setGameLevel('unscramble', l);
        setPlayerProgress(newProgress);
        
        const minLen = l === 1 ? 2 : l === 2 ? 5 : 8;
        const maxLen = l === 1 ? 4 : l === 2 ? 7 : 15;
        
        const filtered = expandedUnscrambleData.filter(w => 
            w.word.length >= minLen && w.word.length <= maxLen
        );
        const shuffled = [...filtered].sort(() => 0.5 - Math.random());
        const session = shuffled.slice(0, 10);
        setActiveItems(session);

        generateRound(0, session);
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

    const handlePick = (letter: string, idx: number) => {
        if (!currentWord || showReward) return;
        
        const nextTarget = currentWord.word[assembled.length];
        if (letter === nextTarget) {
            soundManager.playCorrect();
            const newAssembled = [...assembled, letter];
            setAssembled(newAssembled);
            setOptions(prev => prev.filter((_, i) => i !== idx));
            
            if (newAssembled.length === currentWord.word.length) {
                setTimeout(() => startNextRound(), 1500);
            }
        } else {
            soundManager.playIncorrect();
            setWrongPick(idx);
            setTimeout(() => setWrongPick(null), 600);
        }
    };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Wort-Salat" step={rounds} total={10} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="unscramble"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => currentWord ? setShowLevelPicks(false) : navigate('/')}
                        title="Wort-Salat"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && currentWord && (
                <div className="play-stage">
                    <h2 className="play-q">Welches Wort ist das?<Hint of="Welches Wort ist das?" /></h2>
                    
                    <div className="sheet picture">
                        <span className="big-emoji">{currentWord.emoji}</span>
                    </div>

                    <div className="assembled-slots">
                        {currentWord.word.split('').map((_: string, i: number) => (
                            <div key={`slot-${i}`} className={`slot ${assembled[i] ? 'filled' : ''}`}>
                                {assembled[i] || ''}
                            </div>
                        ))}
                    </div>

                    <div className="choices choices-flow">
                        {options.map((l, i) => (
                            <motion.button
                                key={`${l}-${i}`}
                                className={`key choice ${wrongPick === i ? 'is-wrong' : ''}`}
                                onClick={() => handlePick(l, i)}
                            >
                                {l}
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

export default UnscrambleGameView;
