import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { expandedSyllableData, type SyllableItem } from '../utils/bigDataStore';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import { Hint } from '../i18n/Translation';

const SyllableTrainView = () => {
    const navigate = useNavigate();
    const [currentWord, setCurrentWord] = useState<SyllableItem | null>(null);
    const [activeItems, setActiveItems] = useState<SyllableItem[]>([]);
    const [rounds, setRounds] = useState(1);
    const [assembled, setAssembled] = useState<string[]>([]);
    const [options, setOptions] = useState<string[]>([]);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    // Level State
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.syllableLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const generateRound = useCallback((index: number, currentActive: SyllableItem[] = activeItems) => {
        if (index >= currentActive.length) return;
        const next = currentActive[index];
        setCurrentWord(next);
        setAssembled([]);
        setOptions([...next.syllables].sort(() => 0.5 - Math.random()));
        setShowLevelPicks(false);
    }, [activeItems]);

    const startNextRound = useCallback(() => {
        if (rounds >= 10) {
            const result = trackGeneralGame('syllable', 25, true);
            setReward({
                sticker: result.unlockedSticker,
                achievement: result.unlockedAchievement,
                leveledUp: result.leveledUp,
                xp: 25
            });
            setShowReward(true);
            setPlayerProgress(result.progress);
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
        const newProgress = setGameLevel('syllable', l);
        setPlayerProgress(newProgress);
        
        // Strict syllable count range per level
        const minS = l === 1 ? 1 : l === 2 ? 2 : 3;
        const maxS = l === 1 ? 2 : l === 2 ? 3 : 5;

        const filtered = expandedSyllableData.filter(w => 
            w.syllables.length >= minS && w.syllables.length <= maxS
        );

        const shuffled = [...filtered].sort(() => 0.5 - Math.random());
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

    const handleSyllableClick = (syl: string, idx: number) => {
        if (!currentWord || showReward) return;
        
        const nextTarget = currentWord.syllables[assembled.length];
        
        if (syl === nextTarget) {
            soundManager.playCorrect();
            const newAssembled = [...assembled, syl];
            setAssembled(newAssembled);
            setOptions(prev => prev.filter((_, i) => i !== idx));

            if (newAssembled.length === currentWord.syllables.length) {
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
            <GameHeader title="Silben-Zug" step={rounds} total={10} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="syllable"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => currentWord ? setShowLevelPicks(false) : navigate('/')}
                        title="Silben-Zug"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && currentWord && (
                <div className="play-stage">
                    <h2 className="play-q">Hänge die Silben an den Zug!<Hint of="Hänge die Silben an den Zug!" /></h2>
                    <motion.div 
                        className="sheet picture"
                        animate={assembled.length === currentWord.syllables.length ? { scale: [1, 1.06, 1] } : {}}
                    >
                        <span className="big-emoji">{currentWord.emoji}</span>
                        <span className="word-hint">{assembled.length === currentWord.syllables.length ? currentWord.word : 'Welches Wort ist das?'}</span>
                    </motion.div>

                    <div className="train-track">
                        <div className="locomotive">🚂</div>
                        <div className="wagons-container">
                            <AnimatePresence>
                                {assembled.map((s, i) => (
                                    <motion.div
                                        key={`wagon-${i}-${s}`}
                                        className="wagon"
                                        initial={{ x: 100, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                                    >
                                        <span className="syl-text">{s}</span>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {Array.from({ length: currentWord.syllables.length - assembled.length }).map((_, i) => (
                                <div key={`empty-${i}`} className="wagon empty">?</div>
                            ))}
                        </div>
                    </div>

                    {assembled.length < currentWord.syllables.length && (
                        <div className="choices choices-flow">
                            {options.map((s, i) => (
                                <motion.button
                                    key={`opt-${i}-${s}`}
                                    className={`key choice ${wrongPick === i ? 'is-wrong' : ''}`}
                                    onClick={() => handleSyllableClick(s, i)}
                                >
                                    {s}
                                </motion.button>
                            ))}
                        </div>
                    )}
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

export default SyllableTrainView;
