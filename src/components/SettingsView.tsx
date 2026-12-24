import { useState, type ReactNode } from 'react';
import { Check, Grid2x2, Keyboard } from 'lucide-react';
import { colorSchemes } from '../utils/theme';
import { soundManager } from '../utils/soundManager';

interface SettingsViewProps {
    themeId: string;
    onThemeChange: (id: string) => void;
}

const MIN = 5;
const MAX = 1000;
const PRESETS = [
    { value: 10, label: 'bis 10' },
    { value: 20, label: 'bis 20' },
    { value: 50, label: 'bis 50' },
    { value: 100, label: 'bis 100' },
    { value: 1000, label: 'bis 1000' },
];

const Setting = ({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) => (
    <section className="panel">
        <h2>{title}</h2>
        {desc && <p className="panel-desc">{desc}</p>}
        {children}
    </section>
);

const SettingsView = ({ themeId, onThemeChange }: SettingsViewProps) => {
    const [sound, setSound] = useState(() => soundManager.isEnabled());
    const [inputMode, setInputMode] = useState(() => localStorage.getItem('mathkids_input_mode') ?? 'choice');
    const [maxNumber, setMaxNumber] = useState(() => parseInt(localStorage.getItem('mathkids_difficulty') ?? '', 10) || 10);
    const [draft, setDraft] = useState(String(maxNumber));

    const saveMaxNumber = (value: number) => {
        const safe = Math.min(MAX, Math.max(MIN, Math.round(value) || MIN));
        setMaxNumber(safe);
        setDraft(String(safe));
        localStorage.setItem('mathkids_difficulty', String(safe));
    };

    const toggleSound = () => {
        soundManager.setEnabled(!sound);
        setSound(!sound);
        if (!sound) soundManager.playCorrect();
    };

    const chooseInput = (mode: 'choice' | 'manual') => {
        setInputMode(mode);
        localStorage.setItem('mathkids_input_mode', mode);
    };

    return (
        <div className="page">
            <h1 className="page-h1">Optionen</h1>

            <Setting title="Zahlenraum" desc="So groß werden die Zahlen bei Plus und Minus.">
                <div className="pick-row" role="group" aria-label="Zahlenraum">
                    {PRESETS.map(p => (
                        <button key={p.value} type="button" className="pick" aria-pressed={maxNumber === p.value} onClick={() => saveMaxNumber(p.value)}>
                            {p.label}
                        </button>
                    ))}
                </div>
                <label className="field">
                    Eigene Zahl ({MIN} bis {MAX})
                    <input
                        type="number"
                        inputMode="numeric"
                        min={MIN}
                        max={MAX}
                        value={draft}
                        onChange={e => setDraft(e.target.value)}
                        onBlur={() => saveMaxNumber(parseInt(draft, 10))}
                        onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()}
                    />
                </label>
            </Setting>

            <Setting title="Antworten" desc="Gilt für Plus und Minus.">
                <div className="segmented segmented-wide" role="group" aria-label="Antworten">
                    <button type="button" aria-pressed={inputMode === 'choice'} onClick={() => chooseInput('choice')}>
                        <Grid2x2 aria-hidden /> Aus 4 wählen
                    </button>
                    <button type="button" aria-pressed={inputMode === 'manual'} onClick={() => chooseInput('manual')}>
                        <Keyboard aria-hidden /> Selbst tippen
                    </button>
                </div>
            </Setting>

            <Setting title="Ton">
                <button type="button" className="switch-row" role="switch" aria-checked={sound} onClick={toggleSound}>
                    <span>Töne bei richtigen und falschen Antworten</span>
                    <span className="switch" aria-hidden />
                </button>
            </Setting>

            <Setting title="Farbe">
                <div className="swatches" role="group" aria-label="Farbe">
                    {colorSchemes.map(scheme => (
                        <button key={scheme.id} type="button" className="swatch" aria-pressed={themeId === scheme.id} onClick={() => onThemeChange(scheme.id)}>
                            <span className="swatch-dot" style={{ background: `linear-gradient(135deg, ${scheme.buttonColors[0]} 50%, ${scheme.buttonColors[2]} 50%)` }}>
                                {themeId === scheme.id && <Check aria-hidden />}
                            </span>
                            {scheme.name}
                        </button>
                    ))}
                </div>
            </Setting>
        </div>
    );
};

export default SettingsView;
