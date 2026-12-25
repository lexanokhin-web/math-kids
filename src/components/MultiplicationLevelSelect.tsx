import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import GameArt from './ui/GameArt';
import GameHeader from './ui/GameHeader';
import VoiceMenu from './ui/VoiceMenu';
import { LEVEL_FORMS } from '../speech/phrases';
import { LEVELS, TIMES_LEVELS } from '../utils/levels';

const MultiplicationLevelSelect = () => {
    const navigate = useNavigate();
    return (
    <div className="play is-long" data-subject="math">
        <GameHeader title="Malrechnen" />
        <div className="page-art"><GameArt id="/game/multiplication" /></div>
        <div className="level-list level-list-page">
            {TIMES_LEVELS.map((detail, i) => (
                <Link key={detail.title} to={`/game/multiplication/level/${i + 1}`} className="level-row">
                    <span className="level-row-example" aria-hidden>{detail.example}</span>
                    <span className="level-row-text">
                        <strong>{detail.title}</strong>
                        <small>{LEVELS[i].name}: {detail.desc}</small>
                    </span>
                    <ArrowRight aria-hidden />
                </Link>
            ))}
        </div>
        <VoiceMenu ask="Sag „Einfach“, „Mittel“ oder „Schwer“." choices={TIMES_LEVELS.map((detail, i) => ({ name: detail.title, say: LEVEL_FORMS[i], go: () => navigate(`/game/multiplication/level/${i + 1}`) }))} />
    </div>
    );
};

export default MultiplicationLevelSelect;
