import { Both } from '../../i18n/Translation';
import type { Task } from '../../speech/messages';
import { useVoice } from '../../speech/useVoice';
import Critter from '../../world/Critter';
import Modal from './Modal';
import VoiceKey from './VoiceKey';

const SPOKEN: Task = { kind: 'answers', right: null, forms: [['ja', 'ja zurück', 'ja aufhören', 'aufhören', 'zum menü'], ['nein', 'nein danke', 'nein weiterspielen', 'nein weiter', 'weiterspielen', 'weiter']] };

/** Someone said "Zurück" in the middle of a round. Whoever says it once more is sure. */
const LeaveQuestion = ({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) => {
    // Here "ja" is an answer. So Foxi does not ask "Ja?" when he is not sure, he wants to hear it again.
    const voice = useVoice({ task: SPOKEN, nameOf: () => '', onAnswer: (answer, sure) => { if (sure) (answer ? onStay : onLeave)(); } });
    return (
        <Modal label="Möchtest du aufhören?" onClose={onStay} onBack={onLeave} showClose={false}>
            <div className="break-fox"><Critter kind="fox" mood="think" /></div>
            <h2><Both>Möchtest du aufhören?</Both></h2>
            <VoiceKey voice={voice} ask="Sag „Ja“ oder „Nein“." />
            <button type="button" className="btn btn-primary btn-wide" onClick={onStay}><span><Both>Nein, weiterspielen</Both></span></button>
            <button type="button" className="btn btn-quiet btn-wide" onClick={onLeave}><span><Both>Ja, zurück</Both></span></button>
        </Modal>
    );
};
export default LeaveQuestion;
