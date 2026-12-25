import { MotionConfig } from 'framer-motion';
import { useComfort } from '../utils/comfort';
import { Both } from '../i18n/Translation';
import Critter from '../world/Critter';
import Modal from './ui/Modal';

/** Foxi suggests a break. The time is chosen by the parents. */
const BreakReminder = ({ onClose }: { onClose: () => void }) => (
    <MotionConfig reducedMotion={useComfort().calm ? 'always' : 'user'}>
        <Modal label="Zeit für eine Pause" onClose={onClose} showClose={false}>
            <div className="break-fox"><Critter kind="fox" mood="happy" /></div>
            <h2><Both>Zeit für eine Pause!</Both></h2>
            <p className="modal-sub"><Both>Steh auf, streck dich und schau aus dem Fenster. Ich warte hier auf dich.</Both></p>
            <button type="button" className="btn btn-primary btn-wide" onClick={onClose}><span><Both>Bis gleich!</Both></span></button>
        </Modal>
    </MotionConfig>
);

export default BreakReminder;
