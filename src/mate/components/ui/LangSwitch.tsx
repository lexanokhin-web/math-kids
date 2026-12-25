import { useGameStore } from '../../store/useGameStore';
import { useLocalization } from '../../hooks/useLocalization';

/** The olympiad can be played in German or in Russian */
const LangSwitch = () => {
    const setLanguage = useGameStore(s => s.setLanguage);
    const { lang } = useLocalization();
    return (
        <div className="segmented" role="group" aria-label="Sprache">
            <button type="button" lang="de" aria-pressed={lang === 'de'} onClick={() => setLanguage('de')}>Deutsch</button>
            <button type="button" lang="ru" aria-pressed={lang === 'ru'} onClick={() => setLanguage('ru')}>Русский</button>
        </div>
    );
};
export default LangSwitch;
