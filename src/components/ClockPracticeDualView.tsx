import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { CircleQuestionMark, Moon, Palette, Sun, Volume2 } from 'lucide-react';
import { trackGeneralGame, rewardOf } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import { readClockPrefs, saveColored } from '../utils/clock';
import { getSmartGermanTime } from '../utils/germanTime';
import { rnd, roundOf, type Memory } from '../quiz/core';
import { FEW, memoryOf } from '../quiz/memory';
import Critter from '../world/Critter';
import RewardCelebration, { type Reward } from './RewardCelebration';
import Ask from './ui/Ask';
import { Hint } from '../i18n/Translation';
import Clock from './ui/Clock';
import GameHeader from './ui/GameHeader';
import Modal from './ui/Modal';
import Numpad from './ui/Numpad';

type PracticeMode = 'dualTime' | 'drawHand';

interface DualTimeProblem {
    hour12: number;        // 1 to 12 (e.g. 5)
    hour24: number;        // 13 to 24 (e.g. 17, or 24 for 12)
    minute: number;
    key: string;
    twin: string;
}

interface DrawHandProblem {
    targetHourDisplay: number; // e.g. 18 (or 11, 9, 4, 21, 2, 14)
    expectedHour12: number;    // e.g. 6 (or 11, 9, 4, 9, 2, 2)
    /** The clock is wanted so many hours after this one */
    start: number;
    later: number;
    key: string;
    twin: string;
}

/** Full hours most of the time, sometimes with minutes: then only the hours are asked for */
const generateDualTimeProblem = (): DualTimeProblem => {
    const hour12 = rnd(1, 12), minute = Math.random() < 0.5 ? 0 : rnd(1, 11) * 5;
    // 1 -> 13, 2 -> 14, ..., 12 -> 24, but 12:30 at night is 0:30
    const hour24 = hour12 === 12 ? (minute ? 0 : 24) : hour12 + 12;
    return { hour12, hour24, minute, key: `${hour12}:${minute}`, twin: `${hour12}:${minute}` };
};

/** Morning and afternoon hours mixed, as in the textbook. Sometimes some hours later. */
const generateDrawHandProblem = (): DrawHandProblem => {
    const start = rnd(1, 24), later = Math.random() < 0.5 ? 0 : rnd(1, 4), end = ((start + later - 1) % 24) + 1;
    return { start, later, targetHourDisplay: end, expectedHour12: ((end - 1) % 12) + 1, key: `h${start}+${later}`, twin: `h${end}` };
};
const newDual = (memory: Memory) => roundOf(generateDualTimeProblem, 10, memory);
const newDraw = (memory: Memory) => roundOf(generateDrawHandProblem, 10, memory);

