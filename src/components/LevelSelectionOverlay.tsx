import { useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import GameArt from './ui/GameArt';
import Modal from './ui/Modal';
import VoiceKey from './ui/VoiceKey';
import { LEVELS } from '../utils/levels';
import { Hint } from '../i18n/Translation';
import type { Task } from '../speech/messages';
import { LEVEL_FORMS } from '../speech/phrases';
import { useMenuVoice, useVoice } from '../speech/useVoice';

const SPOKEN: Task = { kind: 'answers', forms: LEVEL_FORMS, right: null };

interface LevelSelectionOverlayProps {
    gameId: string;
    currentLevel: number;
    onSelectLevel: (level: number) => void;
    onClose: () => void;
    title: string;
    /** For each level: how many tasks the child does not know yet */
    news?: number[];
    /** In games that listen, the level can be said too. In all games, if they are chosen with the voice. */
    voice?: boolean;
}

const LevelSelectionOverlay = ({ currentLevel, onSelectLevel, onClose, title, news, voice: listens = false }: LevelSelectionOverlayProps) => {
    const { pathname } = useLocation();
    const menu = useMenuVoice();
    const voice = useVoice({
        use: listens || menu,
        task: SPOKEN,
        onAnswer: (answer, sure) => { if (sure) onSelectLevel(LEVELS[answer].id); },
        nameOf: answer => LEVELS[answer].name,
    });
    return (
    <Modal label={`${title}: Schwierigkeit wählen`} onClose={onClose}>
        <div className="modal-art"><GameArt id={pathname} /></div>
        <h2>{title}<Hint of={title} /></h2>
        <p className="modal-sub">Wie schwer soll es sein?<Hint of="Wie schwer soll es sein?" /></p>
        <div className="level-list">
            {LEVELS.map(level => (
                <button
                    key={level.id}
                    type="button"
                    className="level-row"
                    aria-current={level.id === (currentLevel || 1)}
                    onClick={() => onSelectLevel(level.id)}
                >
                    <span className="level-row-icon" aria-hidden>{level.icon}</span>
                    <span className="level-row-text">
                        <strong>{level.name}<Hint of={level.name} /></strong>
                        <small>{level.desc}</small>
                    </span>
                    {news && (news[level.id - 1] ? <span className="level-new">{news[level.id - 1]} neu<Hint of={`${news[level.id - 1]} neu`} /></span> : <span className="level-new is-done"><Check aria-label="Alle geschafft" /></span>)}
                </button>
            ))}
        </div>
        <VoiceKey voice={voice} ask="Sag „Einfach“, „Mittel“ oder „Schwer“." />
    </Modal>
    );
};

export default LevelSelectionOverlay;
