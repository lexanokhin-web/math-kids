import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { CircleQuestionMark, Grid2x2, Keyboard, Palette, Volume2 } from 'lucide-react';
import { trackGeneralGame, loadProgress, rewardOf, setGameLevel } from '../utils/progressManager';
import { useLater } from '../utils/useLater';
import { getSmartGermanTime, type GermanTimeInfo } from '../utils/germanTime';
import { soundManager } from '../utils/soundManager';
import { speakGerman } from '../utils/germanSpeech';
import { askTime, dayTime, formatTime, newShift, readClockPrefs, saveColored, saveUse24, shiftedHour } from '../utils/clock';
import { roundOf, type Memory } from '../quiz/core';
import { FEW, memoryOf } from '../quiz/memory';
import { Hint } from '../i18n/Translation';
import RewardCelebration, { type Reward } from './RewardCelebration';
import LevelSelectionOverlay from './LevelSelectionOverlay';
import ClockHelp from './ClockHelp';
import Ask from './ui/Ask';
import Clock from './ui/Clock';
import GameHeader from './ui/GameHeader';
import Numpad from './ui/Numpad';

interface ClockProblem {
    hour24: number;      // 0 to 23
    hour12: number;      // 1 to 12
    minute: number;      // 0 to 59
    targetDigital: string; // "15:30"
    germanTime: GermanTimeInfo;
    options: string[];
    /** Hours between the clock and the time that is asked for */
    shift: number;
    shown24: number;
    shown12: number;
    key: string;
    twin: string;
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

    // The easy levels have few times, so the child also goes on or back from the time on the clock
    const shift = level === 3 ? 0 : newShift(), shown24 = shiftedHour(hour24, -shift, use24Hour), shownDigital = formatTime(shown24, minute);
    const wrong = [...wrongOptions];
    if (shift && !wrong.includes(shownDigital)) wrong[0] = shownDigital;
    const options = [...wrong, targetDigital];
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
        options,
        shift,
        shown24,
        shown12: shown24 % 12 === 0 ? 12 : shown24 % 12,
        key: `${targetDigital}${shift}`,
        twin: targetDigital
    };
};
const newRound = (level: number, use24Hour: boolean, memory: Memory) => roundOf(() => generateClockProblem(level, use24Hour), 10, memory);

const ClockGameView = () => {
    const navigate = useNavigate();
    const { later, stop } = useLater();
    const [level, setLevel] = useState(() => loadProgress().clockLevel || 1);
    const [picking, setPicking] = useState(false);
    const [prefs, setPrefs] = useState(readClockPrefs);
    const { use24, colored } = prefs;
    const [memory] = useState(() => memoryOf('clock', FEW));
    const [problems, setProblems] = useState(() => newRound(level, use24, memory));
    const [round, setRound] = useState(1);
    const problem = problems[round - 1];
    const [typing, setTyping] = useState(true);
    const [hours, setHours] = useState('');
    const [minutes, setMinutes] = useState('');
    const [field, setField] = useState<'hours' | 'minutes'>('hours');
    const [picked, setPicked] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [help, setHelp] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);

    const clear = () => {
        stop();
        setHours(''); setMinutes(''); setField('hours'); setPicked(null); setFeedback(null);
    };
    const load = (l: number, full: boolean) => { clear(); setProblems(newRound(l, full, memory)); };

    const toggle24 = () => { saveUse24(!use24); setPrefs({ ...prefs, use24: !use24 }); load(level, !use24); };
    const toggleColors = () => { saveColored(!colored); setPrefs({ ...prefs, colored: !colored }); };
    const chooseLevel = (l: number) => { setLevel(l); setGameLevel('clock', l); setPicking(false); setRound(1); load(l, use24); };
    const speak = () => { speakGerman(problem.germanTime.spokenText); };
    const solved = feedback === 'correct';

    const answer = (time: string) => {
        if (feedback !== null || reward) return;
        const [h, m] = time.split(':').map(Number), [th, tm] = problem.targetDigital.split(':').map(Number);
        setPicked(time);
        if (m !== tm || (use24 ? h !== th : h % 12 !== th % 12)) {
            soundManager.playIncorrect();
            setFeedback('incorrect');
            later(() => { setFeedback(null); setPicked(null); }, 800);
            return;
        }
        soundManager.playCorrect();
        setFeedback('correct');
        memory.add(problem.key);
        speak();
        if (round >= 10) {
            const won = rewardOf(trackGeneralGame('clock', 25));
            later(() => setReward(won), 1600);
        } else later(() => { setRound(round + 1); clear(); }, 2200);
    };

    const digit = (d: string) => {
        if (solved) return;
        soundManager.playClick();
        if (field === 'hours') {
            const next = hours.length >= 2 ? d : hours + d, num = Number(next), max = use24 ? 23 : 12;
            if (num > max) {
                // 2 and then 5: there is no hour 25, so the 5 already belongs to the minutes
                if (minutes) setHours(d);
                else { setMinutes(d); setField('minutes'); }
                return;
            }
            setHours(next);
            if (next.length === 2 || num >= (use24 ? 3 : 2)) setField('minutes');
        } else {
            const next = minutes.length >= 2 ? d : minutes + d;
            if (Number(next) < 60) setMinutes(next);
        }
    };
    const erase = () => {
        if (solved) return;
        soundManager.playClick();
        if (field === 'hours') setHours(v => v.slice(0, -1));
        else if (minutes) setMinutes(v => v.slice(0, -1));
        else setField('hours');
    };

    const day = dayTime(problem.shown24);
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
                <button type="button" className="tool-btn" onClick={toggle24} aria-pressed={use24} disabled={solved} aria-label="24 Stunden">24 h</button>
                <button type="button" className="tool-btn" onClick={toggleColors} aria-pressed={colored} aria-label="Farbige Zeiger"><Palette aria-hidden /></button>
                <button type="button" className="tool-btn" onClick={() => setHelp(true)} aria-label="Hilfe"><CircleQuestionMark aria-hidden /></button>
            </GameHeader>

            <div className="play-stage">
                <Ask>
                    {solved
                        ? <p className="clock-says"><strong>{problem.germanTime.colloquialRule}</strong> {problem.germanTime.formal24} <button type="button" className="icon-btn" onClick={speak} aria-label="Nochmal auf Deutsch anhören"><Volume2 aria-hidden /></button></p>
                        : <><h2 className="play-q">{askTime(problem.shift)}</h2>{problem.shift !== 0 && <Hint of={askTime(problem.shift)} />}<p className="ask-says"><span aria-hidden>{day.icon}</span> {day.name}{use24 && ` (${problem.shown24 >= 12 ? '12:00 – 23:59' : '00:00 – 11:59'})`}<Hint of={day.name} /></p></>}
                </Ask>
                <Clock hour={problem.shown12} minute={problem.minute} time={day.key} colored={colored} minutes={level > 1} afternoon={use24} mark={problem.shown24} />
                {typing && <div className="time-slots">{slot(hours, 'hours', 'Stunde')}<b aria-hidden>:</b>{slot(minutes, 'minutes', 'Minute')}</div>}
            </div>

            {typing
                ? <Numpad onDigit={digit} onErase={erase} onMove={on => setField(on ? 'minutes' : 'hours')} onSubmit={() => answer(formatTime(Number(hours), Number(minutes)))} ready={Boolean(hours && minutes) && !feedback} paused={Boolean(reward) || picking || help} />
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
