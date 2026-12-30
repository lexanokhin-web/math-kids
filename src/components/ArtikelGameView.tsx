import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    artikelKlasse2List,
    type ArtikelKlasse2Item,
    type Gender,
    type WortKategorie
} from '../data/grundwortschatzKlasse2';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { roundFrom, type Memory } from '../quiz/core';
import { memoryOf } from '../quiz/memory';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import RewardCelebration, { type Reward } from './RewardCelebration';
import Ask from './ui/Ask';
import Emoji from './ui/Emoji';
import GameHeader from './ui/GameHeader';
import Modal from './ui/Modal';
import { ChevronDown, Flame, Lightbulb, Volume2 } from 'lucide-react';
import LevelSelectionOverlay from './LevelSelectionOverlay';

type GameMode = 'quiz' | 'baskets';

const CATEGORIES: { id: 'all' | WortKategorie; label: string; icon: string }[] = [
    { id: 'all', label: 'Alle Wörter', icon: '⭐' },
    { id: 'schule', label: 'Schule', icon: '🏫' },
    { id: 'tiere', label: 'Tiere', icon: '🐾' },
    { id: 'haus', label: 'Haus & Familie', icon: '🏡' },
    { id: 'essen', label: 'Essen & Trinken', icon: '🍎' },
    { id: 'koerper', label: 'Körper & Kleidung', icon: '👕' },
    { id: 'natur', label: 'Natur & Wetter', icon: '🌳' },
];

const GENDERS: { id: Gender; name: string }[] = [{ id: 'der', name: 'männlich' }, { id: 'die', name: 'weiblich' }, { id: 'das', name: 'sächlich' }];
const NO_WORDS: Record<Gender, ArtikelKlasse2Item[]> = { der: [], die: [], das: [] };

/** First the easy words, then all, at last only the harder ones */
const newRound = (level: number, category: 'all' | WortKategorie, memory: Memory) => roundFrom(artikelKlasse2List.filter(item =>
    (category === 'all' || item.category === category) && (level === 2 || (level === 1 ? item.level === 1 : item.level > 1))), item => item.word, 10, memory);

