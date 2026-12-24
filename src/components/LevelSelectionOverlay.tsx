import Modal from './ui/Modal';
import { LEVELS } from '../utils/levels';

interface LevelSelectionOverlayProps {
    gameId: string;
    currentLevel: number;
    onSelectLevel: (level: number) => void;
    onClose: () => void;
    icon: string;
    title: string;
}

const LevelSelectionOverlay = ({ currentLevel, onSelectLevel, onClose, icon, title }: LevelSelectionOverlayProps) => (
    <Modal label={`${title}: Schwierigkeit wählen`} onClose={onClose}>
        <span className="modal-icon" aria-hidden>{icon}</span>
        <h2>{title}</h2>
        <p className="modal-sub">Wie schwer soll es sein?</p>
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
                        <strong>{level.name}</strong>
                        <small>{level.desc}</small>
                    </span>
                </button>
            ))}
        </div>
    </Modal>
);

export default LevelSelectionOverlay;
