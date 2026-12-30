import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ANTONYMS, SYNONYMS } from '../data/wordLevels';
import { soundManager } from '../utils/soundManager';
import { rewardOf, trackMatchingGame } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { shuffle, type Memory } from '../quiz/core';
import { memoryOf } from '../quiz/memory';
import RewardCelebration, { type Reward } from './RewardCelebration';
import GameArt from './ui/GameArt';
import GameHeader from './ui/GameHeader';
import VoiceMenu from './ui/VoiceMenu';
import { LEVEL_FORMS } from '../speech/phrases';
import { LEVELS } from '../utils/levels';
import type { WordPair } from '../utils/antonymsData';
import Ask from './ui/Ask';

/* ─── Constants ────────────────────────────────────────── */

const PAIRS_PER_ROUND = 5;

type GamePhase = 'level-select' | 'playing';

/** Pairs without a common word: with neu/alt and jung/alt on the table, two answers would be right and one of them would count as wrong */
const keyOf = (pair: WordPair) => `${pair.word1}/${pair.word2}`;
const pickPairs = (pairs: WordPair[], memory: Memory) => {
    const used = new Set<string>(), age = (pair: WordPair) => memory.when(keyOf(pair)) ?? -1;
    return shuffle(pairs).sort((a, b) => age(a) - age(b)).filter(({ word1, word2 }) => {
        if (used.size === PAIRS_PER_ROUND * 2 || used.has(word1) || used.has(word2)) return false;
        used.add(word1).add(word2);
        return true;
    });
};

/* ─── Component ────────────────────────────────────────── */

const MatchingGameView = () => {
    const { type } = useParams<{ type: string }>();
    const { later, stop } = useLater();

    const isSynonyms = type === 'synonyms';
    const [memory] = useState(() => memoryOf('matching'));
    const allData: WordPair[] = isSynonyms ? SYNONYMS : ANTONYMS;

    const title = isSynonyms ? 'Synonyme' : 'Gegenteile';
    const subtitle = isSynonyms
        ? 'Welche Wörter bedeuten das Gleiche?'
        : 'Finde zu jedem Wort das Gegenteil.';

    /* ── State ──────────────────────────────────────── */
    const [phase, setPhase] = useState<GamePhase>('level-select');
    const [level, setLevel] = useState<1 | 2 | 3>(1);

    // left = word1 column, right = word2 column (shuffled independently)
    const [leftWords, setLeftWords] = useState<{ word: string; pairId: number; key: string }[]>([]);
    const [rightWords, setRightWords] = useState<{ word: string; pairId: number }[]>([]);

    const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
    const [selectedRight, setSelectedRight] = useState<number | null>(null);
    const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
    const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);

    const startRound = (l: number) => {
        stop();
        const pairs = pickPairs(allData.filter(p => p.level === l), memory);
        setLeftWords(shuffle(pairs.map((p, i) => ({ word: p.word1, pairId: i, key: keyOf(p) }))));
        setRightWords(shuffle(pairs.map((p, i) => ({ word: p.word2, pairId: i }))));
        setMatchedPairs([]);
        setSelectedLeft(null);
        setSelectedRight(null);
        setWrongPair(null);
        setIsProcessing(false);
        setShowReward(false);
    };

    /* ── Select level ──────────────────────────────── */
    const handleLevelSelect = (l: 1 | 2 | 3) => {
        setLevel(l);
        startRound(l);
        setPhase('playing');
    };

    /* ── Click handlers ────────────────────────────── */
    const tryMatch = (leftIdx: number, rightIdx: number) => {
        if (isProcessing) return;
        setIsProcessing(true);

        const leftItem = leftWords[leftIdx];
        const rightItem = rightWords[rightIdx];

        if (leftItem.pairId === rightItem.pairId) {
            // Correct match!
            soundManager.playCorrect();
            memory.add(leftItem.key);
            setMatchedPairs(prev => [...prev, leftItem.pairId]);
            setSelectedLeft(null);
            setSelectedRight(null);
            setIsProcessing(false);

            if (matchedPairs.length + 1 === PAIRS_PER_ROUND) {
                setReward(rewardOf(trackMatchingGame(isSynonyms ? 'synonyms' : 'antonyms')));
                later(() => setShowReward(true), 600);
            }
        } else {
            // Wrong match
            soundManager.playIncorrect();
            setWrongPair({ left: leftIdx, right: rightIdx });
            later(() => {
                setSelectedLeft(null);
                setSelectedRight(null);
                setWrongPair(null);
                setIsProcessing(false);
            }, 700);
        }
    };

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
                <VoiceMenu ask="Sag „Einfach“, „Mittel“ oder „Schwer“." choices={LEVELS.map((l, i) => ({ name: l.name, say: LEVEL_FORMS[i], go: () => handleLevelSelect(l.id as 1 | 2 | 3) }))} />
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
                <Ask text={subtitle} />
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
                onClose={() => startRound(level)}
                reward={reward}
            />
        </div>
    );
};

export default MatchingGameView;
