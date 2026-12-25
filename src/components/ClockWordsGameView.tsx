import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { CircleQuestionMark, Palette, Volume2 } from 'lucide-react';
import { trackGeneralGame, loadProgress, setGameLevel } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import { dayTime, formatTime, readClockPrefs, saveColored, saveUse24 } from '../utils/clock';
import { Hint } from '../i18n/Translation';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import ClockHelp from './ClockHelp';
import Ask from './ui/Ask';
import Clock from './ui/Clock';
import GameHeader from './ui/GameHeader';
import { getSmartGermanTime, type GermanTimeInfo } from './ClockGameView';

interface ClockWordsOption {
    phrase: string;
    isCorrect: boolean;
    digitalHint?: string;
}

interface ClockWordsProblem {
    hour24: number;
    hour12: number;
    minute: number;
    targetDigital: string;
    germanTime: GermanTimeInfo;
    options: ClockWordsOption[];
}

const generateClockWordsProblem = (level: number, use24Hour: boolean): ClockWordsProblem => {
    let hour24: number;
    if (use24Hour) {
        hour24 = Math.floor(Math.random() * 24);
    } else {
        hour24 = Math.floor(Math.random() * 12) + 1;
    }

    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    let minute = 0;

    let candidateMinutes: number[];
    if (level === 1) {
        // Level 1: Nur volle Stunden (ohne Minuten: :00)
        candidateMinutes = [0];
    } else if (level === 2) {
        // Level 2: Leichte Minuten (15, 30, 45 Min & :00)
        candidateMinutes = [0, 15, 30, 45];
    } else {
        // Level 3: Alle 5-Minuten Schritte (5 vor halb, 5 nach halb, 10 nach, 20 vor, etc.)
        candidateMinutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    }

    minute = candidateMinutes[Math.floor(Math.random() * candidateMinutes.length)];

    const targetDigital = formatTime(hour24, minute);
    const germanTime = getSmartGermanTime(hour24, minute);

    const correctPhrase = germanTime.colloquialRule;

    // Generate 3 plausible distinct distractor phrases
    const usedPhrases = new Set<string>();
    usedPhrases.add(correctPhrase);

    const distractorOptions: ClockWordsOption[] = [];

    // Strategy 1: Targeted distractors based on level
    let attempts = 0;
    while (distractorOptions.length < 3 && attempts < 60) {
        attempts++;
        let candidateH = hour24;
        let candidateM = minute;

        if (level === 1) {
            // Level 1: Strictly different full hours (:00)
            const maxH = use24Hour ? 24 : 12;
            const hourOffset = (attempts % (maxH - 1)) + 1;
            if (use24Hour) {
                candidateH = (hour24 + (attempts % 2 === 0 ? hourOffset : -hourOffset) + 24) % 24;
            } else {
                candidateH = ((hour24 - 1 + (attempts % 2 === 0 ? hourOffset : -hourOffset) + 12) % 12) + 1;
            }
            candidateM = 0;
        } else {
            const variationType = Math.floor(Math.random() * 4);
            if (variationType === 0) {
                // Hour shift (+1 or -1) with same minute
                const delta = Math.random() > 0.5 ? 1 : -1;
                if (use24Hour) {
                    candidateH = (hour24 + delta + 24) % 24;
                } else {
                    candidateH = ((hour24 - 1 + delta + 12) % 12) + 1;
                }
            } else if (variationType === 1) {
                // Minute shift within the level's allowed pool
                const otherMinutes = candidateMinutes.filter(m => m !== minute);
                if (otherMinutes.length > 0) {
                    candidateM = otherMinutes[Math.floor(Math.random() * otherMinutes.length)];
                }
            } else if (variationType === 2) {
                // Opposite quarter or 5-min half shift
                if (minute === 15) candidateM = 45;
                else if (minute === 45) candidateM = 15;
                else if (minute === 25) candidateM = 35;
                else if (minute === 35) candidateM = 25;
                else if (minute === 0) candidateM = 30;
                else if (minute === 30) candidateM = 0;
                else {
                    const otherMinutes = candidateMinutes.filter(m => m !== minute);
                    candidateM = otherMinutes[Math.floor(Math.random() * otherMinutes.length)];
                }
            } else {
                // Random time within level pool
                if (use24Hour) {
                    candidateH = Math.floor(Math.random() * 24);
                } else {
                    candidateH = Math.floor(Math.random() * 12) + 1;
                }
                candidateM = candidateMinutes[Math.floor(Math.random() * candidateMinutes.length)];
            }
        }

        const candidateGerman = getSmartGermanTime(candidateH, candidateM);
        const phraseStr = candidateGerman.colloquialRule;

        if (!usedPhrases.has(phraseStr)) {
            usedPhrases.add(phraseStr);
            distractorOptions.push({
                phrase: phraseStr,
                isCorrect: false,
                digitalHint: formatTime(candidateH, candidateM)
            });
        }
    }

    // Fallback if needed
    while (distractorOptions.length < 3) {
        const delta = distractorOptions.length + 1;
        const randH = use24Hour ? (hour24 + delta) % 24 : ((hour24 - 1 + delta) % 12) + 1;
        const randM = candidateMinutes[(distractorOptions.length * 2) % candidateMinutes.length];
        const candidateGerman = getSmartGermanTime(randH, randM);
        const phraseStr = candidateGerman.colloquialRule;

        if (!usedPhrases.has(phraseStr)) {
            usedPhrases.add(phraseStr);
            distractorOptions.push({
                phrase: phraseStr,
                isCorrect: false,
                digitalHint: formatTime(randH, randM)
            });
        } else {
            const safeH = use24Hour ? (randH + 3) % 24 : ((randH + 2) % 12) + 1;
            const safeGerman = getSmartGermanTime(safeH, randM);
            distractorOptions.push({
                phrase: safeGerman.colloquialRule,
                isCorrect: false
            });
        }
    }

    // Combine correct option and distractors, then shuffle
    const allOptions: ClockWordsOption[] = [
        {
            phrase: correctPhrase,
            isCorrect: true,
            digitalHint: targetDigital
        },
        ...distractorOptions
    ];

    for (let i = allOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
    }

    return {
        hour24,
        hour12,
        minute,
        targetDigital,
        germanTime,
        options: allOptions
    };
};

