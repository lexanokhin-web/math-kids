import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SYLLABLES } from '../data/wordLevels';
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

/** Two syllables, then two or three, then three and more. Some words are in the list twice. */
const newRound = (level: number, memory: Memory) => {
    const [min, max] = level === 1 ? [2, 2] : level === 2 ? [2, 3] : [3, 9];
    const fitting = SYLLABLES.filter(({ syllables }) => syllables.length >= min && syllables.length <= max);
    return roundFrom(fitting, item => item.word, 10, memory).map(item => ({ ...item, parts: mixed(item.syllables) }));
};

const SyllableTrainView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().syllableLevel);
    const [memory] = useState(() => memoryOf('syllable'));
    const [items, setItems] = useState(() => newRound(level, memory));
    const [rounds, setRounds] = useState(1);
    /** Places of the tapped syllables, in the order of the word */
    const [picked, setPicked] = useState<number[]>([]);
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const currentWord = items[rounds - 1];
    const options = currentWord.parts;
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
        setGameLevel('syllable', l);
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
        setReward(rewardOf(trackGeneralGame('syllable', 25)));
        setShowReward(true);
    };

    const handleSyllableClick = (syl: string, idx: number) => {
        if (showReward || picked.includes(idx)) return;

        if (syl === currentWord.syllables[picked.length]) {
            soundManager.playCorrect();
            setPicked([...picked, idx]);
            if (picked.length + 1 === currentWord.syllables.length) later(startNextRound, 1500);
        } else {
            soundManager.playIncorrect();
            setWrongPick(idx);
            later(() => setWrongPick(null), 600);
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
                        onClose={() => setShowLevelPicks(false)}
                        title="Silben-Zug"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Hänge die Silben an den Zug!" />
                    <motion.div 
                        className="sheet picture"
                        animate={assembled.length === currentWord.syllables.length ? { scale: [1, 1.06, 1] } : {}}
                    >
                        <span className="big-emoji"><Emoji of={currentWord.emoji} /></span>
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
                                    key={i}
                                    className={`key choice ${picked.includes(i) ? 'is-used' : wrongPick === i ? 'is-wrong' : ''}`}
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
                    restart(level);
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default SyllableTrainView;
