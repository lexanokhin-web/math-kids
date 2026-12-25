import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronDown, CircleCheck, Flame, Gamepad2 } from 'lucide-react';
import { levelStep, loadProgress } from '../utils/progressStore';
import { SUBJECTS, getGameLevel } from '../data/catalog';
import { FACH, gamePicture, picture } from '../data/pictures';
import Critter from '../world/Critter';
import { loadWorld } from '../world/state';
import LevelStars from './ui/LevelStars';

const ProgressView = () => {
    const [progress] = useState(loadProgress);
    const [{ outfit }] = useState(loadWorld);

    const step = levelStep(progress);
    const unlocked = progress.achievements.filter(a => a.isUnlocked);
    const achievements = [...unlocked, ...progress.achievements.filter(a => !a.isUnlocked)];
    const stats = [
        { Icon: Flame, value: progress.streakCount, label: 'Tage in Folge' },
        { Icon: CircleCheck, value: progress.totalCorrectAnswers, label: 'Aufgaben richtig' },
        { Icon: BookOpen, value: progress.readingCardsCount, label: 'Karten gelesen' },
        { Icon: Gamepad2, value: progress.gamesPlayed, label: 'Spiele beendet' },
    ];

    return (
        <div className="page page-wide">
            <h1 className="page-h1">Erfolge</h1>

            <section className="panel level-panel">
                <span className="level-fox"><Critter kind="fox" pose="wave" mood="happy" outfit={outfit} /></span>
                <div>
                    <h2>Level {progress.level}</h2>
                    <div className="gh-bar" role="progressbar" aria-label="Sterne bis zum nächsten Level" aria-valuemin={0} aria-valuemax={step.cost} aria-valuenow={step.have}>
                        <span style={{ width: `${(step.have / step.cost) * 100}%` }}><img src={picture('preis-stern')} alt="" width={384} height={256} /></span>
                    </div>
                    <p className="panel-desc">Noch {step.missing} {step.missing === 1 ? 'Stern' : 'Sterne'} bis Level {progress.level + 1}</p>
                </div>
            </section>

            <dl className="stats">
                {stats.map(({ Icon, value, label }) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd><Icon aria-hidden /> {value}</dd>
                    </div>
                ))}
            </dl>

            <Link to="/sticker-book" className="panel panel-link">
                <img className="panel-pic" src="/images/menue/menue-sticker.webp" alt="" width={96} height={96} />
                <span>
                    <strong>Stickerbuch</strong>
                    <small>{progress.unlockedStickers.length} Sticker gesammelt</small>
                </span>
                <ArrowRight aria-hidden />
            </Link>

            <section className="panel">
                <div className="level-head">
                    <h2>Pokale</h2>
                    <span>{unlocked.length} von {achievements.length}</span>
                </div>
                <ul className="trophies">
                    {achievements.map(a => (
                        <li key={a.id} className={a.isUnlocked ? 'is-won' : ''}>
                            <img src={picture('preis-pokal')} alt={a.isUnlocked ? 'Gewonnen:' : 'Noch offen:'} width={384} height={256} loading="lazy" />
                            <strong>{a.title}</strong>
                            <small>{a.description}</small>
                        </li>
                    ))}
                </ul>
            </section>

            <h2 className="page-h2">Deine Stufen</h2>
            {SUBJECTS.map(subject => {
                const games = subject.groups.flatMap(g => g.games).filter(g => g.levelId);
                if (!games.length) return null;
                const levels = games.map(game => getGameLevel(progress, game) ?? 1);
                return (
                    <details key={subject.id} className="panel fold" data-subject={subject.id}>
                        <summary>
                            <img className="panel-pic" src={picture(FACH[subject.id])} alt="" width={384} height={256} />
                            <span>
                                <strong>{subject.title}</strong>
                                <small>{levels.reduce((sum, l) => sum + l, 0)} von {games.length * 3} Sternen</small>
                            </span>
                            <ChevronDown aria-hidden />
                        </summary>
                        <ul className="level-table">
                            {games.map((game, i) => (
                                <li key={game.to}>
                                    <Link to={game.to}>
                                        <img src={gamePicture(game.to)} alt="" width={384} height={256} loading="lazy" />
                                        <span>{game.title}</span>
                                        <LevelStars level={levels[i]} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </details>
                );
            })}
        </div>
    );
};

export default ProgressView;
