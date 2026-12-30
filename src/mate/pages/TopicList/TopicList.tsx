import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock, Star } from 'lucide-react';
import Ask from '../../../components/ui/Ask';
import GameHeader from '../../../components/ui/GameHeader';
import LangSwitch from '../../components/ui/LangSwitch';
import { ROUND } from '../../data/make';
import { getGradeConfig } from '../../data/topics';
import { useGameStore } from '../../store/useGameStore';
import { useLocalization, translate } from '../../hooks/useLocalization';
import { SKY, getAgeGroup } from '../../styles/themes';

const TopicList = () => {
    const grade = parseInt(useParams().gradeId || '1');
    const navigate = useNavigate();
    const config = getGradeConfig(grade);
    const setGrade = useGameStore(s => s.setGrade);
    const progress = useGameStore(s => s.profile.progress);
    const { t, lang } = useLocalization();
    useEffect(() => { if (config) setGrade(grade); }, [config, grade, setGrade]);

    const back = () => navigate('/mate');
    if (!config) return <div className="play mate"><GameHeader title="Mathe-Olympiade" onBack={back} /><p>{lang === 'ru' ? 'Класс не найден' : 'Klasse nicht gefunden'}</p></div>;
    const levels = config.topics.flatMap(topic => topic.levels), got = levels.reduce((sum, l) => sum + (progress[l.id]?.stars ?? 0), 0);

    return (
        <div className="play is-long mate" data-subject="math" data-sky={SKY[getAgeGroup(grade)]}>
            <GameHeader title={translate(config.label, lang)} onBack={back}>
                <LangSwitch />
                <span className="mate-stars" role="img" aria-label={`${got} von ${levels.length * 3} Sternen`}><Star aria-hidden /> {got}/{levels.length * 3}</span>
            </GameHeader>
            <Ask><p className="owl-says" lang={lang}>{translate(config.description, lang)}</p></Ask>
            {config.topics.map(topic => (
                <section key={topic.id} className="topic-box" lang={lang}>
                    <h2><span aria-hidden>{topic.icon}</span> {translate(topic.title, lang)}</h2>
                    <p>{translate(topic.description, lang)}</p>
                    <div className="level-list">
                        {topic.levels.map(level => {
                            const open = !level.requiredLevel || progress[level.requiredLevel]?.completed === true, stars = progress[level.id]?.stars ?? 0;
                            return (
                                <button key={level.id} type="button" className="level-row" disabled={!open} onClick={() => navigate(`/mate/grade/${grade}/topic/${topic.id}/level/${level.id}`)}>
                                    <span className="level-row-text">
                                        <strong>{translate(level.title, lang)}</strong>
                                        <small>{translate(level.description, lang)}</small>
                                        <small>{t(level.difficulty)} · {ROUND} {t('exercises')}</small>
                                    </span>
                                    {open
                                        ? <span className="level-stars" role="img" aria-label={`${stars} von 3 Sternen`}>{[1, 2, 3].map(n => <Star key={n} aria-hidden className={n <= stars ? 'on' : ''} />)}</span>
                                        : <Lock aria-label="Noch zu" />}
                                </button>
                            );
                        })}
                    </div>
                </section>
            ))}
        </div>
    );
};
export default TopicList;
