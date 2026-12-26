import { useEffect, useState } from 'react';
import { Check, Download, Trash2, X } from 'lucide-react';
import { Both } from '../../i18n/Translation';
import { askForMicrophone, type Problem } from '../../speech/listener';
import { canHear, checkSpeech, couldHear, deleteSpeech, loadSpeech, MEGABYTES, setVoiceAnswers, setVoiceAuto, setVoiceMenu, stopSpeechLoad, useSpeechStore } from '../../speech/store';
import Setting from '../settings/Setting';
import SafariNote from './SafariNote';

const TITLE = 'Antworten mit der Stimme', NAME = 'Spracherkennung';

/** Off until a grown-up wants it: it needs the microphone and a download */
export const VoiceAnswersPanel = () => {
    const { on, menu, auto, ready, old, percent, failed } = useSpeechStore();
    const [problem, setProblem] = useState<Problem | null>(null);
    useEffect(() => { void checkSpeech(); }, []);
    if (!canHear()) return (
        <Setting both title={TITLE} desc={couldHear()
            ? 'Die App wird noch auf diesem Gerät gespeichert. Das dauert meist nur eine Minute, dann geht es hier von selbst weiter.'
            : 'In diesem Browser geht das nicht. Auf iPhone und iPad braucht es Safari ab Version 16.4, sonst Chrome, Edge oder Firefox.'}
        />
    );
    const loading = percent !== null;
    const toggle = () => {
        setVoiceAnswers(!on);
        setProblem(null);
        if (on) { stopSpeechLoad(); return; }
        if (!ready) void loadSpeech();
        void askForMicrophone().then(setProblem);
    };
    const toggleMenu = () => {
        setVoiceMenu(!menu);
        setProblem(null);
        if (!menu) void askForMicrophone().then(setProblem);
    };
    return (
        <Setting both title={TITLE} desc="Das Kind spricht die Antwort, die Tasten bleiben. Für Rechnen, Quiz und lautes Lesen. „Ja“ bestätigt eine Antwort, „Hilfe“ bringt einen Tipp.">
            <button type="button" className="switch-row" role="switch" aria-checked={on} onClick={toggle}>
                <span><Both>Mikrofon in den Spielen</Both></span>
                <span className="switch" aria-hidden />
            </button>
            <p className="panel-note"><Both>Dafür braucht die App das Mikrofon und lädt einmal die Spracherkennung. Danach geht es auch ohne Internet. Was gesprochen wird, bleibt auf diesem Gerät und wird nicht gespeichert.</Both></p>
            {(on || ready) && (
                <ul className="voice-list">
                    <li>
                        <span><strong>{loading ? `${percent} %` : `${MEGABYTES} MB`}</strong><small><Both>{NAME}</Both></small></span>
                        {loading
                            ? <button type="button" className="btn" onClick={stopSpeechLoad}><X aria-hidden /><span><Both>Anhalten</Both></span></button>
                            : ready
                                ? <><Check className="voice-ready" aria-label="Geladen" /><button type="button" className="btn" onClick={() => { void deleteSpeech(); }}><Trash2 aria-hidden /><span><Both>Löschen</Both></span></button></>
                                : <button type="button" className="btn" onClick={() => { void loadSpeech(); }}><Download aria-hidden /><span><Both>Laden</Both></span></button>}
                        {old && !loading && <button type="button" className="btn btn-wide" onClick={() => { void loadSpeech(); }}><Download aria-hidden /><span><Both>Neue Wörter laden</Both></span></button>}
                        {loading && <span className="gh-bar" role="progressbar" aria-label={`${NAME} laden`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></span>}
                    </li>
                </ul>
            )}
            {on && <>
                <p className="panel-note"><Both>In diesen Spielen geht das Mikrofon von selbst an. Die Taste mit dem Mikrofon schaltet es aus.</Both></p>
                <SafariNote />
                <button type="button" className="switch-row" role="switch" aria-checked={auto} onClick={() => setVoiceAuto(!auto)}>
                    <span><Both>Von selbst zur nächsten Aufgabe</Both></span>
                    <span className="switch" aria-hidden />
                </button>
                <p className="panel-note"><Both>Nach einer gesprochenen Antwort kommt nach einer kurzen Pause die nächste Aufgabe. Ist das aus, sagt das Kind „Weiter“. Wer den Bildschirm berührt, hält die Pause an.</Both></p>
                <button type="button" className="switch-row" role="switch" aria-checked={menu} onClick={toggleMenu}>
                    <span><Both>Mikrofon auch im Menü</Both></span>
                    <span className="switch" aria-hidden />
                </button>
                <p className="panel-note"><Both>Das Kind sagt, was es spielen möchte, und kommt mit „Zurück“ wieder ins Menü. Mit „Runter“ und „Hoch“ bewegt sich die Seite. Spiele mit dem Mikrofon-Zeichen gehen ganz ohne Tippen.</Both></p>
                <p className="panel-note"><Both>Das Mikrofon geht dafür von selbst an, sobald die App offen ist. Fragt der Browser danach, bitte dauerhaft erlauben, nicht nur für dieses Mal.</Both></p>
            </>}
            {failed && <p className="panel-note" role="status"><Both>Nicht alles wurde geladen. Internet und freien Speicher prüfen.</Both></p>}
            {on && problem && <p className="panel-note" role="status"><Both>{problem === 'blocked' ? 'Das Mikrofon ist gesperrt. In den Einstellungen des Browsers kann man es für diese Seite erlauben.' : 'Kein Mikrofon gefunden.'}</Both></p>}
        </Setting>
    );
};
