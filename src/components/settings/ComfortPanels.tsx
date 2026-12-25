import { useState } from 'react';
import { PersonWalking, Rabbit, Turtle, Volume1, Volume2 } from 'lucide-react';
import { setComfort, TEXT_SIZES, useComfort, VOICE_SPEEDS } from '../../utils/comfort';
import { DAILY_GOALS, getDailyGoal, setDailyGoal } from '../../utils/progressStore';
import { soundManager } from '../../utils/soundManager';
import { speakGerman } from '../../utils/germanSpeech';
import { Both } from '../../i18n/Translation';
import Setting from './Setting';

export const GoalPanel = () => {
    const [goal, setGoal] = useState(getDailyGoal);
    return (
        <Setting title="Tagesziel" desc="So viele Sterne möchtest du an einem Tag sammeln.">
            <div className="segmented segmented-wide" role="group" aria-label="Tagesziel">
                {DAILY_GOALS.map(stars => (
                    <button key={stars} type="button" aria-pressed={goal === stars} aria-label={`${stars} Sterne`} onClick={() => { setDailyGoal(stars); setGoal(stars); }}>
                        {stars} ⭐
                    </button>
                ))}
            </div>
        </Setting>
    );
};

/** Has a recording, so the setting is heard as it sounds in the games */
const SAMPLE = 'Der Hund bellt laut.';
/** iPhones and iPads leave the volume of recordings to the buttons on the device */
const voiceHasVolume = (() => { const probe = new Audio(); probe.volume = 0.5; return probe.volume === 0.5; })();

const SPEEDS = [
    { value: VOICE_SPEEDS[0], label: 'Langsam', Icon: Turtle },
    { value: VOICE_SPEEDS[1], label: 'Normal', Icon: PersonWalking },
    { value: VOICE_SPEEDS[2], label: 'Schnell', Icon: Rabbit },
];

export const SoundPanel = () => {
    const { speed, volume } = useComfort();
    const [sound, setSound] = useState(() => soundManager.isEnabled());
    const listen = () => speakGerman(SAMPLE);
    const toggleSound = () => {
        soundManager.setEnabled(!sound);
        setSound(!sound);
        if (!sound) soundManager.playCorrect();
    };
    return (
        <Setting title="Ton und Stimme">
            <button type="button" className="switch-row" role="switch" aria-checked={sound} onClick={toggleSound}>
                <span><Both>Töne bei richtigen und falschen Antworten</Both></span>
                <span className="switch" aria-hidden />
            </button>
            <label className="setting-line">
                <span><Both>{voiceHasVolume ? 'Lautstärke' : 'Lautstärke der Töne'}</Both></span>
                <span className="range">
                    <Volume1 aria-hidden />
                    <input
                        type="range"
                        min={0}
                        max={100}
                        step={10}
                        value={volume}
                        style={{ backgroundSize: `${volume}% 100%` }}
                        onChange={e => setComfort({ volume: Number(e.target.value) })}
                        // One sound at the end, not one for every step
                        onPointerUp={() => soundManager.playCorrect()}
                        onKeyUp={e => { if (e.key.startsWith('Arrow')) soundManager.playCorrect(); }}
                    />
                    <Volume2 aria-hidden />
                </span>
            </label>
            <div className="setting-line">
                <span id="voice-speed"><Both>So schnell wird vorgelesen</Both></span>
                <div className="segmented segmented-wide speeds" role="group" aria-labelledby="voice-speed">
                    {SPEEDS.map(({ value, label, Icon }) => (
                        <button key={value} type="button" aria-pressed={speed === value} onClick={() => { setComfort({ speed: value }); listen(); }}>
                            <Icon aria-hidden /> {label}
                        </button>
                    ))}
                </div>
            </div>
        </Setting>
    );
};

const SIZE_NAMES = ['Normal', 'Groß', 'Sehr groß'];
/** Then nothing moves anyway and there is nothing to choose */
const deviceIsCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const LookPanel = () => {
    const { text, calm } = useComfort();
    return (
        <Setting title="Anzeige">
            <div className="setting-line">
                <span id="text-size"><Both>So groß sind die Buchstaben</Both></span>
                <div className="segmented segmented-wide text-sizes" role="group" aria-labelledby="text-size">
                    {TEXT_SIZES.map((size, i) => (
                        <button key={size} type="button" aria-pressed={text === size} aria-label={SIZE_NAMES[i]} onClick={() => setComfort({ text: size })}>
                            <span aria-hidden style={{ fontSize: `${[1, 1.375, 1.75][i]}em` }}>A</span>
                        </button>
                    ))}
                </div>
            </div>
            {!deviceIsCalm && (
                <button type="button" className="switch-row" role="switch" aria-checked={!calm} onClick={() => setComfort({ calm: !calm })}>
                    <span><Both>Figuren und Karten bewegen sich</Both></span>
                    <span className="switch" aria-hidden />
                </button>
            )}
        </Setting>
    );
};
