import { Star } from 'lucide-react';
import { levelName } from '../../utils/levels';

const LevelStars = ({ level }: { level: number }) => (
    <span className="level-stars" role="img" aria-label={`Stufe: ${levelName(level)}`}>
        {[1, 2, 3].map(n => <Star key={n} aria-hidden className={n <= level ? 'on' : ''} />)}
    </span>
);

export default LevelStars;
