import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { CircleQuestionMark, Grid2x2, Keyboard, Palette, Volume2 } from 'lucide-react';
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
import Numpad from './ui/Numpad';

const GERMAN_NUM_WORDS: Record<number, string> = {
    0: 'null',
    1: 'eins',
    2: 'zwei',
    3: 'drei',
    4: 'vier',
    5: 'fünf',
    6: 'sechs',
    7: 'sieben',
    8: 'acht',
    9: 'neun',
    10: 'zehn',
    11: 'elf',
    12: 'zwölf',
    13: 'dreizehn',
    14: 'vierzehn',
    15: 'fünfzehn',
    16: 'sechzehn',
    17: 'siebzehn',
    18: 'achtzehn',
    19: 'neunzehn',
    20: 'zwanzig',
    25: 'fünfundzwanzig',
    30: 'dreißig',
    35: 'fünfunddreißig',
    40: 'vierzig',
    45: 'fünfundvierzig',
    50: 'fünfzig',
    55: 'fünfundfünfzig'
};

const capitalizeWord = (str: string) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

export interface GermanTimeInfo {
    colloquialRule: string;    // "Viertel nach drei", "Fünf vor halb vier", "Halb vier", etc.
    formal24: string;          // "15:15 Uhr"
    spokenText: string;        // Sentence for TTS (e.g. "Es ist Viertel nach drei.")
    displayPhrase: string;     // Combined phrase
}

export const getSmartGermanTime = (hour24: number, minutes: number): GermanTimeInfo => {
    const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const nextH12 = (h12 % 12) + 1;

    const hWord = h12 === 1 ? 'eins' : (GERMAN_NUM_WORDS[h12] || String(h12));
    const nextHWord = nextH12 === 1 ? 'eins' : (GERMAN_NUM_WORDS[nextH12] || String(nextH12));
    const hUhrWord = h12 === 1 ? 'ein' : (GERMAN_NUM_WORDS[h12] || String(h12));

    let colloquialRule = '';

    if (minutes === 0) {
        colloquialRule = `${capitalizeWord(hUhrWord)} Uhr`;
    } else if (minutes === 5) {
        colloquialRule = `Fünf nach ${hWord}`;
    } else if (minutes === 10) {
        colloquialRule = `Zehn nach ${hWord}`;
    } else if (minutes === 15) {
        colloquialRule = `Viertel nach ${hWord}`;
    } else if (minutes === 20) {
        colloquialRule = `Zwanzig nach ${hWord}`;
    } else if (minutes === 25) {
        colloquialRule = `Fünf vor halb ${nextHWord}`;
    } else if (minutes === 30) {
        colloquialRule = `Halb ${nextHWord}`;
    } else if (minutes === 35) {
        colloquialRule = `Fünf nach halb ${nextHWord}`;
    } else if (minutes === 40) {
        colloquialRule = `Zwanzig vor ${nextHWord}`;
    } else if (minutes === 45) {
        colloquialRule = `Viertel vor ${nextHWord}`;
    } else if (minutes === 50) {
        colloquialRule = `Zehn vor ${nextHWord}`;
    } else if (minutes === 55) {
        colloquialRule = `Fünf vor ${nextHWord}`;
    } else if (minutes < 25) {
        const mWord = GERMAN_NUM_WORDS[minutes] || String(minutes);
        colloquialRule = `${capitalizeWord(mWord)} nach ${hWord}`;
    } else if (minutes < 30) {
        const diff = 30 - minutes;
        const diffWord = GERMAN_NUM_WORDS[diff] || String(diff);
        colloquialRule = `${capitalizeWord(diffWord)} vor halb ${nextHWord}`;
    } else if (minutes < 35) {
        const diff = minutes - 30;
        const diffWord = GERMAN_NUM_WORDS[diff] || String(diff);
        colloquialRule = `${capitalizeWord(diffWord)} nach halb ${nextHWord}`;
    } else {
        const diff = 60 - minutes;
        const diffWord = GERMAN_NUM_WORDS[diff] || String(diff);
        colloquialRule = `${capitalizeWord(diffWord)} vor ${nextHWord}`;
    }

    const formattedH = hour24 < 10 ? `0${hour24}` : `${hour24}`;
    const formattedM = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const formal24 = `${formattedH}:${formattedM} Uhr`;

    // Strictly speaks the time itself: "Es ist Viertel nach drei." / "Es ist halb vier."
    const spokenText = `Es ist ${colloquialRule}.`;
    const displayPhrase = colloquialRule;

    return {
        colloquialRule,
        formal24,
        spokenText,
        displayPhrase
    };
};

