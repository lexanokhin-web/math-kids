import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import GameArt from './ui/GameArt';
import GameHeader from './ui/GameHeader';
import { LEVELS } from '../utils/levels';

const DETAILS = [
    { title: 'Kleine Zahlen', example: '3 × 4', desc: 'Aufgaben von 1 bis 5' },
    { title: 'Das Einmaleins', example: '7 × 8', desc: 'Alle Aufgaben von 1 bis 10' },
    { title: 'Zehner und Ketten', example: '20 × 4', desc: 'Auch 2 × 3 × 4' },
];

const MultiplicationLevelSelect = () => (
    <div className="play is-long" data-subject="math">
        <GameHeader title="Malrechnen" />
        <div className="page-art"><GameArt id="/game/multiplication" /></div>
        <div className="level-list level-list-page">
            {DETAILS.map((detail, i) => (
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
    </div>
);

export default MultiplicationLevelSelect;
