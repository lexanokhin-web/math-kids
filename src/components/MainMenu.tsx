import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flame, Play, Star } from 'lucide-react';
import { DAILY_GOAL_XP, XP_PER_LEVEL, loadProgress } from '../utils/progressManager';
import { SUBJECTS, findGame, getGameLevel, getLastGame, type SubjectId } from '../data/catalog';
import GameArt from './ui/GameArt';
import LevelStars from './ui/LevelStars';
import IslandScene from '../world/IslandScene';
import { nextGoal } from '../world/places';
import { loadWorld, wishReady } from '../world/state';
import { Hint } from '../i18n/Translation';

const SUBJECT_KEY = 'mathkids_subject';

const MainMenu = () => {
    const [progress] = useState(loadProgress);
    const [last] = useState(getLastGame);
    const [world] = useState(loadWorld);
    const goal = nextGoal(world, progress.xp);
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
            <header className="hero">
                <img src="/images/hero_fox.webp" alt="" width={794} height={630} className="hero-fox" fetchPriority="high" />
                <div className="hero-body">
                    <div className="hero-stats">
                        <Link to="/progress" className="chip" aria-label={`Level ${progress.level}, ${progress.xp % XP_PER_LEVEL} von ${XP_PER_LEVEL} Sternen`}>
                            Level {progress.level}
                        </Link>
                        {progress.streakCount > 0 && (
                            <span className="chip chip-streak" aria-label={`${progress.streakCount} Tage in Folge geübt`}>
                                <Flame aria-hidden /> {progress.streakCount}
                            </span>
                        )}
                    </div>
                    <h1>Was möchtest du heute üben?<Hint of="Was möchtest du heute üben?" /></h1>
                    <div className="goal">
                        <div className="goal-text">
                            {dailyDone && <Check aria-hidden />}
                            <strong>{dailyDone ? 'Tagesziel geschafft!' : 'Tagesziel'}</strong>
                            <span>{dailyDone ? `${progress.dailyXp} Sterne` : `${progress.dailyXp} von ${DAILY_GOAL_XP}`}</span>
                        </div>
                        <div className="goal-bar" aria-hidden><span style={{ width: `${dailyPart * 100}%` }} /></div>
                    </div>
                    <Link to={next.game.to} className="btn btn-primary hero-go">
                        <Play aria-hidden />
                        <span>{last ? 'Weiter' : 'Los geht’s'}: {next.game.title.startsWith('Stufe') ? `Lesen, ${next.game.title}` : next.game.title}</span>
                    </Link>
                </div>
            </header>

            <Link to="/insel" className="isle-card">
                <IslandScene world={world} stars={goal.stars} />
                <span className="isle-text">
                    <strong>Foxis Insel<Hint of="Foxis Insel" /></strong>
                    <span>{world.story === 0 ? 'Foxi braucht deine Hilfe!' : wishReady(world) ? 'Ein Geschenk wartet auf dich!' : !goal.place ? 'Alles gebaut. Wunderschön!' : goal.missing ? `Noch ${goal.missing} Sterne ${goal.place.to}` : `${goal.place.name}: Jetzt ${world.built[goal.place.id] ? 'verschönern' : 'bauen'}!`}</span>
                    <span className="chip"><Star aria-hidden className="star-ic" /> {goal.stars}</span>
                </span>
                <ArrowRight aria-hidden />
            </Link>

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
                                            <GameArt id={game.to} />
                                            <span className="tile-text">
                                                <span className="tile-title">{game.title}<Hint of={game.title} /></span>
                                                <span className="tile-example">{game.example}</span>
                                                {level !== undefined && <LevelStars level={level} />}
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}

                {subject.id === 'math' && (
                    <Link to="/mate" className="olympiad">
                        <img src="/images/banner_olympiad.webp" alt="" width={800} height={446} loading="lazy" />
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
