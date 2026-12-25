import { type DragEvent, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    getWortartenWords, 
    type WortartKlasse2Item, 
    type Wortart 
} from '../data/grundwortschatzKlasse2';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import RewardCelebration, { type Reward } from './RewardCelebration';
import Ask from './ui/Ask';
import GameHeader from './ui/GameHeader';
import Modal from './ui/Modal';
import { Flame, House, Lightbulb, RotateCcw, Volume2 } from 'lucide-react';
import LevelSelectionOverlay from './LevelSelectionOverlay';

interface SortedColumns {
    nomen: WortartKlasse2Item[];
    verb: WortartKlasse2Item[];
    adjektiv: WortartKlasse2Item[];
}

const COLUMNS: { type: Wortart; title: string; subtitle: string; badge: string; probe: string }[] = [
    { type: 'nomen', title: 'Nomen', subtitle: 'Namenwörter', badge: 'GROSS', probe: 'Wer oder was?' },
    { type: 'verb', title: 'Verben', subtitle: 'Tunwörter', badge: 'klein', probe: 'Was tut jemand?' },
    { type: 'adjektiv', title: 'Adjektive', subtitle: 'Wie-Wörter', badge: 'klein', probe: 'Wie ist etwas?' }
];

const WortartenGameView = () => {
    const navigate = useNavigate();

    // Progress and Level
    const [level, setLevel] = useState<number>(() => loadProgress().wortartenLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const [showRulesModal, setShowRulesModal] = useState(false);

    // Game Session Items
    const [roundItems, setRoundItems] = useState<WortartKlasse2Item[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    // Sorted words per column
    const [sortedColumns, setSortedColumns] = useState<SortedColumns>({
        nomen: [],
        verb: [],
        adjektiv: []
    });

    // Feedback & UI State
    const [isWrong, setIsWrong] = useState(false);
    const [activeHint, setActiveHint] = useState<string | null>(null);
    const [feedbackMessage, setFeedbackMessage] = useState<{
        text: string;
        isSuccess: boolean;
    } | null>(null);
    const [dragOverColumn, setDragOverColumn] = useState<Wortart | null>(null);

    // Rewards & Streak
    const [streak, setStreak] = useState(0);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const [roundComplete, setRoundComplete] = useState(false);

    // Mascot tip
    const [mascotMessage, setMascotMessage] = useState<string>(
        'Hallo! Sortiere die Wörter in die drei Zauberspalten: Nomen, Verben oder Adjektive!'
    );

    // Initialize round
    const initGame = useCallback((lvl: number = level) => {
        const pool = getWortartenWords(lvl);
        
        // Ensure balance across the 3 types (roughly 3-4 of each per 10-word round)
        const nomenPool = pool.filter(w => w.type === 'nomen').sort(() => 0.5 - Math.random());
        const verbPool = pool.filter(w => w.type === 'verb').sort(() => 0.5 - Math.random());
        const adjPool = pool.filter(w => w.type === 'adjektiv').sort(() => 0.5 - Math.random());

        const session = [
            ...nomenPool.slice(0, 3),
            ...verbPool.slice(0, 3),
            ...adjPool.slice(0, 3),
            // 1 extra random word
            ...(Math.random() < 0.33 ? nomenPool.slice(3, 4) : Math.random() < 0.66 ? verbPool.slice(3, 4) : adjPool.slice(3, 4))
        ].sort(() => 0.5 - Math.random());

        setRoundItems(session);
        setCurrentIndex(0);
        setSortedColumns({ nomen: [], verb: [], adjektiv: [] });
        setIsWrong(false);
        setActiveHint(null);
        setFeedbackMessage(null);
        setReward(null);
        setShowReward(false);
        setRoundComplete(false);
        setStreak(0);
        setMascotMessage('Wähle die passende Spalte für das Zauberwort!');
    }, [level]);

    const hasInitialized = useRef(false);
    useEffect(() => {
        if (!hasInitialized.current) {
            hasInitialized.current = true;
            initGame(level);
        }
    }, [initGame, level]);

    const handleSelectLevel = useCallback((l: number) => {
        setLevel(l);
        setShowReward(false);
        setGameLevel('wortarten', l);
        initGame(l);
    }, [initGame]);

    const currentWord = roundItems[currentIndex];

    // Read word aloud
    const handleSpeak = (wordText?: string) => {
        const text = wordText || currentWord?.word;
        if (!text) return;
        speakGerman(text);
    };

    // Child-friendly Frageprobe clue (never reveals the answer directly)
    const getGrammarClue = (item: WortartKlasse2Item) => {
        if (item.type === 'nomen') {
            return 'Frageprobe: Wer oder was ist das? (Ein Ding, Mensch, Tier oder Pflanze)';
        }
        if (item.type === 'verb') {
            return 'Frageprobe: Was tut jemand? (Etwas, das man tun kann: ich kann es tun!)';
        }
        return 'Frageprobe: Wie ist etwas? (Beschreibt eine Eigenschaft, Farbe oder Gefühl)';
    };

    // Sort word into target column
    const handleSort = (targetType: Wortart) => {
        if (!currentWord || feedbackMessage?.isSuccess) return;

        if (targetType === currentWord.type) {
            // Correct placement!
            soundManager.playCorrect();
            setStreak(prev => prev + 1);

            // Add word to sorted column
            setSortedColumns(prev => ({
                ...prev,
                [targetType]: [...prev[targetType], currentWord]
            }));

            // Feedback message
            const explanation = currentWord.explanation;
            setFeedbackMessage({
                text: `Klasse! ${explanation}`,
                isSuccess: true
            });
            setMascotMessage(`Super gemacht! "${currentWord.word}" gehört genau hierher.`);

            // Read the success explanation
            speakGerman(`Richtig! ${currentWord.word} ist ein ${
                targetType === 'nomen' ? 'Nomen' : targetType === 'verb' ? 'Verb' : 'Adjektiv'
            }.`);

            setTimeout(() => {
                setFeedbackMessage(null);
                setActiveHint(null);

                if (currentIndex + 1 < roundItems.length) {
                    setCurrentIndex(prev => prev + 1);
                } else {
                    // Completed full session of 10 words!
                    setRoundComplete(true);
                    const result = trackGeneralGame('wortarten', 25, true);
                    setReward({
                        sticker: result.unlockedSticker,
                        achievement: result.unlockedAchievement,
                        leveledUp: result.leveledUp,
                        xp: 25
                    });
                    setShowReward(true);
                    setMascotMessage('Hurra! Du hast alle Wörter fehlerfrei sortiert!');
                }
            }, 1200);
        } else {
            // Wrong placement
            soundManager.playIncorrect();
            setIsWrong(true);
            setStreak(0);

            let hint = '';
            if (currentWord.type === 'nomen') {
                hint = `Tipp: "${currentWord.word}" wird GROSS geschrieben. Kannst du der/die/das davor setzen?`;
            } else if (currentWord.type === 'verb') {
                hint = `Tipp: "${currentWord.word}" ist etwas, das man tun kann (ich ${currentWord.word})!`;
            } else {
                hint = `Tipp: "${currentWord.word}" beschreibt, WIE etwas ist!`;
            }

            setFeedbackMessage({
                text: `Nochmal probieren! ${hint}`,
                isSuccess: false
            });
            setMascotMessage(hint);
            speakGerman('Nicht ganz, probiere eine andere Spalte!');

            setTimeout(() => {
                setIsWrong(false);
            }, 600);
        }
    };

    // Drag and Drop handlers
    const handleDragStart = (e: DragEvent) => {
        e.dataTransfer.setData('text/plain', currentWord?.word || '');
    };

    const handleDragOver = (e: DragEvent, colType: Wortart) => {
        e.preventDefault();
        setDragOverColumn(colType);
    };

    const handleDragLeave = () => {
        setDragOverColumn(null);
    };

    const handleDrop = (e: DragEvent, colType: Wortart) => {
        e.preventDefault();
        setDragOverColumn(null);
        handleSort(colType);
    };

    return (
        <div className="play" data-subject="deutsch">
            <GameHeader title="Wortarten" step={currentIndex + 1} total={roundItems.length || 10} level={level} onLevel={() => setShowLevelPicks(true)}>
                <button type="button" className="tool-btn" onClick={() => setShowRulesModal(true)}><Lightbulb aria-hidden /> Regeln</button>
                {streak > 1 && <span className="chip chip-streak"><Flame aria-hidden /> {streak}x Serie!</span>}
            </GameHeader>

            <div className="play-stage">
                <Ask kind="owl" mood={roundComplete || feedbackMessage?.isSuccess ? 'happy' : feedbackMessage ? 'think' : 'idle'} foxiLabel="Professor Eule um einen Tipp bitten" onFoxi={currentWord && !roundComplete ? () => setActiveHint(getGrammarClue(currentWord)) : undefined}>
                    <p className={`owl-says ${feedbackMessage?.isSuccess ? 'is-right' : ''}`} role="status">{feedbackMessage?.text ?? activeHint ?? mascotMessage}</p>
                </Ask>

                {!roundComplete && currentWord && (
                    <motion.div key={currentWord.id + currentIndex} className={`sheet picture is-dragging ${isWrong ? 'is-shaking' : ''}`} initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} draggable onDragStartCapture={handleDragStart}>
                        <button type="button" className="icon-btn quiz-say" onClick={() => handleSpeak()} aria-label="Wort anhören"><Volume2 aria-hidden /></button>
                        <span className="big-emoji" aria-hidden>{currentWord.emoji}</span>
                        <p className="word-hint">{currentWord.word}</p>
                    </motion.div>
                )}
                {roundComplete && <div className="sheet round-done"><h2>Großartige Leistung!</h2><p>Du hast alle 10 Wörter der 2. Klasse perfekt zugeordnet!</p></div>}

                <div className="sort-boxes">
                    {COLUMNS.map(col => (
                        <div key={col.type} className={`sort-box is-${col.type} ${dragOverColumn === col.type ? 'is-over' : ''}`} onDragOver={e => handleDragOver(e, col.type)} onDragLeave={handleDragLeave} onDrop={e => handleDrop(e, col.type)}>
                            <button type="button" className="key" onClick={() => handleSort(col.type)} disabled={roundComplete}>
                                <strong>{col.title}</strong><small>{col.subtitle}</small><em>{col.badge}</em><small className="probe">{col.probe}</small>
                            </button>
                            <ul>
                                {sortedColumns[col.type].map(item => <li key={item.id}><button type="button" onClick={() => handleSpeak(item.word)} aria-label={`${item.word} anhören`}><span aria-hidden>{item.emoji}</span> {item.word}</button></li>)}
                            </ul>
                        </div>
                    ))}
                </div>

                {roundComplete && <div className="modal-actions is-wide">
                    <button type="button" className="btn btn-primary" onClick={() => initGame(level)}><RotateCcw aria-hidden /> Noch eine Runde spielen</button>
                    <button type="button" className="btn" onClick={() => navigate('/')}><House aria-hidden /> Zum Hauptmenü</button>
                </div>}
            </div>

            <AnimatePresence>
                {showLevelPicks && <LevelSelectionOverlay gameId="wortarten" currentLevel={level} onSelectLevel={handleSelectLevel} onClose={() => setShowLevelPicks(false)} title="Wortarten (Klasse 2)" />}
                {showRulesModal && (
                    <Modal label="Das Wortarten-Wissen" onClose={() => setShowRulesModal(false)}>
                        <h2>Das Wortarten-Wissen der 2. Klasse</h2>
                        <ul className="rule-list">
                            <li className="is-blue"><strong>Nomen (Namenwörter)</strong> <b>Werden immer GROSS geschrieben!</b> Namen für Menschen, Tiere, Pflanzen und Dinge. <b>Begleiter-Probe:</b> der, die oder das passt davor (<em>der Hund, das Haus</em>). Frage: <em>Wer oder was ist das?</em></li>
                            <li className="is-red"><strong>Verben (Tunwörter)</strong> <b>Werden klein geschrieben!</b> Sagen, was jemand <b>tut</b> oder was passiert. <b>Wir-Probe:</b> Wir können es tun! (<em>ich spiele, wir lachen</em>). Frage: <em>Was tut das Kind?</em></li>
                            <li className="is-yellow"><strong>Adjektive (Wie-Wörter)</strong> <b>Werden klein geschrieben!</b> Beschreiben, <b>wie</b> etwas oder jemand ist. Farben, Formen, Gefühle (<em>bunt, rund, leise, lustig</em>). Frage: <em>Wie ist das Ding?</em></li>
                        </ul>
                        <button type="button" className="btn btn-primary btn-wide" onClick={() => setShowRulesModal(false)}>Super, verstanden!</button>
                    </Modal>
                )}
            </AnimatePresence>
            <RewardCelebration show={showReward} onClose={() => setShowReward(false)} reward={reward} />
        </div>
    );
};

export default WortartenGameView;