export const speakGermanTime = (text: string): Promise<void> => new Promise(resolve => speakGerman(text, resolve));

interface ClockProblem {
    hour24: number;      // 0 to 23
    hour12: number;      // 1 to 12
    minute: number;      // 0 to 59
    targetDigital: string; // "15:30"
    germanTime: GermanTimeInfo;
    options: string[];
}

const generateClockProblem = (level: number, use24Hour: boolean): ClockProblem => {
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
        // Level 3: Alle 5-Minuten Schritte (5 vor halb, 5 nach halb, etc.)
        candidateMinutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    }

    minute = candidateMinutes[Math.floor(Math.random() * candidateMinutes.length)];

    const targetDigital = formatTime(hour24, minute);
    const germanTime = getSmartGermanTime(hour24, minute);

    // Generate 3 plausible wrong options
    const wrongOptions = new Set<string>();
    while (wrongOptions.size < 3) {
        let wrongH = hour24;
        let wrongM = minute;

        const variation = Math.floor(Math.random() * 4);
        if (variation === 0) {
            // Shift 12h (day vs night confusion, e.g. 14:00 vs 02:00)
            if (use24Hour) {
                wrongH = (hour24 + 12) % 24;
            } else {
                wrongH = ((hour24 + (Math.random() > 0.5 ? 1 : 11) - 1) % 12) + 1;
            }
        } else if (variation === 1) {
            // Shift 1 hour
            const maxH = use24Hour ? 24 : 12;
            const deltaH = Math.random() > 0.5 ? 1 : -1;
            wrongH = (hour24 + deltaH + maxH) % maxH;
            if (!use24Hour && wrongH === 0) wrongH = 12;
        } else if (variation === 2) {
            // Half hour or 15m shift
            wrongM = (minute + (Math.random() > 0.5 ? 30 : 15)) % 60;
        } else {
            // Shift 5 or 10 min
            const delta = (Math.floor(Math.random() * 3) + 1) * 5;
            wrongM = (minute + (Math.random() > 0.5 ? delta : 60 - delta)) % 60;
        }

        const optStr = formatTime(wrongH, wrongM);
        if (optStr !== targetDigital) {
            wrongOptions.add(optStr);
        }
    }

    const options = [...Array.from(wrongOptions), targetDigital];
    for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
    }

    return {
        hour24,
        hour12,
        minute,
        targetDigital,
        germanTime,
        options
    };
};

