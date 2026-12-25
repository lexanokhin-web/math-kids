import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { expandedWordListData } from '../utils/bigDataStore';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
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

const ImageWordMatchView = () => {
    const navigate = useNavigate();
    const [cards, setCards] = useState<Card[]>([]);
    const [selected, setSelected] = useState<number[]>([]);
    const [matched, setMatched] = useState<string[]>([]);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    
    const [playerProgress, setPlayerProgress] = useState(loadProgress());
    const [level, setLevel] = useState(playerProgress.imageMatchLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    
    const initGame = useCallback((currentLevel: number = level) => {
        // Difficulty mapping
        const numPairs = currentLevel === 1 ? 4 : currentLevel === 2 ? 6 : 9;
        const poolSize = currentLevel === 1 ? 15 : currentLevel === 2 ? 50 : expandedWordListData.length;
        
        const pool = [...expandedWordListData]
            .slice(0, poolSize)
            .sort(() => 0.5 - Math.random())
            .slice(0, numPairs);
        
        const flat: Card[] = [];
        pool.forEach((p, idx) => {
            flat.push({ id: `i-${idx}`, matchId: p.word, content: p.emoji, type: 'img' });
            flat.push({ id: `w-${idx}`, matchId: p.word, content: p.word, type: 'word' });
        });
        
        setCards(flat.sort(() => 0.5 - Math.random()));
        setMatched([]);
        setSelected([]);
        setShowLevelPicks(false);
    }, [level]);

    const hasInitialized = useRef(false);
    useEffect(() => {
        if (!hasInitialized.current) {
            hasInitialized.current = true;
            setTimeout(() => {
                initGame(level);
            }, 0);
        }
    }, [initGame, level]);

    const handleSelectLevel = (l: number) => {
        setLevel(l);
        setShowReward(false);
        
        // Save level to progress
        const newProgress = setGameLevel('imageMatch', l);
        setPlayerProgress(newProgress);
        
        initGame(l);
    };

    const handleCardClick = (idx: number) => {
        if (selected.length === 2 || matched.includes(cards[idx].matchId) || selected.includes(idx) || showReward) return;

        const newSelected = [...selected, idx];
        setSelected(newSelected);
        soundManager.playClick();

        if (newSelected.length === 2) {
            const [f, s] = newSelected;
            if (cards[f].matchId === cards[s].matchId && cards[f].type !== cards[s].type) {
                soundManager.playCorrect();
                const newMatched = [...matched, cards[f].matchId];
                setMatched(newMatched);
                setSelected([]);
                
                if (newMatched.length === (cards.length / 2)) {
                    const res = trackGeneralGame('imageMatch', 25, true);
                    setReward({ sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp, xp: 25 });
                    setTimeout(() => setShowReward(true), 800);
                    setPlayerProgress(res.progress);
                }
            } else {
                soundManager.playIncorrect();
                setTimeout(() => setSelected([]), 800);
            }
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
                        onClose={() => cards.length > 0 ? setShowLevelPicks(false) : navigate('/')}
                        title="Bild + Wort"
                    />
                )}
            </AnimatePresence>

            {!showLevelPicks && cards.length > 0 && (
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
                    setShowLevelPicks(true);
                }}
                reward={reward}
            />
        </div>
    );
};

export default ImageWordMatchView;
