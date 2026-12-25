import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    artikelKlasse2List, 
    type ArtikelKlasse2Item, 
    type Gender, 
    type WortKategorie 
} from '../data/grundwortschatzKlasse2';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import RewardCelebration, { type Reward } from './RewardCelebration';
import Ask from './ui/Ask';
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

const ArtikelGameView = () => {

    // Player Progress & Level
    const [level, setLevel] = useState<number>(() => loadProgress().artikelLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const [showTopics, setShowTopics] = useState(false);
    const [showTipsModal, setShowTipsModal] = useState(false);

    // Filter & Mode
    const [selectedCategory, setSelectedCategory] = useState<'all' | WortKategorie>('all');
    const [mode, setMode] = useState<GameMode>('quiz');

    // Round items
    const [currentItems, setCurrentItems] = useState<ArtikelKlasse2Item[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isWrong, setIsWrong] = useState(false);
    const [solvedFeedback, setSolvedFeedback] = useState<{
        word: string;
        gender: Gender;
        plural: string;
    } | null>(null);

    // Basket mode collected words
    const [basketItems, setBasketItems] = useState<{
        der: ArtikelKlasse2Item[];
        die: ArtikelKlasse2Item[];
        das: ArtikelKlasse2Item[];
    }>({ der: [], die: [], das: [] });

    // Rewards
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [streak, setStreak] = useState(0);

    // Initialize round
    const initGame = useCallback((lvl: number = level, cat: 'all' | WortKategorie = selectedCategory) => {
        let pool = artikelKlasse2List;

        if (cat !== 'all') {
            pool = pool.filter(item => item.category === cat);
        }

        if (lvl === 1) {
            pool = pool.filter(item => item.level === 1);
        } else if (lvl === 2) {
            pool = pool.filter(item => item.level <= 2);
        }

        // Fallback if pool is small for a specific category
        if (pool.length === 0) {
            pool = artikelKlasse2List;
        }

        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        const session = shuffled.slice(0, 10);

        setCurrentItems(session);
        setCurrentIndex(0);
        setIsWrong(false);
        setSolvedFeedback(null);
        setBasketItems({ der: [], die: [], das: [] });
        setReward(null);
        setShowReward(false);
        setShowLevelPicks(false);
        setStreak(0);
    }, [level, selectedCategory]);

    const hasInitialized = useRef(false);
    useEffect(() => {
        if (!hasInitialized.current) {
            hasInitialized.current = true;
            initGame(level, selectedCategory);
        }
    }, [initGame, level, selectedCategory]);

    const handleSelectLevel = useCallback((l: number) => {
        setLevel(l);
        setShowReward(false);
        setGameLevel('artikel', l);
        initGame(l, selectedCategory);
    }, [initGame, selectedCategory]);

    const handleCategoryChange = (cat: 'all' | WortKategorie) => {
        setSelectedCategory(cat);
        initGame(level, cat);
    };

    // Pronounce the word
    const handleSpeakCurrent = () => { if (currentItems[currentIndex]) speakGerman(currentItems[currentIndex].word); };

    const handleSelect = (gender: Gender) => {
        if (solvedFeedback) return; // Prevent double taps during transition
        const current = currentItems[currentIndex];
        if (!current) return;

        if (gender === current.gender) {
            soundManager.playCorrect();
            setStreak(prev => prev + 1);

            // Add to basket in basket mode
            setBasketItems(prev => ({
                ...prev,
                [gender]: [...prev[gender], current]
            }));

            // Show feedback with plural form
            setSolvedFeedback({
                word: current.word,
                gender: current.gender,
                plural: current.plural
            });

            // Read the correct article + word + plural aloud
            speakGerman(`${current.gender} ${current.word}. Mehrzahl: ${current.plural}`);

            setTimeout(() => {
                if (currentIndex + 1 < currentItems.length) {
                    setCurrentIndex(prev => prev + 1);
                    setIsWrong(false);
                    setSolvedFeedback(null);
                } else {
                    // Win!
                    const result = trackGeneralGame('artikel', 25, true);
                    setReward({
                        sticker: result.unlockedSticker,
                        achievement: result.unlockedAchievement,
                        leveledUp: result.leveledUp,
                        xp: 25
                    });
                    setShowReward(true);
                    setSolvedFeedback(null);
                }
            }, 1200);
        } else {
            soundManager.playIncorrect();
            setIsWrong(true);
            setStreak(0);
            speakGerman(`Nicht ${gender}, versuche es noch einmal!`);
            setTimeout(() => setIsWrong(false), 600);
        }
    };

    const currentItem = currentItems[currentIndex];

    const category = CATEGORIES.find(c => c.id === currentItem?.category), topic = CATEGORIES.find(c => c.id === selectedCategory) ?? CATEGORIES[0];
    const chooseTopic = (id: typeof selectedCategory) => { setShowTopics(false); handleCategoryChange(id); };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Der, die, das" step={currentIndex + 1} total={currentItems.length || 10} level={level} onLevel={() => setShowLevelPicks(true)}>
                <div className="segmented" role="group" aria-label="Spielart">
                    <button type="button" aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>Quiz</button>
                    <button type="button" aria-pressed={mode === 'baskets'} onClick={() => setMode('baskets')}>Körbe</button>
                </div>
                <button type="button" className="tool-btn" onClick={() => setShowTopics(true)} aria-haspopup="dialog"><span aria-hidden>{topic.icon}</span> {topic.label} <ChevronDown aria-hidden /></button>
                <button type="button" className="tool-btn" onClick={() => setShowTipsModal(true)}><Lightbulb aria-hidden /> Tipps</button>
                {streak > 1 && <span className="chip chip-streak"><Flame aria-hidden /> {streak} am Stück</span>}
            </GameHeader>

            {!showLevelPicks && currentItem && (
                <div className="play-stage">
                    <Ask text="Welcher Begleiter passt?" />
                    <motion.div key={currentItem.id + currentIndex} className={`sheet picture ${isWrong ? 'is-shaking' : ''}`} initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <span className="sheet-tag"><span aria-hidden>{category?.icon ?? '📚'}</span> {category?.label ?? 'Grundwortschatz'}</span>
                        <button type="button" className="icon-btn quiz-say" onClick={handleSpeakCurrent} aria-label="Wort vorlesen"><Volume2 aria-hidden /></button>
                        <span className="big-emoji" aria-hidden>{currentItem.emoji}</span>
                        <p className="word-hint" aria-live="polite">{solvedFeedback && <b className={`article is-${solvedFeedback.gender}`}>{solvedFeedback.gender}</b>} {currentItem.word}</p>
                        {/* Keeps its place, so that the card does not jump */}
                        <p className="word-more">{solvedFeedback && <>Mehrzahl: <b>die {solvedFeedback.plural.replace(/^die\s+/i, '')}</b></>}</p>
                    </motion.div>

                    <div className={`choices choices-3 ${mode === 'baskets' ? 'is-baskets' : ''}`}>
                        {GENDERS.map(({ id, name }) => (
                            <button key={id} type="button" className={`key choice article-key is-${id} ${solvedFeedback?.gender === id ? 'is-chosen' : ''}`} onClick={() => handleSelect(id)}>
                                {id}<small>{name}</small>
                                {mode === 'baskets' && <span className="basket"><b className="basket-count">{basketItems[id].length}</b>{basketItems[id].slice(-3).map(item => <span key={item.id}><span aria-hidden>{item.emoji}</span> {item.word}</span>)}</span>}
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
                    <Modal label="Artikel-Geheimtipps" onClose={() => setShowTipsModal(false)}>
                        <h2>Artikel-Geheimtipps für die 2. Klasse</h2>
                        <ul className="rule-list">
                            <li className="is-blue"><strong>DER (männlich)</strong> Männliche Personen & Tiere (der Vater, der Löwe, der Hund), Tage & Monate (der Montag, der Mai).</li>
                            <li className="is-red"><strong>DIE (weiblich)</strong> Weibliche Personen & Tiere (die Mutter, die Katze). Wörter mit den Endungen <b>-ung</b>, <b>-heit</b>, <b>-keit</b> (die Wohnung, die Freiheit).</li>
                            <li className="is-green"><strong>DAS (sächlich)</strong> Sächliche Dinge (das Buch, das Kind). Alle Verkleinerungen mit <b>-chen</b> und <b>-lein</b> (das Brötchen, das Mädchen)!</li>
                            <li className="is-yellow"><strong>DIE GOLDENE MEHRZAHL-REGEL</strong> In der Mehrzahl (Plural) heißt der Begleiter immer <b>DIE</b>! (der Hund → <b>die</b> Hunde, das Buch → <b>die</b> Bücher).</li>
                        </ul>
                        <button type="button" className="btn btn-primary btn-wide" onClick={() => setShowTipsModal(false)}>Alles klar! Weiterüben</button>
                    </Modal>
                )}
            </AnimatePresence>
            <RewardCelebration show={showReward} onClose={() => { setShowReward(false); initGame(level, selectedCategory); }} reward={reward} />
        </div>
    );
};

export default ArtikelGameView;
