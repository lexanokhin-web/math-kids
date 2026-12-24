import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flame, Play } from 'lucide-react';
import { DAILY_GOAL_XP, XP_PER_LEVEL, loadProgress } from '../utils/progressManager';
import { SUBJECTS, findGame, getGameLevel, getLastGame, type SubjectId } from '../data/catalog';
import LevelStars from './ui/LevelStars';

const SUBJECT_KEY = 'mathkids_subject';

const MainMenu = () => {
    const [progress] = useState(loadProgress);
    const [last] = useState(getLastGame);
    const [subjectId, setSubjectId] = useState<SubjectId>(() => {
        const stored = localStorage.getItem(SUBJECT_KEY);
        return SUBJECTS.find(s => s.id === stored)?.id ?? 'math';
    });

    const subject = SUBJECTS.find(s => s.id === subjectId) ?? SUBJECTS[0];
    const next = last ?? findGame('/game/addition')!;
    const dailyDone = progress.dailyXp >= DAILY_GOAL_XP;
    const dailyPart = Math.min(1, progress.dailyXp / DAILY_GOAL_XP);

    const selectSubject = (id: SubjectId) => {
        setSubjectId(id);
        localStorage.setItem(SUBJECT_KEY, id);
    };

    return (
        <div className="home" data-subject={subject.id}>
            <header className="home-top">
                <img src="/images/mascot_fox.webp" alt="" width={64} height={64} className="home-fox" />
                <div className="home-hello">
                    <h1>Was möchtest du heute üben?</h1>
                </div>
                <div className="home-stats">
                    {progress.streakCount > 0 && (
                        <span className="chip chip-streak" aria-label={`${progress.streakCount} Tage in Folge geübt`}>
                            <Flame aria-hidden /> {progress.streakCount}
                        </span>
                    )}
                    <Link to="/progress" className="chip" aria-label={`Level ${progress.level}, ${progress.xp % XP_PER_LEVEL} von ${XP_PER_LEVEL} Punkten`}>
                        Level {progress.level}
                    </Link>
                </div>
            </header>

            <section className="today" aria-label="Heute">
                <div className="today-ring" style={{ '--part': dailyPart } as CSSProperties}>
                    {dailyDone ? <Check aria-hidden /> : <strong>{progress.dailyXp}</strong>}
                </div>
                <div className="today-text">
                    <h2>{dailyDone ? 'Tagesziel geschafft!' : 'Dein Tagesziel'}</h2>
                    <p>{dailyDone ? `${progress.dailyXp} Punkte heute. Super gemacht!` : `${progress.dailyXp} von ${DAILY_GOAL_XP} Punkten`}</p>
                </div>
                <Link to={next.game.to} className="btn btn-primary today-go">
                    <Play aria-hidden />
                    <span>{last ? 'Weiter' : 'Los geht’s'}: {next.game.title.startsWith('Stufe') ? `Lesen, ${next.game.title}` : next.game.title}</span>
                </Link>
            </section>

            <div className="subjects" role="group" aria-label="Fach wählen">
                {SUBJECTS.map(s => (
                    <button
                        key={s.id}
                        type="button"
                        className="subject"
                        data-subject={s.id}
                        aria-pressed={s.id === subject.id}
                        onClick={() => selectSubject(s.id)}
                    >
                        {s.title}
                    </button>
                ))}
            </div>

            <div className="notebook" key={subject.id}>
                {subject.groups.map(group => (
                    <section key={group.label} className="game-group">
                        <h2>{group.label}</h2>
                        <ul className="tiles">
                            {group.games.map(game => {
                                const level = getGameLevel(progress, game);
                                return (
                                    <li key={game.to}>
                                        <Link to={game.to} className="tile">
                                            <span className="tile-icon" aria-hidden>{game.icon}</span>
                                            <span className="tile-text">
                                                <span className="tile-title">{game.title}</span>
                                                <span className="tile-example">{game.example}</span>
                                            </span>
                                            {level !== undefined && <LevelStars level={level} />}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}

                {subject.id === 'math' && (
                    <Link to="/mate" className="olympiad">
                        <img src="/images/banner_olympiad.webp" alt="" width={96} height={72} loading="lazy" />
                        <span>
                            <strong>Mathe-Olympiade</strong>
                            <small>Knobelaufgaben für Klasse 1 bis 12</small>
                        </span>
                        <ArrowRight aria-hidden />
                    </Link>
                )}
            </div>
        </div>
    );
};

export default MainMenu;
