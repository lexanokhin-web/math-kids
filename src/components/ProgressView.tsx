import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight, BookOpen, CircleCheck, Flame, Gamepad2, Lock, Trophy } from 'lucide-react';
import { XP_PER_LEVEL, loadProgress, resetProgress } from '../utils/progressManager';
import { SUBJECTS, getGameLevel } from '../data/catalog';
import LevelStars from './ui/LevelStars';
import Modal from './ui/Modal';

const ProgressView = () => {
    const [progress, setProgress] = useState(loadProgress);
    const [confirmReset, setConfirmReset] = useState(false);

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
        <div className="page">
            <h1 className="page-h1">Erfolge</h1>

            <section className="panel">
                <div className="level-head">
                    <h2>Level {progress.level}</h2>
                    <span>Noch {XP_PER_LEVEL - xp} Sterne bis Level {progress.level + 1}</span>
                </div>
                <div className="gh-bar" role="progressbar" aria-label="Sterne bis zum nächsten Level" aria-valuemin={0} aria-valuemax={XP_PER_LEVEL} aria-valuenow={xp}>
                    <span style={{ width: `${xp}%` }} />
                </div>
                <dl className="stats">
                    {stats.map(({ Icon, value, label }) => (
                        <div key={label}>
                            <dt><Icon aria-hidden /> {label}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <Link to="/sticker-book" className="panel panel-link">
                <span className="panel-emoji" aria-hidden>📒</span>
                <span>
                    <strong>Stickerbuch</strong>
                    <small>{progress.unlockedStickers.length} Sticker gesammelt</small>
                </span>
                <ArrowRight aria-hidden />
            </Link>

            <section className="panel">
                <h2>Deine Stufen</h2>
                {SUBJECTS.map(subject => {
                    const games = subject.groups.flatMap(g => g.games).filter(g => g.levelId);
                    if (!games.length) return null;
                    return (
                        <div key={subject.id} data-subject={subject.id}>
                            <h3 className="subject-label">{subject.title}</h3>
                            <ul className="level-table">
                                {games.map(game => (
                                    <li key={game.to}>
                                        <Link to={game.to}>
                                            <span aria-hidden>{game.icon}</span>
                                            <span>{game.title}</span>
                                            <LevelStars level={getGameLevel(progress, game) ?? 1} />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                })}
            </section>

            <section className="panel">
                <div className="level-head">
                    <h2>Pokale</h2>
                    <span>{unlocked.length} von {achievements.length}</span>
                </div>
                <ul className="trophies">
                    {achievements.map(a => (
                        <li key={a.id} className={a.isUnlocked ? 'is-won' : ''}>
                            <span className="trophy-icon">{a.isUnlocked ? <Trophy aria-label="Gewonnen" /> : <Lock aria-label="Noch offen" />}</span>
                            <span>
                                <strong>{a.title}</strong>
                                <small>{a.description}</small>
                            </span>
                        </li>
                    ))}
                </ul>
            </section>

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
