import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { GapItem } from '../utils/bigDataStore';
import { GAPS } from '../data/wordLevels';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { roundFrom, shuffle, type Memory } from '../quiz/core';
import { memoryOf } from '../quiz/memory';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
import Emoji from './ui/Emoji';

const keyOf = (item: GapItem) => item.sentence.join(' ');
const newRound = (level: number, memory: Memory): GapItem[] => {
    return roundFrom(GAPS[level - 1] ?? GAPS[0], keyOf, 10, memory).map(item => ({ ...item, options: shuffle(item.options) }));
};

const GapGameView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().gapLevel);
    const [memory] = useState(() => memoryOf('gap'));
    const [items, setItems] = useState(() => newRound(level, memory));
    const [rounds, setRounds] = useState(1);
    const [answer, setAnswer] = useState<string | null>(null);
    const [wrongPick, setWrongPick] = useState<number | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const currentItem = items[rounds - 1];

    const restart = (l: number) => {
        stop();
        setLevel(l);
        setItems(newRound(l, memory));
        setRounds(1);
        setAnswer(null);
        setWrongPick(null);
    };

    const handleSelectLevel = (l: number) => {
        setGameLevel('gap', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const startNextRound = () => {
        memory.add(keyOf(currentItem));
        if (rounds < items.length) {
            setRounds(rounds + 1);
            setAnswer(null);
            return;
        }
        setReward(rewardOf(trackGeneralGame('gap', 25)));
        setShowReward(true);
    };

    const handleSelect = (opt: string, idx: number) => {
        if (answer || showReward) return;

        if (opt === currentItem.answer) {
            soundManager.playCorrect();
            setAnswer(opt);
            later(startNextRound, 1500);
        } else {
            soundManager.playIncorrect();
            setWrongPick(idx);
            later(() => setWrongPick(null), 600);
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
                        onClose={() => setShowLevelPicks(false)}
                        title="Lücken-Füller"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Fülle die Lücke!" />
                    
                    <div className="sheet sentence">
                        <span className="gap-emoji"><Emoji of={currentItem.emoji} /></span>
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
                                key={i}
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
                    restart(level);
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default GapGameView;