const ClockGameView = () => {
    const navigate = useNavigate();
    const [level, setLevel] = useState<number>(() => loadProgress().clockLevel || 1);
    const [picking, setPicking] = useState(false);
    const [prefs, setPrefs] = useState(readClockPrefs);
    const { use24, colored } = prefs;
    const [problem, setProblem] = useState(() => generateClockProblem(level, use24));
    const [round, setRound] = useState(1);
    const [typing, setTyping] = useState(true);
    const [hours, setHours] = useState('');
    const [minutes, setMinutes] = useState('');
    const [field, setField] = useState<'hours' | 'minutes'>('hours');
    const [picked, setPicked] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [help, setHelp] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);
    const timer = useRef(0);

    const load = useCallback((l: number, full: boolean) => {
        clearTimeout(timer.current);
        setHours(''); setMinutes(''); setField('hours'); setPicked(null); setFeedback(null);
        setProblem(generateClockProblem(l, full));
    }, []);

    const toggle24 = () => { saveUse24(!use24); setPrefs({ ...prefs, use24: !use24 }); load(level, !use24); };
    const toggleColors = () => { saveColored(!colored); setPrefs({ ...prefs, colored: !colored }); };
    const chooseLevel = (l: number) => { setLevel(l); setGameLevel('clock', l); setPicking(false); setRound(1); load(l, use24); };
    const speak = () => { speakGerman(problem.germanTime.spokenText); };

    const answer = (time: string) => {
        if (feedback !== null || reward) return;
        const [h, m] = time.split(':').map(Number), [th, tm] = problem.targetDigital.split(':').map(Number);
        setPicked(time);
        if (m !== tm || (use24 ? h !== th : h % 12 !== th % 12)) {
            soundManager.playIncorrect();
            setFeedback('incorrect');
            timer.current = window.setTimeout(() => { setFeedback(null); setPicked(null); }, 800);
            return;
        }
        soundManager.playCorrect();
        setFeedback('correct');
        speak();
        if (round >= 10) {
            const res = trackGeneralGame('clock', 25, true);
            timer.current = window.setTimeout(() => setReward({ xp: 25, leveledUp: res.leveledUp, achievement: res.unlockedAchievement, sticker: res.unlockedSticker }), 1600);
        } else timer.current = window.setTimeout(() => { setRound(r => r + 1); load(level, use24); }, 2200);
    };

    const digit = (d: string) => {
        if (feedback) return;
        soundManager.playClick();
        if (field === 'hours') {
            const next = hours.length >= 2 ? d : hours + d, num = Number(next), max = use24 ? 23 : 12;
            if (num > max) { setHours(d); setField('minutes'); return; }
            setHours(next);
            if (next.length === 2 || num >= (use24 ? 3 : 2)) setField('minutes');
        } else {
            const next = minutes.length >= 2 ? d : minutes + d;
            if (Number(next) < 60) setMinutes(next);
        }
    };
    const erase = () => {
        if (feedback) return;
        soundManager.playClick();
        if (field === 'hours') setHours(v => v.slice(0, -1));
        else if (minutes) setMinutes(v => v.slice(0, -1));
        else setField('hours');
    };

    const day = dayTime(problem.hour24), solved = feedback === 'correct';
    const slot = (value: string, name: 'hours' | 'minutes', label: string) => (
        <button type="button" className={`time-slot ${solved ? 'is-right' : feedback ? 'is-wrong' : ''}`} aria-pressed={field === name} aria-label={`${label}: ${value || 'leer'}`} onClick={() => setField(name)}>
            <small>{label}</small>{value ? value.padStart(2, '0') : '--'}
        </button>
    );

    return (
        <div className="play clock-play" data-subject="math" data-sky={day.key}>
            <GameHeader title="Uhr lesen" step={round} total={10} level={level} onLevel={() => setPicking(true)}>
                <div className="segmented" role="group" aria-label="Antworten">
                    <button type="button" aria-pressed={!typing} onClick={() => setTyping(false)} aria-label="Aus 4 wählen"><Grid2x2 aria-hidden /></button>
                    <button type="button" aria-pressed={typing} onClick={() => setTyping(true)} aria-label="Selbst tippen"><Keyboard aria-hidden /></button>
                </div>
                <button type="button" className="tool-btn" onClick={toggle24} aria-pressed={use24} aria-label="24 Stunden">24 h</button>
                <button type="button" className="tool-btn" onClick={toggleColors} aria-pressed={colored} aria-label="Farbige Zeiger"><Palette aria-hidden /></button>
                <button type="button" className="tool-btn" onClick={() => setHelp(true)} aria-label="Hilfe"><CircleQuestionMark aria-hidden /></button>
            </GameHeader>

            <div className="play-stage">
                <Ask>
                    {solved
                        ? <p className="clock-says"><strong>{problem.germanTime.colloquialRule}</strong> {problem.germanTime.formal24} <button type="button" className="icon-btn" onClick={speak} aria-label="Nochmal auf Deutsch anhören"><Volume2 aria-hidden /></button></p>
                        : <><h2 className="play-q">Wie spät ist es?</h2><p className="ask-says"><span aria-hidden>{day.icon}</span> {day.name}{use24 && ` (${problem.hour24 >= 12 ? '12:00 – 23:59' : '00:00 – 11:59'})`}<Hint of={day.name} /></p></>}
                </Ask>
                <Clock hour={problem.hour12} minute={problem.minute} time={day.key} colored={colored} minutes={level > 1} afternoon={use24} mark={problem.hour24 >= 12 ? problem.hour24 : undefined} />
                {typing && <div className="time-slots">{slot(hours, 'hours', 'Stunde')}<b aria-hidden>:</b>{slot(minutes, 'minutes', 'Minute')}</div>}
            </div>

            {typing
                ? <Numpad onDigit={digit} onErase={erase} onSubmit={() => answer(formatTime(Number(hours), Number(minutes)))} ready={Boolean(hours && minutes) && !feedback} paused={Boolean(reward) || picking || help} />
                : <div className="choices">
                    {problem.options.map(o => {
                        const [h, m] = o.split(':').map(Number);
                        return <button key={o} type="button" className={`key choice ${picked === o ? (solved ? 'is-right' : 'is-wrong') : ''}`} onClick={() => answer(o)}>{o}<small>{getSmartGermanTime(h, m).colloquialRule}</small></button>;
                    })}
                </div>}

            <AnimatePresence>
                {picking && <LevelSelectionOverlay gameId="clock" currentLevel={level} title="Uhren-Meister 24h" onSelectLevel={chooseLevel} onClose={() => setPicking(false)} />}
                {help && <ClockHelp use24={use24} onClose={() => setHelp(false)} />}
            </AnimatePresence>
            <RewardCelebration show={reward !== null} reward={reward} onClose={() => navigate('/')} />
        </div>
    );
};

export default ClockGameView;
