import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import Ask from '../../../components/ui/Ask';
import GameHeader from '../../../components/ui/GameHeader';
import LangSwitch from '../../components/ui/LangSwitch';
import { useGameStore } from '../../store/useGameStore';
import { useLocalization, translate } from '../../hooks/useLocalization';
import { allGrades } from '../../data/topics';

const GROUPS = [
    { id: 'kids', label: 'primarySchool', emoji: '🌈', from: 1, to: 4, subject: 'math' },
    { id: 'teen', label: 'middleSchool', emoji: '🚀', from: 5, to: 8, subject: 'wissen' },
    { id: 'senior', label: 'highSchool', emoji: '🧠', from: 9, to: 12, subject: 'reading' },
];

const GradeSelect = () => {
    const progress = useGameStore(s => s.profile.progress);
    const total = useGameStore(s => s.getTotalStars());
    const { t, lang } = useLocalization();
    return (
        <div className="play is-long mate" data-subject="math">
            <GameHeader title="Mathe-Olympiade">
                <LangSwitch />
                <span className="mate-stars" role="img" aria-label={`${total} Sterne`}><Star aria-hidden /> {total}</span>
            </GameHeader>
            <Ask><h2 className="play-q" lang={lang}>{t('selectGrade')}</h2></Ask>
            {GROUPS.map(g => (
                <section key={g.id} className="grade-group" data-subject={g.subject} lang={lang}>
                    <h2><span aria-hidden>{g.emoji}</span> {t(g.label)}</h2>
                    <ul>
                        {allGrades.filter(c => c.id >= g.from && c.id <= g.to).map(c => {
                            const levels = c.topics.flatMap(topic => topic.levels);
                            const got = levels.reduce((sum, l) => sum + (progress[l.id]?.stars ?? 0), 0);
                            return (
                                <li key={c.id}>
                                    <Link to={`/mate/grade/${c.id}`} className="grade-card">
                                        <span className="grade-num" aria-hidden><b>{c.id}</b> {c.emoji}</span>
                                        <strong>{translate(c.label, lang)}</strong>
                                        <small>{translate(c.description, lang)}</small>
                                        <i className="goal-bar" role="img" aria-label={`${got} von ${levels.length * 3} Sternen`}><i style={{ width: `${levels.length ? (got / levels.length / 3) * 100 : 0}%` }} /></i>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
};
export default GradeSelect;
