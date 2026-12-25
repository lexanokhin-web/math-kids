import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { expandedRhymeData, type RhymeItem } from '../utils/bigDataStore';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { sample, withWrong } from '../quiz/core';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
import Emoji from './ui/Emoji';

const newRound = (level: number) => {
    const [from, to] = level === 1 ? [0, 25] : level === 2 ? [15, 42] : [25, expandedRhymeData.length];
    return sample(expandedRhymeData.slice(from, to), 10).map((item: RhymeItem) => ({ ...item, options: withWrong(item.rhyme, item.distractors) }));
};

const RhymeGameView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().rhymeLevel);
    const [items, setItems] = useState(() => newRound(level));
    const [rounds, setRounds] = useState(1);
    const [selected, setSelected] = useState<string | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const currentPair = items[rounds - 1];
    const { options } = currentPair;
    const isCorrect = selected === currentPair.rhyme;

    const restart = (l: number) => {
        stop();
        setLevel(l);
        setItems(newRound(l));
        setRounds(1);
        setSelected(null);
    };

    const handleSelectLevel = (l: number) => {
        setGameLevel('rhyme', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const startNextRound = () => {
        if (rounds < items.length) {
            setRounds(rounds + 1);
            setSelected(null);
            return;
        }
        setReward(rewardOf(trackGeneralGame('rhyme', 25)));
        setShowReward(true);
    };

    const handleSelect = (opt: string) => {
        if (selected || showReward) return;
        setSelected(opt);

        if (opt === currentPair.rhyme) {
            soundManager.playCorrect();
            later(startNextRound, 1500);
        } else {
            soundManager.playIncorrect();
            later(() => setSelected(null), 1000);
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
                        onClose={() => setShowLevelPicks(false)}
                        title="Reim-Detektiv"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Was reimt sich?" />
                    
                    <motion.div 
                        className="sheet picture"
                        key={currentPair.word}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                    >
                        <span className="big-emoji"><Emoji of={currentPair.emoji} /></span>
                        <span className="word-hint">{currentPair.word}</span>
                    </motion.div>

                    <div className="choices choices-words">
                        {options.map((opt, i) => (
                            <motion.button
                                key={i}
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
                    restart(level);
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default RhymeGameView;
