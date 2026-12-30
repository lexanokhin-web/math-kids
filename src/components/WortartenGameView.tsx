import { type DragEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    getWortartenWords,
    type WortartKlasse2Item,
    type Wortart
} from '../data/grundwortschatzKlasse2';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { pick, roundFrom, shuffle, type Memory } from '../quiz/core';
import { memoryOf } from '../quiz/memory';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import RewardCelebration, { type Reward } from './RewardCelebration';
import Ask from './ui/Ask';
import Emoji from './ui/Emoji';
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

const NO_WORDS: SortedColumns = { nomen: [], verb: [], adjektiv: [] };
const START = 'Wähle die passende Spalte für das Zauberwort!';

/** Ten words: three of each kind and one more */
const newRound = (level: number, memory: Memory) => {
    const extra = pick(COLUMNS).type;
    return shuffle(COLUMNS.flatMap(({ type }) => roundFrom(getWortartenWords(level).filter(w => w.type === type), w => w.word, type === extra ? 4 : 3, memory)));
};

const WortartenGameView = () => {
    const navigate = useNavigate();
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().wortartenLevel || 1);
    const [showLevelPicks, setShowLevelPicks] = useState(false);
    const [showRulesModal, setShowRulesModal] = useState(false);

    // Game Session Items
    const [memory] = useState(() => memoryOf('wortarten'));
    const [roundItems, setRoundItems] = useState(() => newRound(level, memory));
    const [currentIndex, setCurrentIndex] = useState(0);

    // Sorted words per column
    const [sortedColumns, setSortedColumns] = useState(NO_WORDS);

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

    const restart = (l: number) => {
        stop();
        setRoundItems(newRound(l, memory));
        setCurrentIndex(0);
        setSortedColumns(NO_WORDS);
        setIsWrong(false);
        setActiveHint(null);
        setFeedbackMessage(null);
        setShowReward(false);
        setRoundComplete(false);
        setStreak(0);
    };

    const handleSelectLevel = (l: number) => {
        setLevel(l);
        setGameLevel('wortarten', l);
        restart(l);
        setShowLevelPicks(false);
    };

    const currentWord = roundItems[currentIndex];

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

    /** The clue takes the place of what the owl said about a wrong answer */
    const askOwl = () => {
        if (feedbackMessage?.isSuccess) return;
        setFeedbackMessage(null);
        setActiveHint(getGrammarClue(currentWord));
    };

    // Sort word into target column
    const handleSort = (targetType: Wortart) => {
        if (feedbackMessage?.isSuccess || roundComplete) return;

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

            memory.add(currentWord.word);
            // Read the success explanation
            speakGerman(`Richtig! ${currentWord.word} ist ein ${
                targetType === 'nomen' ? 'Nomen' : targetType === 'verb' ? 'Verb' : 'Adjektiv'
            }.`);

            later(() => {
                setFeedbackMessage(null);
                setActiveHint(null);

                if (currentIndex + 1 < roundItems.length) {
                    setCurrentIndex(prev => prev + 1);
                } else {
                    // Completed full session of 10 words!
                    setRoundComplete(true);
                    setReward(rewardOf(trackGeneralGame('wortarten', 25)));
                    setShowReward(true);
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
                hint = `Tipp: "${currentWord.word}" ist etwas, das man tun kann (${currentWord.probe})!`;
            } else {
                hint = `Tipp: "${currentWord.word}" beschreibt, WIE etwas ist!`;
            }

            setFeedbackMessage({
                text: `Nochmal probieren! ${hint}`,
                isSuccess: false
            });
            speakGerman('Nicht ganz, probiere eine andere Spalte!');

            later(() => setIsWrong(false), 600);
        }
    };

    // Drag and Drop handlers
    const handleDragStart = (e: DragEvent) => {
        e.dataTransfer.setData('text/plain', currentWord.word);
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
            <GameHeader title="Wortarten" step={currentIndex + 1} total={roundItems.length} level={level} onLevel={() => setShowLevelPicks(true)}>
                <button type="button" className="tool-btn" onClick={() => setShowRulesModal(true)}><Lightbulb aria-hidden /> Regeln</button>
                {streak > 1 && <span className="chip chip-streak"><Flame aria-hidden /> {streak}x Serie!</span>}
            </GameHeader>

            <div className="play-stage">
                <Ask kind="owl" mood={roundComplete || feedbackMessage?.isSuccess ? 'happy' : feedbackMessage ? 'think' : 'idle'} foxiLabel="Professor Eule um einen Tipp bitten" onFoxi={roundComplete ? undefined : askOwl}>
                    <p className={`owl-says ${feedbackMessage?.isSuccess ? 'is-right' : ''}`} role="status">{feedbackMessage?.text ?? activeHint ?? (roundComplete ? 'Hurra! Du hast alle Wörter sortiert!' : START)}</p>
                </Ask>

                {!roundComplete && (
                    <motion.div key={currentWord.id + currentIndex} className={`sheet picture is-dragging ${isWrong ? 'is-shaking' : ''}`} initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} draggable onDragStartCapture={handleDragStart}>
                        <button type="button" className="icon-btn quiz-say" onClick={() => speakGerman(currentWord.word)} aria-label="Wort anhören"><Volume2 aria-hidden /></button>
                        <span className="big-emoji" aria-hidden><Emoji of={currentWord.emoji} /></span>
                        <p className="word-hint">{currentWord.word}</p>
                    </motion.div>
                )}
                {roundComplete && <div className="sheet round-done"><h2>Großartige Leistung!</h2><p>Du hast alle 10 Wörter richtig zugeordnet!</p></div>}

                <div className="sort-boxes">
                    {COLUMNS.map(col => (
                        <div key={col.type} className={`sort-box is-${col.type} ${dragOverColumn === col.type ? 'is-over' : ''}`} onDragOver={e => handleDragOver(e, col.type)} onDragLeave={handleDragLeave} onDrop={e => handleDrop(e, col.type)}>
                            <button type="button" className="key" onClick={() => handleSort(col.type)} disabled={roundComplete}>
                                <strong>{col.title}</strong><small>{col.subtitle}</small><em>{col.badge}</em><small className="probe">{col.probe}</small>
                            </button>
                            <ul>
                                {sortedColumns[col.type].map(item => <li key={item.id}><button type="button" onClick={() => speakGerman(item.word)} aria-label={`${item.word} anhören`}><span aria-hidden><Emoji of={item.emoji} /></span> {item.word}</button></li>)}
                            </ul>
                        </div>
                    ))}
                </div>

                {roundComplete && <div className="modal-actions is-wide">
                    <button type="button" className="btn btn-primary" onClick={() => restart(level)}><RotateCcw aria-hidden /> Noch eine Runde spielen</button>
                    <button type="button" className="btn" onClick={() => navigate('/')}><House aria-hidden /> Zum Hauptmenü</button>
                </div>}
            </div>

            <AnimatePresence>
                {showLevelPicks && <LevelSelectionOverlay gameId="wortarten" currentLevel={level} onSelectLevel={handleSelectLevel} onClose={() => setShowLevelPicks(false)} title="Wortarten (Klasse 2)" />}
                {showRulesModal && (
                    <Modal label="Nomen, Verben, Adjektive" onClose={() => setShowRulesModal(false)}>
                        <h2>Nomen, Verben, Adjektive</h2>
                        <ul className="rule-list">
                            <li className="is-blue"><strong>Nomen (Namenwörter)</strong> <b>Werden immer GROSS geschrieben!</b> Namen für Menschen, Tiere, Pflanzen und Dinge. <b>Begleiter-Probe:</b> der, die oder das passt davor (<em>der Hund, das Haus</em>). Frage: <em>Wer oder was ist das?</em></li>
                            <li className="is-red"><strong>Verben (Tunwörter)</strong> <b>Werden klein geschrieben!</b> Sagen, was jemand <b>tut</b> oder was passiert. <b>Wir-Probe:</b> Wir können es tun! (<em>ich spiele, wir lachen</em>). Frage: <em>Was tut das Kind?</em></li>
                            <li className="is-yellow"><strong>Adjektive (Wie-Wörter)</strong> <b>Werden klein geschrieben!</b> Beschreiben, <b>wie</b> etwas oder jemand ist. Farben, Formen, Gefühle (<em>bunt, rund, leise, lustig</em>). Frage: <em>Wie ist das Ding?</em></li>
                        </ul>
                        <button type="button" className="btn btn-primary btn-wide" onClick={() => setShowRulesModal(false)}>Verstanden!</button>
                    </Modal>
                )}
            </AnimatePresence>
            <RewardCelebration show={showReward} onClose={() => setShowReward(false)} reward={reward} />
        </div>
    );
};

export default WortartenGameView;
