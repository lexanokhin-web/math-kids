import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flame, Play, Star } from 'lucide-react';
import { getDailyGoal, levelStep, loadProgress } from '../utils/progressStore';
import { SUBJECTS, findGame, getGameLevel, getLastGame, type SubjectId } from '../data/catalog';
import { FACH, gamePicture, picture } from '../data/pictures';
import GameArt from './ui/GameArt';
import LevelStars from './ui/LevelStars';
import Critter, { BuildingArt } from '../world/Critter';
import { cloudOpen, islandPicture, nextGoal } from '../world/plots';
import { loadWorld, wishReady } from '../world/state';
import { Hint } from '../i18n/Translation';

const SUBJECT_KEY = 'mathkids_subject';

const MainMenu = () => {
    const [progress] = useState(loadProgress);
    const [last] = useState(getLastGame);
    const [world] = useState(loadWorld);
    const [island] = useState(() => islandPicture(world));
    const goal = nextGoal(world, progress.xp);
    const [subjectId, setSubjectId] = useState<SubjectId>(() => {
        const stored = localStorage.getItem(SUBJECT_KEY);
        return SUBJECTS.find(s => s.id === stored)?.id ?? 'math';
    });

    const subject = SUBJECTS.find(s => s.id === subjectId) ?? SUBJECTS[0];
    const next = last ?? findGame('/game/addition')!;
    const [dailyGoal] = useState(getDailyGoal);
    const dailyDone = progress.dailyXp >= dailyGoal;
    const dailyPart = Math.min(1, progress.dailyXp / dailyGoal);
    const step = levelStep(progress);
    const gift = wishReady(world), invited = !gift && cloudOpen(world) && world.cloud.story === 0, isle = world.isle === 'cloud' ? 'Wolkeninsel' : 'Foxis Insel';

    const selectSubject = (id: SubjectId) => {
        setSubjectId(id);
        localStorage.setItem(SUBJECT_KEY, id);
    };

    return (
        <div className="home" data-subject={subject.id}>
            <header className="hero">
                <img src={island} alt="" width={1000} height={620} className="hero-isle" fetchPriority="high" draggable={false} />
                <div className="hero-stats">
                    <Link to="/progress" className="chip" aria-label={`Level ${progress.level}, ${step.have} von ${step.cost} Sternen`}>
                        Level {progress.level}
                    </Link>
                    {progress.streakCount > 0 && (
                        <span className="chip chip-streak" aria-label={`${progress.streakCount} Tage in Folge geübt`}>
                            <Flame aria-hidden /> {progress.streakCount}
                        </span>
                    )}
                    <span className="chip chip-stars" aria-label={`${goal.stars} Sterne`}><Star aria-hidden className="star-ic" /> {goal.stars}</span>
                </div>
                <div className="hero-fox"><Critter kind="fox" pose="wave" mood="happy" outfit={world.outfit} /></div>
                <h1>Was möchtest du heute üben?<Hint of="Was möchtest du heute üben?" /></h1>
            </header>

            <div className="home-now">
                <section className="today">
                    <div className="goal">
                        <div className="goal-text">
                            {dailyDone && <Check aria-hidden />}
                            <strong>{dailyDone ? 'Tagesziel geschafft!' : 'Tagesziel'}</strong>
                            <span>{dailyDone ? `${progress.dailyXp} Sterne` : `${progress.dailyXp} von ${dailyGoal}`}</span>
                        </div>
                        <div className="goal-bar" aria-hidden><span style={{ width: `${dailyPart * 100}%` }} /></div>
                    </div>
                    <Link to={next.game.to} className="btn btn-primary hero-go">
                        <img src={gamePicture(next.game.to)} alt="" width={384} height={256} draggable={false} />
                        <span>{last ? 'Weiter' : 'Los geht’s'}: {next.game.title.startsWith('Stufe') ? `Lesen, ${next.game.title}` : next.game.title}</span>
                        <Play aria-hidden />
                    </Link>
                </section>

                <Link to="/insel" className={`isle-card ${gift ? 'is-gift' : ''}`}>
                    {gift ? <img className="building-art" src={picture('preis-geschenk')} alt="" width={384} height={256} />
                        : invited ? <img className="building-art" src="/images/wolken/insel.webp" alt="" width={560} height={420} />
                        : goal.place ? <BuildingArt id={goal.place.id} stage={(world.built[goal.place.id] ?? 0) + 1} />
                            : <BuildingArt id={world.isle === 'cloud' ? 'palace' : 'castle'} stage={3} />}
                    <span className="isle-text">
                        <strong>{isle}<Hint of={isle} /></strong>
                        <span>{world.story === 0 ? 'Foxi braucht deine Hilfe!' : gift ? 'Ein Geschenk wartet auf dich!' : invited ? 'Schau mal, eine neue Insel!' : !goal.place ? 'Alles gebaut. Wunderschön!' : goal.missing ? `Noch ${goal.missing} Sterne ${goal.place.to}` : `${goal.place.name}: Jetzt ${world.built[goal.place.id] ? 'verschönern' : 'bauen'}!`}</span>
                        {goal.place && !gift && !invited && <i className="goal-bar" aria-hidden><i style={{ width: `${Math.min(1, goal.stars / goal.cost) * 100}%` }} /></i>}
                    </span>
                    <ArrowRight aria-hidden />
                </Link>
            </div>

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
                        <img src={picture(FACH[s.id])} alt="" width={384} height={256} draggable={false} />
                        <span>{s.title}</span>
                    </button>
                ))}
            </div>

            <div className="games" key={subject.id}>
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
                        <img src={picture('olympiade')} alt="" width={384} height={256} loading="lazy" draggable={false} />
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
