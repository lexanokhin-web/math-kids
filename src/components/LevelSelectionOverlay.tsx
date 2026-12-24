import { useLocation } from 'react-router-dom';
import GameArt from './ui/GameArt';
import Modal from './ui/Modal';
import { LEVELS } from '../utils/levels';
import { Hint } from '../i18n/Translation';

interface LevelSelectionOverlayProps {
    gameId: string;
    currentLevel: number;
    onSelectLevel: (level: number) => void;
    onClose: () => void;
    title: string;
}

const LevelSelectionOverlay = ({ currentLevel, onSelectLevel, onClose, title }: LevelSelectionOverlayProps) => {
    const { pathname } = useLocation();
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
                </button>
            ))}
        </div>
    </Modal>
    );
};

export default LevelSelectionOverlay;
