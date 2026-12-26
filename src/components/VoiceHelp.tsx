import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { addTexts } from '../i18n/language';
import settingsTexts from '../i18n/texts/settings.json';
import { Both, Hint } from '../i18n/Translation';
import { askForMicrophone } from '../speech/listener';
import { NEXT } from '../speech/messages';
import { canHear, checkSpeech, loadSpeech, MEGABYTES, setVoiceAnswers, showVoiceHelp, useSpeechStore } from '../speech/store';
import { useVoice } from '../speech/useVoice';
import { useComfort } from '../utils/comfort';
import { isParentHere } from '../utils/parents';
import Critter from '../world/Critter';
import Gate from './parents/Gate';
import SafariNote from './parents/SafariNote';
import Modal from './ui/Modal';
import VoiceKey from './ui/VoiceKey';

addTexts(settingsTexts);

const HOW = {
    answer: { title: 'Sag mir die Antwort!', text: 'Sag sie laut und auf Deutsch, zum Beispiel „zwölf“. Diese Wörter verstehe ich auch:', words: [['Ja', 'Ich habe dich richtig verstanden.'], ['Hilfe', 'Du möchtest einen Tipp.']] },
    read: { title: 'Lies mir vor!', text: 'Jedes Wort, das ich verstehe, wird grün. Dieses Wort verstehe ich auch:', words: [['Weiter', 'Ein Satz ist zu schwer, der nächste kommt.']] },
};

/** Shows the child what to say and leads a grown-up straight to the switch, without leaving the game */
const VoiceHelp = ({ kind }: { kind: keyof typeof HOW }) => {
    const calm = useComfort().calm;
    const { on, ready, percent, failed } = useSpeechStore();
    const [step, setStep] = useState<'how' | 'sum' | 'load'>(on ? 'load' : 'how');
    const able = canHear(), loading = percent !== null, done = step === 'load' && ready === true, how = HOW[kind];
    const close = () => showVoiceHelp(null);
    // The first word is said right here, so everybody sees that it works
    const voice = useVoice({ front: true, task: done ? NEXT : null, onAnswer: close });

    useEffect(() => {
        if (step !== 'load' || !able || loading || failed) return;
        if (ready === null) void checkSpeech(); else if (!ready) void loadSpeech();
    }, [step, able, loading, failed, ready]);

    const switchIt = () => {
        setStep('load');
        setVoiceAnswers(true);
        // The browser asks while the grown-up is still here
        void askForMicrophone();
    };
    return (
        <MotionConfig reducedMotion={calm ? 'always' : 'user'}>
            <Modal label="Mit der Stimme antworten" onClose={close} front>
                <div className="break-fox"><Critter kind="fox" mood="happy" pose="wave" /></div>
                {step === 'how' && <>
                    <h2>{how.title}<Hint of={how.title} /></h2>
                    <p className="modal-sub">{how.text}<Hint of={how.text} /></p>
                    <ul className="say-list">{how.words.map(([word, means]) => <li key={word}><strong>„{word}“</strong><span>{means}<Hint of={means} /></span></li>)}</ul>
                    <p className="modal-sub"><Both>Ein Erwachsener schaltet das Mikrofon einmal ein.</Both></p>
                    <button type="button" className="btn btn-primary btn-wide" onClick={() => { if (isParentHere()) switchIt(); else setStep('sum'); }}><span><Both>Einschalten</Both></span></button>
                </>}
                {step === 'sum' && <Gate title="Das macht ein Erwachsener." onPass={switchIt} />}
                {step === 'load' && !done && <>
                    <h2><Both>Ich lerne gerade zuhören.</Both></h2>
                    <p className="modal-sub"><Both>{!able ? 'Die App wird noch auf diesem Gerät gespeichert. Das dauert meist nur eine Minute, dann geht es hier von selbst weiter.' : failed ? 'Nicht alles wurde geladen. Internet und freien Speicher prüfen.' : `Einmal ${MEGABYTES} MB, danach geht es auch ohne Internet. Was gesprochen wird, bleibt auf diesem Gerät.`}</Both></p>
                    {loading && <div className="gh-bar" role="progressbar" aria-label="Spracherkennung laden" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>}
                    {failed && !loading && <button type="button" className="btn btn-primary btn-wide" onClick={() => { void loadSpeech(); }}><span><Both>Laden</Both></span></button>}
                    <button type="button" className="btn btn-wide" onClick={close}><span><Both>Weiterspielen</Both></span></button>
                </>}
                {done && <>
                    {!voice?.problem && <h2>Fertig! Jetzt höre ich dir zu.<Hint of="Fertig! Jetzt höre ich dir zu." /></h2>}
                    <VoiceKey voice={voice} ask="Sag „Weiter“." />
                    {voice?.problem === 'blocked' && <p className="panel-note"><Both>Das Mikrofon ist gesperrt. In den Einstellungen des Browsers kann man es für diese Seite erlauben.</Both></p>}
                    <button type="button" className="btn btn-primary btn-wide" onClick={close}>Weiter</button>
                </>}
                {step === 'load' && <SafariNote />}
            </Modal>
        </MotionConfig>
    );
};
export default VoiceHelp;
