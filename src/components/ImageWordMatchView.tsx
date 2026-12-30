import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PICTURES } from '../data/wordLevels';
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

interface Card {
    id: string; // "img-id" or "word-id"
    matchId: string;
    content: string;
    type: 'img' | 'word';
}

const newCards = (level: number, memory: Memory): Card[] => {
    const pairs = level === 1 ? 4 : level === 2 ? 6 : 9;
    return shuffle(roundFrom(PICTURES[level - 1] ?? PICTURES[0], item => item.word, pairs, memory).flatMap(({ word, emoji }, i): Card[] => [
        { id: `i-${i}`, matchId: word, content: emoji, type: 'img' },
        { id: `w-${i}`, matchId: word, content: word, type: 'word' },
    ]));
};

const ImageWordMatchView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().imageMatchLevel);
    const [memory] = useState(() => memoryOf('imageMatch'));
    const [cards, setCards] = useState(() => newCards(level, memory));
    const [selected, setSelected] = useState<number[]>([]);
    const [matched, setMatched] = useState<string[]>([]);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [showLevelPicks, setShowLevelPicks] = useState(false);

    const restart = (l: number) => {
        stop();
        setLevel(l);
        setCards(newCards(l, memory));
        setSelected([]);
        setMatched([]);
    };

    const handleSelectLevel = (l: number) => {
        setGameLevel('imageMatch', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const handleCardClick = (idx: number) => {
        if (selected.length === 2 || matched.includes(cards[idx].matchId) || selected.includes(idx) || showReward) return;

        const newSelected = [...selected, idx];
        setSelected(newSelected);
        soundManager.playClick();
        if (newSelected.length < 2) return;

        const [first, second] = newSelected.map(i => cards[i]);
        if (first.matchId !== second.matchId) {
            soundManager.playIncorrect();
            later(() => setSelected([]), 800);
            return;
        }
        soundManager.playCorrect();
        memory.add(first.matchId);
        setMatched([...matched, first.matchId]);
        setSelected([]);
        if (matched.length + 1 === cards.length / 2) {
            setReward(rewardOf(trackGeneralGame('imageMatch', 25)));
            later(() => setShowReward(true), 800);
        }
    };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Bild & Wort" step={matched.length} total={cards.length / 2} level={level} onLevel={() => setShowLevelPicks(true)} />

            <AnimatePresence>
                {showLevelPicks && (
                    <LevelSelectionOverlay 
                        gameId="imageMatch"
                        currentLevel={level}
                        onSelectLevel={handleSelectLevel}
                        onClose={() => setShowLevelPicks(false)}
                        title="Bild + Wort"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Finde die passenden Paare!" />
                    
                    <div className="match-grid">
                        {cards.map((card, idx) => (
                            <motion.button
                                type="button"
                                key={card.id}
                                className={`match-card ${selected.includes(idx) ? 'selected' : ''} ${matched.includes(card.matchId) ? 'matched' : ''}`}
                                onClick={() => handleCardClick(idx)}
                            >
                                <span className={`card-content ${card.type === 'img' ? 'emoji' : 'word'}`}>{card.type === 'img' ? <Emoji of={card.content} /> : card.content}</span>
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

export default ImageWordMatchView;
