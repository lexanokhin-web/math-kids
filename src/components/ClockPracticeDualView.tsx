import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { CircleQuestionMark, Moon, Palette, Sun, Volume2 } from 'lucide-react';
import { trackGeneralGame } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import { readClockPrefs, saveColored } from '../utils/clock';
import Critter from '../world/Critter';
import RewardCelebration, { type Reward } from './RewardCelebration';
import Ask from './ui/Ask';
import Clock from './ui/Clock';
import GameHeader from './ui/GameHeader';
import Modal from './ui/Modal';
import Numpad from './ui/Numpad';

type PracticeMode = 'dualTime' | 'drawHand';

interface DualTimeProblem {
    hour12: number;        // 1 to 12 (e.g. 5)
    hour24: number;        // 13 to 24 (e.g. 17, or 24 for 12)
}

interface DrawHandProblem {
    targetHourDisplay: number; // e.g. 18 (or 11, 9, 4, 21, 2, 14)
    expectedHour12: number;    // e.g. 6 (or 11, 9, 4, 9, 2, 2)
}

const generateDualTimeProblem = (prevHour?: number): DualTimeProblem => {
    let hour12: number;
    do {
        hour12 = Math.floor(Math.random() * 12) + 1; // 1 to 12
    } while (hour12 === prevHour);

    const hour24 = hour12 === 12 ? 24 : hour12 + 12; // 1 -> 13, 2 -> 14, ..., 12 -> 24
    return { hour12, hour24 };
};

const generateDrawHandProblem = (prevDisplay?: number): DrawHandProblem => {
    // Morning and afternoon hours mixed, as in the textbook
    const candidates = Array.from({ length: 24 }, (_, i) => ({ display: i + 1, expected: (i % 12) + 1 }));

    let picked: { display: number; expected: number };
    do {
        picked = candidates[Math.floor(Math.random() * candidates.length)];
    } while (picked.display === prevDisplay);

    return {
        targetHourDisplay: picked.display,
        expectedHour12: picked.expected
    };
};

