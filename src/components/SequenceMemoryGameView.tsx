import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { trackGeneralGame } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import GameHeader from './ui/GameHeader';
import { Hint } from '../i18n/Translation';

const EMOJIS = ['🍎', '🍌', '🍓', '🍇', '🍉', '🥝', '🫐', '🍒', '🍑', '🍋', '🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🦄', '🦋', '🐝', '🐞', '🦖', '🐙', '🐬', '🐳', '🚗', '🚀', '✈️', '🚂', '🚁', '🚤', '🚲', '🚜', '⚽', '🏀', '🎾', '🎸', '🎹', '🎨', '🧩', '🧸', '🍦', '🍩', '🍪', '🍭'];

type GameType = 'numbers' | 'images' | 'mixed';
type GameState = 'setup' | 'showing' | 'playing' | 'finished';

const GAME_TYPES: { type: GameType; label: string }[] = [
    { type: 'numbers', label: 'Zahlen' },
    { type: 'images', label: 'Bilder' },
    { type: 'mixed', label: 'Beides' },
];

interface SequenceItem {
    id: number;
    type: 'number' | 'image';
    value: number | string;
    order: number;
}

const SequenceMemoryGameView = () => {
    const [gameState, setGameState] = useState<GameState>('setup');
    const [itemCount, setItemCount] = useState(3);
    const [gameType, setGameType] = useState<GameType>('numbers');
    
    const [sequence, setSequence] = useState<SequenceItem[]>([]);
    const [shuffledOptions, setShuffledOptions] = useState<SequenceItem[]>([]);
    const [userPicks, setUserPicks] = useState<SequenceItem[]>([]);
    const [timeLeft, setTimeLeft] = useState(5);
    
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [rounds, setRounds] = useState(0);
    const [wrongPick, setWrongPick] = useState<number | null>(null);

    const generateSequence = useCallback(() => {
        const newSeq: SequenceItem[] = [];
        const usedValues = new Set();
        
        for (let i = 0; i < itemCount; i++) {
            let type: 'number' | 'image' = 'number';
            if (gameType === 'images') type = 'image';
            else if (gameType === 'mixed') type = Math.random() > 0.5 ? 'number' : 'image';
            
            let value: string | number;
            if (type === 'number') {
                do {
                    value = Math.floor(Math.random() * 20) + 1;
                } while (usedValues.has(value));
            } else {
                do {
                    value = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
                } while (usedValues.has(value));
            }
            
            usedValues.add(value);
            newSeq.push({ id: i, type, value, order: i });
        }
        
        setSequence(newSeq);
        setShuffledOptions([...newSeq].sort(() => Math.random() - 0.5));
        setUserPicks([]);
        setTimeLeft(5);
        setGameState('showing');
    }, [itemCount, gameType]);

    useEffect(() => {
        let timer: ReturnType<typeof setInterval> | undefined;
        if (gameState === 'showing' && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        setGameState('playing');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (timer) clearInterval(timer);
        };
    }, [gameState, timeLeft]);

    const handleItemClick = (item: SequenceItem) => {
        if (gameState !== 'playing' || userPicks.some(p => p.id === item.id)) return;
        
        const nextOrder = userPicks.length;
        if (item.order === nextOrder) {
            soundManager.playCorrect();
            const newUserPicks = [...userPicks, item];
            setUserPicks(newUserPicks);
            
            if (newUserPicks.length === sequence.length) {
                setRounds(prev => prev + 1);
                if (rounds >= 4) { // Finish after 5 rounds
                    const res = trackGeneralGame('sequenceMemory', 30, true);
                    setReward({
                        sticker: res.unlockedSticker,
                        achievement: res.unlockedAchievement,
                        leveledUp: res.leveledUp,
                        xp: 30
                    });
                    setShowReward(true);
                    setGameState('finished');
                } else {
                    setTimeout(() => generateSequence(), 1000);
                }
            }
        } else {
            soundManager.playIncorrect();
            setWrongPick(item.id);
            setTimeout(() => setWrongPick(null), 600);
        }
    };

    return (
        <div className="play" data-subject="math">
            <GameHeader title="Merk-Meister" step={Math.min(5, rounds + 1)} total={5} />

                {gameState === 'setup' && (
                    <motion.div 
                        key="setup"
                        className="sheet setup-screen"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h2 className="play-q">Merk dir die Reihenfolge!<Hint of="Merk dir die Reihenfolge!" /></h2>

                        <div className="setup-field">
                            <span id="memory-count">Wie viele Karten?</span>
                            <div className="stepper" role="group" aria-labelledby="memory-count">
                                <button type="button" className="icon-btn" onClick={() => setItemCount(n => n - 1)} disabled={itemCount <= 3} aria-label="Weniger"><Minus aria-hidden /></button>
                                <strong aria-live="polite">{itemCount}</strong>
                                <button type="button" className="icon-btn" onClick={() => setItemCount(n => n + 1)} disabled={itemCount >= 10} aria-label="Mehr"><Plus aria-hidden /></button>
                            </div>
                        </div>

                        <div className="segmented segmented-wide" role="group" aria-label="Art der Karten">
                            {GAME_TYPES.map(({ type, label }) => (
                                <button key={type} type="button" aria-pressed={gameType === type} onClick={() => setGameType(type)}>{label}</button>
                            ))}
                        </div>

                        <button type="button" className="btn btn-primary btn-wide" onClick={generateSequence}>Los geht’s</button>
                    </motion.div>
                )}

                {gameState === 'showing' && (
                    <motion.div 
                        key="showing"
                        className="play-stage"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <h2 className="play-q">Gut merken! Noch {timeLeft} {timeLeft === 1 ? 'Sekunde' : 'Sekunden'}</h2>
                        <div className="sequence-display">
                            {sequence.map((item, idx) => (
                                <motion.div 
                                    key={item.id}
                                    className="sequence-item"
                                    initial={{ scale: 0, rotate: -10 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <span className="item-value">{item.value}</span>
                                    <div className="item-order">{idx + 1}</div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {gameState === 'playing' && (
                    <motion.div 
                        key="playing"
                        className="play-stage"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <h2 className="play-q">In welcher Reihenfolge waren sie?<Hint of="In welcher Reihenfolge waren sie?" /></h2>
                        
                        <div className="pick-slots">
                            {sequence.map((_, idx) => (
                                <motion.div 
                                    key={idx} 
                                    className="pick-slot"
                                    initial={{ y: -50, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    {userPicks[idx] ? (
                                        <motion.span 
                                            initial={{ scale: 0, rotate: 20 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            className="picked-value"
                                        >
                                            {userPicks[idx].value}
                                        </motion.span>
                                    ) : (
                                        <span className="slot-number">{idx + 1}</span>
                                    )}
                                </motion.div>
                            ))}
                        </div>

                        <motion.div 
                            className="choices choices-flow"
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ type: 'spring', damping: 15 }}
                        >
                            {shuffledOptions.map((item) => (
                                <motion.button
                                    key={item.id}
                                    className={`key choice ${userPicks.some(p => p.id === item.id) ? 'is-used' : wrongPick === item.id ? 'is-wrong' : ''}`}
                                    onClick={() => handleItemClick(item)}
                                    layout
                                >
                                    {item.value}
                                </motion.button>
                            ))}
                        </motion.div>
                    </motion.div>
                )}

            <RewardCelebration 
                show={showReward}
                onClose={() => {
                    setShowReward(false);
                    setGameState('setup');
                    setRounds(0);
                }}
                reward={reward}
            />
        </div>
    );
};

export default SequenceMemoryGameView;
