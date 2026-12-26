import { useEffect, useState } from 'react';
import { Check, Download, MonitorDown, Trash2, X } from 'lucide-react';
import { hasVoice, type VoiceLang } from '../../audio/player';
import SIZES from '../../audio/index/sizes.json';
import { LANGUAGES, useTranslation } from '../../i18n/language';
import { Both } from '../../i18n/Translation';
import { loadAllHelp } from '../../quiz/loadSet';
import { BREAKS, getBreak, setBreak } from '../../utils/breaks';
import { install, useInstall } from '../../utils/install';
import { canStoreVoices, checkVoices, deleteVoices, loadVoices, stopVoices, useOfflineVoices } from '../../utils/offlineVoices';
import Setting from '../settings/Setting';

const nameOf = (lang: VoiceLang) => (lang === 'de' ? 'Deutsch' : LANGUAGES.find(l => l.id === lang)!.name);

export const VoicesPanel = () => {
    const { lang } = useTranslation();
    const { job, ready, failed } = useOfflineVoices();
    const langs: VoiceLang[] = lang !== 'de' && hasVoice(lang) ? ['de', lang] : ['de'];
    const key = langs.join();
    useEffect(() => { void checkVoices(key.split(',') as VoiceLang[]); }, [key]);
    if (!canStoreVoices()) return null;
    return (
        <Setting both title="Vorlesen ohne Internet" desc="Die Stimmen auf dieses Gerät laden, am besten mit WLAN.">
            <ul className="voice-list">
                {langs.map(l => {
                    const mine = job?.lang === l ? job : null;
                    return (
                        <li key={l}>
                            <span>
                                <strong>{nameOf(l)}</strong>
                                <small>{mine ? `${Math.floor((mine.done / mine.total) * 100)} %` : `${SIZES[l]} MB`}</small>
                            </span>
                            {mine
                                ? <button type="button" className="btn" onClick={stopVoices}><X aria-hidden /><span><Both>Anhalten</Both></span></button>
                                : ready.includes(l)
                                    ? <><Check className="voice-ready" aria-label="Geladen" /><button type="button" className="btn" onClick={() => { void deleteVoices(l); }}><Trash2 aria-hidden /><span><Both>Löschen</Both></span></button></>
                                    : <button type="button" className="btn" disabled={!!job} onClick={() => { void loadVoices(l); void loadAllHelp(lang); }}><Download aria-hidden /><span><Both>Laden</Both></span></button>}
                            {mine && <span className="gh-bar" role="progressbar" aria-label={`${nameOf(l)} laden`} aria-valuemin={0} aria-valuemax={mine.total} aria-valuenow={mine.done}><span style={{ width: `${(mine.done / mine.total) * 100}%` }} /></span>}
                        </li>
                    );
                })}
            </ul>
            {failed && <p className="panel-note" role="status"><Both>Nicht alles wurde geladen. Internet und freien Speicher prüfen.</Both></p>}
        </Setting>
    );
};

export const InstallPanel = () => {
    const way = useInstall();
    if (!way) return null;
    return (
        <Setting both title="Als App installieren" desc="Math Kids bekommt ein eigenes Symbol und startet auch ohne Internet.">
            {way === 'button'
                ? <div className="btn-pair"><button type="button" className="btn btn-primary" onClick={() => { void install(); }}><MonitorDown aria-hidden /><span><Both>Installieren</Both></span></button></div>
                : <p className="panel-note"><Both>In Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“ tippen. Nur so bleibt der Spielstand auch nach einer langen Pause erhalten.</Both></p>}
        </Setting>
    );
};

export const BreakPanel = () => {
    const [minutes, setMinutes] = useState(getBreak);
    return (
        <Setting both title="Pause" desc="Nach so vielen Minuten schlägt Foxi zwischen zwei Spielen eine Pause vor.">
            <div className="segmented segmented-wide" role="group" aria-label="Pause">
                {BREAKS.map(m => (
                    <button key={m} type="button" aria-pressed={minutes === m} aria-label={m ? `${m} Minuten` : 'Aus'} onClick={() => { setBreak(m); setMinutes(m); }}>{m || 'Aus'}</button>
                ))}
            </div>
        </Setting>
    );
};

declare const __BUILT__: string;

export const AboutPanel = () => (
    <Setting both title="Über die App" desc="Keine Werbung, keine Anmeldung, keine Käufe. Der Spielstand bleibt auf diesem Gerät.">
        <p className="about"><img src="/images/foxi/app-icon.webp" alt="" width={64} height={64} /><span><strong>Math Kids</strong><small>Version vom {__BUILT__.split('-').reverse().join('.')}</small></span></p>
    </Setting>
);
