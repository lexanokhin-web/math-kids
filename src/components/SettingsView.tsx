import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Grid2x2, Keyboard } from 'lucide-react';
import { colorSchemes } from '../utils/theme';
import { storageWorks } from '../utils/storageGuard';
import { LANGUAGES, setLanguage, useTranslation } from '../i18n/language';
import { Both } from '../i18n/Translation';
import { GoalPanel, LookPanel, SoundPanel } from './settings/ComfortPanels';
import Setting from './settings/Setting';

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

const SettingsView = ({ themeId, onThemeChange }: SettingsViewProps) => {
    const { lang } = useTranslation();
    const [inputMode, setInputMode] = useState(() => localStorage.getItem('mathkids_input_mode') ?? 'choice');
    const [maxNumber, setMaxNumber] = useState(() => parseInt(localStorage.getItem('mathkids_difficulty') ?? '', 10) || 10);
    const [draft, setDraft] = useState(String(maxNumber));

    const saveMaxNumber = (value: number) => {
        const safe = Math.min(MAX, Math.max(MIN, Math.round(value) || MIN));
        setMaxNumber(safe);
        setDraft(String(safe));
        localStorage.setItem('mathkids_difficulty', String(safe));
    };

    const chooseInput = (mode: 'choice' | 'manual') => {
        setInputMode(mode);
        localStorage.setItem('mathkids_input_mode', mode);
    };

    return (
        <div className="page page-cols">
            <h1 className="page-h1">Optionen</h1>

            {!storageWorks && <p className="panel panel-info" role="alert"><Both>Dieser Browser merkt sich nichts. Math Kids am besten in einem normalen Fenster öffnen, nicht im privaten.</Both></p>}

            <Setting title="Sprache" desc="In dieser Sprache siehst du Übersetzungen und Hilfe.">
                <div className="pick-row" role="group" aria-label="Sprache">
                    {LANGUAGES.map(l => (
                        <button key={l.id} type="button" lang={l.id} className="pick" aria-pressed={lang === l.id} onClick={() => setLanguage(l.id)}>
                            {l.name}
                        </button>
                    ))}
                </div>
            </Setting>

            <GoalPanel />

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

            <SoundPanel />

            <LookPanel />

            <Setting title="Farbe">
                <div className="swatches" role="group" aria-label="Farbe">
                    {colorSchemes.map(scheme => (
                        <button key={scheme.id} type="button" className="swatch" aria-pressed={themeId === scheme.id} onClick={() => onThemeChange(scheme.id)}>
                            <span className="swatch-dot" style={{ background: scheme.sky }}>
                                {themeId === scheme.id && <Check aria-hidden />}
                            </span>
                            {scheme.name}
                        </button>
                    ))}
                </div>
            </Setting>

            <Link to="/eltern" className="panel panel-link">
                <span className="panel-emoji" aria-hidden>🔑</span>
                <span>
                    <strong><Both>Für Eltern</Both></strong>
                    <small><Both>Antworten mit der Stimme, Spielstand sichern oder übertragen, Pausen, Vorlesen ohne Internet</Both></small>
                </span>
                <ArrowRight aria-hidden />
            </Link>
        </div>
    );
};

export default SettingsView;
