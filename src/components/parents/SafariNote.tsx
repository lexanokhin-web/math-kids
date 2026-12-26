import { Both } from '../../i18n/Translation';
import { useInstall } from '../../utils/install';

/** Other browsers offer to remember the microphone when they ask for it */
const SafariNote = () => useInstall() === 'safari' && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent) && (
    <p className="panel-note"><Both>Safari fragt bei jedem Besuch nach dem Mikrofon. So hört das auf: auf das Zeichen neben der Adresse tippen („AA“), dann „Website-Einstellungen“, „Mikrofon“ und „Erlauben“.</Both></p>
);
export default SafariNote;
