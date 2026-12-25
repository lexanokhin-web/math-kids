import { MotionConfig } from 'framer-motion';
import { useComfort } from '../utils/comfort';
import { Both } from '../i18n/Translation';
import { NEXT_FORMS, type Task } from '../speech/messages';
import { useMenuVoice, useVoice } from '../speech/useVoice';
import Critter from '../world/Critter';
import Modal from './ui/Modal';
import VoiceKey from './ui/VoiceKey';

const SPOKEN: Task = { kind: 'answers', forms: [['bis gleich', ...NEXT_FORMS]], right: 0 };

/** Foxi suggests a break. The time is chosen by the parents. */
const BreakReminder = ({ onClose }: { onClose: () => void }) => {
    const calm = useComfort().calm;
    const voice = useVoice({ use: useMenuVoice(), front: true, task: SPOKEN, onAnswer: onClose });
    return (
    <MotionConfig reducedMotion={calm ? 'always' : 'user'}>
        <Modal label="Zeit für eine Pause" onClose={onClose} showClose={false} front>
            <div className="break-fox"><Critter kind="fox" mood="happy" /></div>
            <h2><Both>Zeit für eine Pause!</Both></h2>
            <p className="modal-sub"><Both>Steh auf, streck dich und schau aus dem Fenster. Ich warte hier auf dich.</Both></p>
            {voice && voice.phase !== 'off' && <VoiceKey voice={voice} ask="Sag „Bis gleich“." />}
            <button type="button" className="btn btn-primary btn-wide" onClick={onClose}><span><Both>Bis gleich!</Both></span></button>
        </Modal>
    </MotionConfig>
    );
};

export default BreakReminder;
