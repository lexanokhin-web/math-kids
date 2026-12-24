import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { antonymsData } from '../utils/antonymsData';
import { synonymsData } from '../utils/synonymsData';
import { soundManager } from '../utils/soundManager';
import { trackMatchingGame } from '../utils/progressManager';
import RewardCelebration, { type Reward } from './RewardCelebration';
import GameArt from './ui/GameArt';
import GameHeader from './ui/GameHeader';
import { LEVELS } from '../utils/levels';
import type { WordPair } from '../utils/antonymsData';
import { Hint } from '../i18n/Translation';

/* ─── Constants ────────────────────────────────────────── */

const PAIRS_PER_ROUND = 5;

type GamePhase = 'level-select' | 'playing';

/* ─── Component ────────────────────────────────────────── */

const MatchingGameView = () => {
    const { type } = useParams<{ type: string }>();

    const isSynonyms = type === 'synonyms';
    const allData: WordPair[] = isSynonyms ? synonymsData : antonymsData;

    const title = isSynonyms ? 'Synonyme' : 'Gegenteile';
    const subtitle = isSynonyms
        ? 'Welche Wörter bedeuten das Gleiche?'
        : 'Finde zu jedem Wort das Gegenteil.';

    /* ── State ──────────────────────────────────────── */
    const [phase, setPhase] = useState<GamePhase>('level-select');
    const [level, setLevel] = useState<1 | 2 | 3>(1);

    // left = word1 column, right = word2 column (shuffled independently)
    const [leftWords, setLeftWords] = useState<{ word: string; pairId: number }[]>([]);
    const [rightWords, setRightWords] = useState<{ word: string; pairId: number }[]>([]);

    const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
    const [selectedRight, setSelectedRight] = useState<number | null>(null);
    const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
    const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);

    /* ── Filtered data ─────────────────────────────── */
    const levelData = useMemo(() => allData.filter(p => p.level === level), [allData, level]);

    /* ── Init game ─────────────────────────────────── */
    const initGame = useCallback(() => {
        const shuffled = [...levelData].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, PAIRS_PER_ROUND);

        const left = selected.map((p, i) => ({ word: p.word1, pairId: i }));
        const right = selected.map((p, i) => ({ word: p.word2, pairId: i }));

        setLeftWords(left.sort(() => 0.5 - Math.random()));
        setRightWords(right.sort(() => 0.5 - Math.random()));
        setMatchedPairs([]);
        setSelectedLeft(null);
        setSelectedRight(null);
        setWrongPair(null);
        setIsProcessing(false);
        setReward(null);
        setShowReward(false);
    }, [levelData]);

    useEffect(() => {
        if (phase === 'playing') {
            initGame();
        }
    }, [phase, level, initGame]);

    /* ── Select level ──────────────────────────────── */
    const handleLevelSelect = (l: 1 | 2 | 3) => {
        setLevel(l);
        setPhase('playing');
    };

    /* ── Click handlers ────────────────────────────── */
    const tryMatch = useCallback((leftIdx: number, rightIdx: number) => {
        if (isProcessing) return;
        setIsProcessing(true);

        const leftItem = leftWords[leftIdx];
        const rightItem = rightWords[rightIdx];

        if (leftItem.pairId === rightItem.pairId) {
            // Correct match!
            soundManager.playCorrect();
            setMatchedPairs(prev => [...prev, leftItem.pairId]);
            setSelectedLeft(null);
            setSelectedRight(null);
            setIsProcessing(false);

            if (matchedPairs.length + 1 === PAIRS_PER_ROUND) {
                const result = trackMatchingGame(type as 'antonyms' | 'synonyms');
                setReward({
                    sticker: result.unlockedSticker,
                    achievement: result.unlockedAchievement,
                    leveledUp: result.leveledUp,
                });
                setTimeout(() => setShowReward(true), 600);
            }
        } else {
            // Wrong match
            soundManager.playIncorrect();
            setWrongPair({ left: leftIdx, right: rightIdx });
            setTimeout(() => {
                setSelectedLeft(null);
                setSelectedRight(null);
                setWrongPair(null);
                setIsProcessing(false);
            }, 700);
        }
    }, [isProcessing, leftWords, rightWords, matchedPairs, type]);

    const handleLeftClick = (index: number) => {
        if (isProcessing || matchedPairs.includes(leftWords[index].pairId) || showReward) return;
        soundManager.playClick();
        setSelectedLeft(index);

        if (selectedRight !== null) {
            tryMatch(index, selectedRight);
        }
    };

    const handleRightClick = (index: number) => {
        if (isProcessing || matchedPairs.includes(rightWords[index].pairId) || showReward) return;
        soundManager.playClick();
        setSelectedRight(index);

        if (selectedLeft !== null) {
            tryMatch(selectedLeft, index);
        }
    };

    const columns = [
        { side: 'left' as const, label: 'Wort', words: leftWords, selected: selectedLeft, onPick: handleLeftClick },
        { side: 'right' as const, label: isSynonyms ? 'Gleiche Bedeutung' : 'Gegenteil', words: rightWords, selected: selectedRight, onPick: handleRightClick },
    ];

    /* ── Level selection screen ────────────────────── */
    if (phase === 'level-select') {
        return (
            <div className="play" data-subject="deutsch">
                <GameHeader title={title} />
                <div className="page-art"><GameArt id={`/matching/${isSynonyms ? 'synonyms' : 'antonyms'}`} /></div>
                <div className="level-list level-list-page">
                    {LEVELS.map(l => (
                        <button key={l.id} type="button" className="level-row" onClick={() => handleLevelSelect(l.id as 1 | 2 | 3)}>
                            <span className="level-row-icon" aria-hidden>{l.icon}</span>
                            <span className="level-row-text">
                                <strong>{l.name}</strong>
                                <small>{allData.filter(p => p.level === l.id).length} Wortpaare</small>
                            </span>
                            <ArrowRight aria-hidden />
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    /* ── Game screen ───────────────────────────────── */
    return (
        <div className="play" data-subject="deutsch">
            <GameHeader
                title={title}
                step={matchedPairs.length}
                total={PAIRS_PER_ROUND}
                level={level}
                onLevel={() => setPhase('level-select')}
            />

            <div className="play-stage">
                <h2 className="play-q">{subtitle}<Hint of={subtitle} /></h2>
                <div className="pairs">
                    {columns.map(col => (
                        <div key={col.side} className="pairs-col">
                            <h3>{col.label}</h3>
                            {col.words.map((item, index) => {
                                const matched = matchedPairs.includes(item.pairId);
                                const state = wrongPair?.[col.side] === index ? 'is-wrong'
                                    : matched ? 'is-right'
                                    : col.selected === index ? 'is-selected' : '';
                                return (
                                    <button
                                        key={`${item.pairId}-${item.word}`}
                                        type="button"
                                        className={`key pair ${state}`}
                                        onClick={() => col.onPick(index)}
                                        disabled={matched}
                                        aria-pressed={col.selected === index}
                                    >
                                        {item.word}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <RewardCelebration
                show={showReward}
                onClose={initGame}
                reward={reward}
            />
        </div>
    );
};

export default MatchingGameView;