const ClockWordsGameView = () => {
    const navigate = useNavigate();
    const [level, setLevel] = useState<number>(() => loadProgress().clockWordsLevel || 1);
    const [picking, setPicking] = useState(false);
    const [prefs, setPrefs] = useState(readClockPrefs);
    const { use24, colored } = prefs;
    const [problem, setProblem] = useState(() => generateClockWordsProblem(level, use24));
    const [round, setRound] = useState(1);
    const [picked, setPicked] = useState<ClockWordsOption | null>(null);
    const [help, setHelp] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);
    const timer = useRef(0);

    const load = (l: number, full: boolean) => { clearTimeout(timer.current); setPicked(null); setProblem(generateClockWordsProblem(l, full)); };
    const toggle24 = () => { saveUse24(!use24); setPrefs({ ...prefs, use24: !use24 }); load(level, !use24); };
    const toggleColors = () => { saveColored(!colored); setPrefs({ ...prefs, colored: !colored }); };
    const chooseLevel = (l: number) => { setLevel(l); setGameLevel('clockWords', l); setPicking(false); setRound(1); load(l, use24); };
    const speak = () => { speakGerman(problem.germanTime.spokenText); };

    const choose = (option: ClockWordsOption) => {
        if (picked || reward) return;
        setPicked(option);
        if (!option.isCorrect) {
            soundManager.playIncorrect();
            timer.current = window.setTimeout(() => setPicked(null), 750);
            return;
        }
        soundManager.playCorrect();
        speak();
        // Only a finished round counts as a game
        if (round >= 10) {
            const res = trackGeneralGame('clockWords', 35, true);
            timer.current = window.setTimeout(() => setReward({ xp: 35, sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp }), 1300);
        } else timer.current = window.setTimeout(() => { setRound(r => r + 1); load(level, use24); }, 1800);
    };

    const day = dayTime(problem.hour24), solved = picked?.isCorrect === true;
    return (
        <div className="play clock-play" data-subject="math" data-sky={day.key}>
            <GameHeader title="Uhrzeit in Worten" step={round} total={10} level={level} onLevel={() => setPicking(true)}>
                <button type="button" className="tool-btn" onClick={toggle24} aria-pressed={use24} aria-label="24 Stunden">24 h</button>
                <button type="button" className="tool-btn" onClick={toggleColors} aria-pressed={colored} aria-label="Farbige Zeiger"><Palette aria-hidden /></button>
                <button type="button" className="tool-btn" onClick={() => setHelp(true)} aria-label="Hilfe"><CircleQuestionMark aria-hidden /></button>
            </GameHeader>

            <div className="play-stage">
                <Ask>
                    {solved
                        ? <p className="clock-says"><strong>{problem.germanTime.colloquialRule}</strong> {problem.germanTime.formal24} <button type="button" className="icon-btn" onClick={speak} aria-label="Nochmal auf Deutsch anhören"><Volume2 aria-hidden /></button></p>
                        : <><h2 className="play-q">Wie spät ist es?</h2><p className="ask-says"><span aria-hidden>{day.icon}</span> {day.name}<Hint of={day.name} /></p></>}
                </Ask>
                <Clock hour={problem.hour12} minute={problem.minute} time={day.key} colored={colored} minutes={level > 1} afternoon={use24} mark={problem.hour24 >= 12 ? problem.hour24 : undefined} />
                <div className="choices choices-words">
                    {problem.options.map((o, i) => <button key={`${o.phrase}-${i}`} type="button" className={`key choice ${picked === o ? (o.isCorrect ? 'is-right' : 'is-wrong') : ''}`} onClick={() => choose(o)}>{o.phrase}</button>)}
                </div>
            </div>

            <AnimatePresence>
                {picking && <LevelSelectionOverlay gameId="clockWords" currentLevel={level} title="Uhrzeit auf Deutsch (Worte)" onSelectLevel={chooseLevel} onClose={() => setPicking(false)} />}
                {help && <ClockHelp use24={use24} onClose={() => setHelp(false)} />}
            </AnimatePresence>
            <RewardCelebration show={reward !== null} reward={reward} onClose={() => navigate('/')} />
        </div>
    );
};

export default ClockWordsGameView;