const ClockPracticeDualView = () => {
    const navigate = useNavigate();
    const { later, stop } = useLater();
    // Two times for one clock, or putting the hour hand in place
    const [mode, setMode] = useState<PracticeMode>('dualTime');
    const [colored, setColored] = useState(() => readClockPrefs().colored);
    const [round, setRound] = useState(1);
    const [memory] = useState(() => memoryOf('clockDual', FEW));
    const [duals, setDuals] = useState(() => newDual(memory));
    const [draws, setDraws] = useState(() => newDraw(memory));
    const dual = duals[round - 1], draw = draws[round - 1];
    const wanted = draw.later ? `${draw.later} ${draw.later === 1 ? 'Stunde' : 'Stunden'} nach ${draw.start} Uhr` : `${draw.start} Uhr`;
    const [dayInput, setDayInput] = useState('');
    const [nightInput, setNightInput] = useState('');
    const [slot, setSlot] = useState<'day' | 'night'>('day');
    const [hand, setHand] = useState<number | null>(null);
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [help, setHelp] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);

    const clear = () => {
        stop();
        setDayInput(''); setNightInput(''); setSlot('day'); setHand(null); setFeedback(null);
    };
    const changeMode = (m: PracticeMode) => { setMode(m); setRound(1); clear(); if (m === 'dualTime') setDuals(newDual(memory)); else setDraws(newDraw(memory)); };
    const toggleColors = () => { saveColored(!colored); setColored(!colored); };

    const right = (say: string) => {
        soundManager.playCorrect();
        setFeedback('correct');
        memory.add((mode === 'dualTime' ? dual : draw).key);
        speakGerman(say);
        // Only a finished round counts as a game
        if (round >= 10) {
            const won = rewardOf(trackGeneralGame('clockDual', 40, false));
            later(() => setReward(won), 1300);
        } else later(() => { setRound(round + 1); clear(); }, 1500);
    };
    const wrong = () => {
        soundManager.playIncorrect();
        setFeedback('incorrect');
        later(() => { setFeedback(null); setHand(null); }, 750);
    };

    // A third digit starts the number again
    const digit = (d: string) => {
        if (feedback) return;
        soundManager.playClick();
        (slot === 'day' ? setDayInput : setNightInput)(v => (v.length < 2 ? v + d : d));
    };
    const erase = () => { if (feedback) return; soundManager.playClick(); (slot === 'day' ? setDayInput : setNightInput)(v => v.slice(0, -1)); };
    const submit = () => {
        if (feedback || reward) return;
        if (!dayInput || !nightInput) { setSlot(dayInput ? 'night' : 'day'); return; }
        // 12 o'clock at night may be written as 24 or 0
        const night = Number(nightInput), nightOk = dual.hour12 === 12 && !dual.minute ? night === 24 || night === 0 : night === dual.hour24;
        if (Number(dayInput) === dual.hour12 && nightOk) right(dual.minute ? getSmartGermanTime(dual.hour12, dual.minute).spokenText : `Richtig! ${dual.hour12} Uhr und ${dual.hour24} Uhr.`); else wrong();
    };
    const pickHour = (h: number) => {
        if (feedback || reward) return;
        setHand(h);
        if (h === draw.expectedHour12) right(`Super! ${draw.targetHourDisplay} Uhr zeigt auf die ${h}.`); else wrong();
    };

    const line = (value: string, name: 'day' | 'night', label: string) => (
        <button type="button" className={`time-line ${feedback === 'correct' ? 'is-right' : feedback ? 'is-wrong' : ''}`} aria-pressed={slot === name} aria-label={`${label}: ${value || 'leer'} Uhr`} onClick={() => setSlot(name)}>
            {name === 'day' ? <Sun aria-hidden /> : <Moon aria-hidden />}<small>{label}</small><b>{value || '--'}</b> Uhr{dual.minute ? ` ${dual.minute}` : ''}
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
                        <h2 className="play-q">Stelle den kurzen Zeiger auf:</h2>
                        <p className="clock-says"><strong>{wanted}</strong> {!draw.later && <button type="button" className="icon-btn" onClick={() => speakGerman(`Stelle die Uhr auf ${draw.start} Uhr`)} aria-label="Aufgabe vorlesen"><Volume2 aria-hidden /></button>}{draw.later > 0 && <Hint of={wanted} />}</p>
                    </Ask>}
                {mode === 'dualTime'
                    ? <><Clock hour={dual.hour12} minute={dual.minute} colored={colored} /><div className="time-lines">{line(dayInput, 'day', 'Vormittag')}{line(nightInput, 'night', 'Nachmittag')}</div></>
                    : <><Clock hour={hand} minute={0} colored={colored} onPick={pickHour} /><p className="note-line">Tippe auf die <b>Zahl</b>, auf die der kurze Zeiger zeigen soll!</p></>}
            </div>
            {mode === 'dualTime' && <Numpad onDigit={digit} onErase={erase} onMove={on => setSlot(on ? 'night' : 'day')} onSubmit={submit} ready={Boolean(dayInput || nightInput) && !feedback} paused={Boolean(reward) || help} />}

            <AnimatePresence>
                {help && <Modal label="1 Uhr und 13 Uhr" onClose={() => setHelp(false)}>
                    <h2>1 Uhr und 13 Uhr</h2>
                    <div className="tip-friend"><Critter kind="frog" mood="happy" /><p>Am Nachmittag zählen wir einfach <b>12 Stunden</b> dazu!<small>1 Uhr + 12 = 13 Uhr • 5 Uhr + 12 = 17 Uhr</small></p></div>
                    <ul className="hours-table">{Array.from({ length: 12 }, (_, i) => <li key={i}><span><Sun aria-hidden /> {i + 1} Uhr</span><span><Moon aria-hidden /> {i === 11 ? '24 / 0' : i + 13} Uhr</span></li>)}</ul>
                    <button type="button" className="btn btn-primary btn-wide" onClick={() => setHelp(false)}>Verstanden!</button>
                </Modal>}
            </AnimatePresence>
            <RewardCelebration show={reward !== null} reward={reward} onClose={() => navigate('/')} />
        </div>
    );
};

export default ClockPracticeDualView;
