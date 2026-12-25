import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight, BookOpen, ChevronDown, CircleCheck, Flame, Gamepad2 } from 'lucide-react';
import { XP_PER_LEVEL, loadProgress, resetProgress } from '../utils/progressManager';
import { SUBJECTS, getGameLevel } from '../data/catalog';
import { FACH, gamePicture, picture } from '../data/pictures';
import Critter from '../world/Critter';
import { loadWorld } from '../world/state';
import LevelStars from './ui/LevelStars';
import Modal from './ui/Modal';

const ProgressView = () => {
    const [progress, setProgress] = useState(loadProgress);
    const [confirmReset, setConfirmReset] = useState(false);
    const { outfit } = loadWorld();

    const xp = progress.xp % XP_PER_LEVEL;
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
                    <div className="gh-bar" role="progressbar" aria-label="Sterne bis zum nächsten Level" aria-valuemin={0} aria-valuemax={XP_PER_LEVEL} aria-valuenow={xp}>
                        <span style={{ width: `${xp}%` }}><img src={picture('preis-stern')} alt="" width={384} height={256} /></span>
                    </div>
                    <p className="panel-desc">Noch {XP_PER_LEVEL - xp} Sterne bis Level {progress.level + 1}</p>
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

            <button type="button" className="btn btn-quiet btn-danger" onClick={() => setConfirmReset(true)}>
                Fortschritt löschen
            </button>

            <AnimatePresence>
                {confirmReset && (
                    <Modal label="Fortschritt löschen" onClose={() => setConfirmReset(false)} showClose={false}>
                        <h2>Alles löschen?</h2>
                        <p className="modal-sub">Sterne, Insel, Sticker und Pokale sind dann weg. Das kann man nicht rückgängig machen.</p>
                        <div className="modal-actions">
                            <button type="button" className="btn" onClick={() => setConfirmReset(false)}>Behalten</button>
                            <button
                                type="button"
                                className="btn btn-delete"
                                onClick={() => {
                                    setProgress(resetProgress());
                                    setConfirmReset(false);
                                }}
                            >
                                Löschen
                            </button>
                        </div>
                    </Modal>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProgressView;