const ClockPracticeDualView = () => {
    const navigate = useNavigate();
    // Two times for one clock, or putting the hour hand in place
    const [mode, setMode] = useState<PracticeMode>('dualTime');
    const [colored, setColored] = useState(() => readClockPrefs().colored);
    const [round, setRound] = useState(1);
    const [dual, setDual] = useState(() => generateDualTimeProblem());
    const [draw, setDraw] = useState(() => generateDrawHandProblem());
    const [dayInput, setDayInput] = useState('');
    const [nightInput, setNightInput] = useState('');
    const [slot, setSlot] = useState<'day' | 'night'>('day');
    const [hand, setHand] = useState<number | null>(null);
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [help, setHelp] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);
    const timer = useRef(0);

    const load = (m: PracticeMode) => {
        clearTimeout(timer.current);
        setDayInput(''); setNightInput(''); setSlot('day'); setHand(null); setFeedback(null);
        if (m === 'dualTime') setDual(p => generateDualTimeProblem(p.hour12)); else setDraw(p => generateDrawHandProblem(p.targetHourDisplay));
    };
    const changeMode = (m: PracticeMode) => { setMode(m); setRound(1); load(m); };
    const toggleColors = () => { saveColored(!colored); setColored(!colored); };

    const right = (say: string) => {
        soundManager.playCorrect();
        setFeedback('correct');
        speakGerman(say);
        // Only a finished round counts as a game
        if (round >= 10) {
            const res = trackGeneralGame('clockDual', 40, true);
            timer.current = window.setTimeout(() => setReward({ xp: 40, sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp }), 1300);
        } else timer.current = window.setTimeout(() => { setRound(r => r + 1); load(mode); }, 1500);
    };
    const wrong = () => {
        soundManager.playIncorrect();
        setFeedback('incorrect');
        timer.current = window.setTimeout(() => { setFeedback(null); setHand(null); }, 750);
    };

    const digit = (d: string) => {
        if (feedback) return;
        soundManager.playClick();
        (slot === 'day' ? setDayInput : setNightInput)(v => (v.length < 2 ? v + d : v));
    };
    const erase = () => { if (feedback) return; soundManager.playClick(); (slot === 'day' ? setDayInput : setNightInput)(v => v.slice(0, -1)); };
    const submit = () => {
        if (feedback || reward) return;
        if (!nightInput) { setSlot('night'); return; }
        if (!dayInput) { setSlot('day'); return; }
        // 12 o'clock at night may be written as 24 or 0
        const night = Number(nightInput), nightOk = dual.hour12 === 12 ? night === 24 || night === 0 : night === dual.hour24;
        if (Number(dayInput) === dual.hour12 && nightOk) right(`Richtig! ${dual.hour12} Uhr und ${dual.hour24} Uhr.`); else wrong();
    };
    const pickHour = (h: number) => {
        if (feedback || reward) return;
        setHand(h);
        if (h === draw.expectedHour12) right(`Super! ${draw.targetHourDisplay} Uhr zeigt auf die ${h}.`); else wrong();
    };

    const line = (value: string, name: 'day' | 'night', label: string) => (
        <button type="button" className={`time-line ${feedback === 'correct' ? 'is-right' : feedback ? 'is-wrong' : ''}`} aria-pressed={slot === name} aria-label={`${label}: ${value || 'leer'} Uhr`} onClick={() => setSlot(name)}>
            {name === 'day' ? <Sun aria-hidden /> : <Moon aria-hidden />}<small>{label}</small><b>{value || '--'}</b> Uhr
        </button>
    );

    return (
        <div className="play clock-play" data-subject="math" data-sky={mode === 'dualTime' || draw.targetHourDisplay <= 12 ? 'day' : draw.targetHourDisplay < 18 ? 'day' : draw.targetHourDisplay < 22 ? 'evening' : 'night'}>
            <GameHeader title="Tag und Nacht" step={round} total={10}>
                <div className="segmented" role="group" aria-label="Übung">
                    <button type="button" aria-pressed={mode === 'dualTime'} onClick={() => changeMode('dualTime')}>2 Uhrzeiten</button>
                    <button type="button" aria-pressed={mode === 'drawHand'} onClick={() => changeMode('drawHand')}>Zeiger stellen</button>
                </div>
                <button type="button" className="tool-btn" onClick={toggleColors} aria-pressed={colored} aria-label="Farbige Zeiger"><Palette aria-hidden /></button>
                <button type="button" className="tool-btn" onClick={() => setHelp(true)} aria-label="Hilfe"><CircleQuestionMark aria-hidden /></button>
            </GameHeader>

            <div className="play-stage">
                {mode === 'dualTime'
                    ? <Ask><h2 className="play-q">Wie spät ist es? (2 Varianten)</h2></Ask>
                    : <Ask>
                        <h2 className="play-q">Zeichne den Zeiger ein für:</h2>
                        <p className="clock-says"><strong>{draw.targetHourDisplay} Uhr</strong> <button type="button" className="icon-btn" onClick={() => speakGerman(`Stelle die Uhr auf ${draw.targetHourDisplay} Uhr`)} aria-label="Aufgabe vorlesen"><Volume2 aria-hidden /></button></p>
                    </Ask>}
                {mode === 'dualTime'
                    ? <><Clock hour={dual.hour12} minute={0} colored={colored} /><div className="time-lines">{line(dayInput, 'day', 'Vormittag')}{line(nightInput, 'night', 'Nachmittag')}</div></>
                    : <><Clock hour={hand} minute={0} colored={colored} onPick={pickHour} /><p className="note-line">Tippe auf die <b>Zahl</b> auf der Uhr, wo der rote Zeiger hinzeigen soll!</p></>}
            </div>
            {mode === 'dualTime' && <Numpad onDigit={digit} onErase={erase} onSubmit={submit} ready={Boolean(dayInput || nightInput) && !feedback} paused={Boolean(reward) || help} />}

            <AnimatePresence>
                {help && <Modal label="24-Stunden Übersicht" onClose={() => setHelp(false)}>
                    <h2>24-Stunden Übersicht (1 & 13 Uhr)</h2>
                    <div className="tip-friend"><Critter kind="frog" mood="happy" /><p><strong>Tipp vom Uhren-Freund:</strong> Am Nachmittag addieren wir einfach <b>+12 Stunden</b>!<small>1 Uhr + 12 = 13 Uhr • 5 Uhr + 12 = 17 Uhr</small></p></div>
                    <ul className="hours-table">{Array.from({ length: 12 }, (_, i) => <li key={i}><span><Sun aria-hidden /> {i + 1} Uhr</span><span><Moon aria-hidden /> {i === 11 ? '24 / 0' : i + 13} Uhr</span></li>)}</ul>
                    <button type="button" className="btn btn-primary btn-wide" onClick={() => setHelp(false)}>Verstanden!</button>
                </Modal>}
            </AnimatePresence>
            <RewardCelebration show={reward !== null} reward={reward} onClose={() => navigate('/')} />
        </div>
    );
};

export default ClockPracticeDualView;
