import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SCRAMBLED } from '../data/wordLevels';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { mixed, roundFrom, type Memory } from '../quiz/core';
import { memoryOf } from '../quiz/memory';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
import Emoji from './ui/Emoji';

const newRound = (level: number, memory: Memory) => {
    const [min, max] = level === 1 ? [2, 4] : level === 2 ? [5, 6] : [7, 99];
    return roundFrom(SCRAMBLED.filter(({ word }) => word.length >= min && word.length <= max), item => item.word, 10, memory).map(item => ({ ...item, letters: mixed(item.word.split('')) }));
};

const UnscrambleGameView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().unscrambleLevel);
    const [memory] = useState(() => memoryOf('unscramble'));
    const [items, setItems] = useState(() => newRound(level, memory));
    const [rounds, setRounds] = useState(1);
    /** Places of the tapped letters, in the order of the word */
    const [picked, setPicked] = useState<number[]>([]);
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const currentWord = items[rounds - 1];
    const options = currentWord.letters;
    const assembled = picked.map(i => options[i]);

    const restart = (l: number) => {
        stop();
        setLevel(l);
        setItems(newRound(l, memory));
        setRounds(1);
        setPicked([]);
        setWrongPick(null);
    };

    const handleSelectLevel = (l: number) => {
        setGameLevel('unscramble', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const startNextRound = () => {
        memory.add(currentWord.word);
        if (rounds < items.length) {
            setRounds(rounds + 1);
            setPicked([]);
            return;
        }
        setReward(rewardOf(trackGeneralGame('unscramble', 30)));
        setShowReward(true);
    };

    const handlePick = (letter: string, idx: number) => {
        if (showReward || picked.includes(idx)) return;

        if (letter === currentWord.word[picked.length]) {
            soundManager.playCorrect();
            setPicked([...picked, idx]);
            if (picked.length + 1 === currentWord.word.length) later(startNextRound, 1500);
        } else {
            soundManager.playIncorrect();
            setWrongPick(idx);
            later(() => setWrongPick(null), 600);
        }
    };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Wort-Salat" step={rounds} total={items.length} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="unscramble"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => setShowLevelPicks(false)}
                        title="Wort-Salat"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Welches Wort ist das?" />
                    
                    <div className="sheet picture">
                        <span className="big-emoji"><Emoji of={currentWord.emoji} /></span>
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
                                key={i}
                                className={`key choice ${picked.includes(i) ? 'is-used' : wrongPick === i ? 'is-wrong' : ''}`}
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
                    restart(level);
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default UnscrambleGameView;