const ArtikelGameView = () => {
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().artikelLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const [showTopics, setShowTopics] = useState(false);
    const [showTipsModal, setShowTipsModal] = useState(false);

    // Filter & Mode
    const [selectedCategory, setSelectedCategory] = useState<'all' | WortKategorie>('all');
    const [mode, setMode] = useState<GameMode>('quiz');

    // Round items
    const [memory] = useState(() => memoryOf('artikel'));
    const [currentItems, setCurrentItems] = useState(() => newRound(level, 'all', memory));
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isWrong, setIsWrong] = useState(false);
    const [solved, setSolved] = useState(false);

    // Basket mode collected words
    const [basketItems, setBasketItems] = useState(NO_WORDS);

    // Rewards
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [streak, setStreak] = useState(0);

    const restart = (l: number, category: 'all' | WortKategorie) => {
        stop();
        setCurrentItems(newRound(l, category, memory));
        setCurrentIndex(0);
        setIsWrong(false);
        setSolved(false);
        setBasketItems(NO_WORDS);
        setShowReward(false);
        setStreak(0);
    };

    const handleSelectLevel = (l: number) => {
        setLevel(l);
        setGameLevel('artikel', l);
        restart(l, selectedCategory);
        setShowLevelPicks(false);
    };

    const handleCategoryChange = (cat: 'all' | WortKategorie) => {
        setSelectedCategory(cat);
        restart(level, cat);
    };

    const handleSelect = (gender: Gender) => {
        if (solved || showReward) return; // Prevent double taps during transition

        if (gender !== currentItem.gender) {
            soundManager.playIncorrect();
            setIsWrong(true);
            setStreak(0);
            speakGerman(`Nicht ${gender}, versuche es noch einmal!`);
            later(() => setIsWrong(false), 600);
            return;
        }

        soundManager.playCorrect();
        memory.add(currentItem.word);
        setStreak(streak + 1);
        setBasketItems({ ...basketItems, [gender]: [...basketItems[gender], currentItem] });
        setSolved(true);
        speakGerman(`${currentItem.gender} ${currentItem.word}. Mehrzahl: ${currentItem.plural}`);

        later(() => {
            if (currentIndex + 1 < currentItems.length) {
                setCurrentIndex(currentIndex + 1);
                setIsWrong(false);
                setSolved(false);
                return;
            }
            setReward(rewardOf(trackGeneralGame('artikel', 25)));
            setShowReward(true);
        }, 1200);
    };

    const currentItem = currentItems[currentIndex];
    const category = CATEGORIES.find(c => c.id === currentItem.category), topic = CATEGORIES.find(c => c.id === selectedCategory) ?? CATEGORIES[0];
    const chooseTopic = (id: typeof selectedCategory) => { setShowTopics(false); handleCategoryChange(id); };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Der, die, das" step={currentIndex + 1} total={currentItems.length} level={level} onLevel={() => setShowLevelPicks(true)}>
                <div className="segmented" role="group" aria-label="Spielart">
                    <button type="button" aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>Quiz</button>
                    <button type="button" aria-pressed={mode === 'baskets'} onClick={() => setMode('baskets')}>Körbe</button>
                </div>
                <button type="button" className="tool-btn" onClick={() => setShowTopics(true)} aria-haspopup="dialog"><span aria-hidden>{topic.icon}</span> {topic.label} <ChevronDown aria-hidden /></button>
                <button type="button" className="tool-btn" onClick={() => setShowTipsModal(true)}><Lightbulb aria-hidden /> Tipps</button>
                {streak > 1 && <span className="chip chip-streak"><Flame aria-hidden /> {streak} am Stück</span>}
            </GameHeader>

            {!showLevelPicks && (
                <div className="play-stage">
                    <Ask text="Welcher Begleiter passt?" />
                    <motion.div key={currentItem.id + currentIndex} className={`sheet picture ${isWrong ? 'is-shaking' : ''}`} initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <span className="sheet-tag"><span aria-hidden>{category?.icon ?? '📚'}</span> {category?.label ?? 'Grundwortschatz'}</span>
                        <button type="button" className="icon-btn quiz-say" onClick={() => speakGerman(currentItem.word)} aria-label="Wort vorlesen"><Volume2 aria-hidden /></button>
                        <span className="big-emoji" aria-hidden><Emoji of={currentItem.emoji} /></span>
                        <p className="word-hint" aria-live="polite">{solved && <b className={`article is-${currentItem.gender}`}>{currentItem.gender}</b>} {currentItem.word}</p>
                        {/* Keeps its place, so that the card does not jump */}
                        <p className="word-more">{solved && <>Mehrzahl: <b>{currentItem.plural}</b></>}</p>
                    </motion.div>

                    <div className={`choices choices-3 ${mode === 'baskets' ? 'is-baskets' : ''}`}>
                        {GENDERS.map(({ id, name }) => (
                            <button key={id} type="button" className={`key choice article-key is-${id} ${solved && currentItem.gender === id ? 'is-chosen' : ''}`} onClick={() => handleSelect(id)}>
                                {id}<small>{name}</small>
                                {mode === 'baskets' && <span className="basket"><b className="basket-count">{basketItems[id].length}</b>{basketItems[id].slice(-3).map(item => <span key={item.id}><span aria-hidden><Emoji of={item.emoji} /></span> {item.word}</span>)}</span>}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <AnimatePresence>
                {showLevelPicks && <LevelSelectionOverlay gameId="artikel" currentLevel={level} onSelectLevel={handleSelectLevel} onClose={() => setShowLevelPicks(false)} title="Artikel-König (Klasse 2)" />}
                {showTopics && (
                    <Modal label="Themen" onClose={() => setShowTopics(false)}>
                        <h2>Themen</h2>
                        <div className="topics">
                            {CATEGORIES.map(cat => (
                                <button key={cat.id} type="button" className="key topic" aria-pressed={selectedCategory === cat.id} onClick={() => chooseTopic(cat.id)}><span aria-hidden>{cat.icon}</span> {cat.label}</button>
                            ))}
                        </div>
                    </Modal>
                )}
                {showTipsModal && (
                    <Modal label="Tipps zu der, die, das" onClose={() => setShowTipsModal(false)}>
                        <h2>Tipps zu der, die, das</h2>
                        <ul className="rule-list">
                            <li className="is-blue"><strong>DER (männlich)</strong> Männliche Personen & Tiere (der Vater, der Löwe, der Hund), Tage & Monate (der Montag, der Mai).</li>
                            <li className="is-red"><strong>DIE (weiblich)</strong> Weibliche Personen & Tiere (die Mutter, die Katze). Wörter mit den Endungen <b>-ung</b>, <b>-heit</b>, <b>-keit</b> (die Wohnung, die Freiheit).</li>
                            <li className="is-green"><strong>DAS (sächlich)</strong> Sächliche Dinge (das Buch, das Kind). Alle Verkleinerungen mit <b>-chen</b> und <b>-lein</b> (das Brötchen, das Mädchen)!</li>
                            <li className="is-yellow"><strong>DIE GOLDENE MEHRZAHL-REGEL</strong> In der Mehrzahl (Plural) heißt der Begleiter immer <b>DIE</b>! (der Hund → <b>die</b> Hunde, das Buch → <b>die</b> Bücher).</li>
                        </ul>
                        <button type="button" className="btn btn-primary btn-wide" onClick={() => setShowTipsModal(false)}>Alles klar!</button>
                    </Modal>
                )}
            </AnimatePresence>
            <RewardCelebration show={showReward} onClose={() => restart(level, selectedCategory)} reward={reward} />
        </div>
    );
};

export default ArtikelGameView;
