import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Link } from 'react-router-dom';
import { Award, Star, TrendingUp } from 'lucide-react';
import type { Achievement } from '../utils/progressManager';
import type { Sticker } from '../utils/stickerData';
import Modal from './ui/Modal';
import Critter from '../world/Critter';
import { BuildingArt } from '../world/Buildings';
import { PLACES, nextGoal } from '../world/places';
import { loadWorld, wishReady } from '../world/state';

export interface Reward {
    xp?: number;
    leveledUp?: boolean;
    achievement?: Achievement | null;
    sticker?: Sticker | null;
}

interface RewardCelebrationProps {
    show: boolean;
    onClose: () => void;
    reward: Reward | null;
}

const COLORS = ['#2563D9', '#D8404A', '#FF9A3D', '#1F9D57'];

const RewardCelebration = ({ show, onClose, reward }: RewardCelebrationProps) => {
    const leveledUp = Boolean(reward?.leveledUp);

    useEffect(() => {
        if (!show) return;
        const burst = (particleCount: number) =>
            confetti({ particleCount, spread: 80, origin: { y: 0.5 }, colors: COLORS, disableForReducedMotion: true });
        burst(120);
        if (!leveledUp) return;
        const timer = setTimeout(() => burst(160), 600);
        return () => clearTimeout(timer);
    }, [show, leveledUp]);

    if (!reward) return null;
    const { xp = 10, achievement, sticker } = reward;
    const world = loadWorld();
    const goal = nextGoal(world);
    const thankful = wishReady(world) ? PLACES.find(p => p.id === world.wish?.friend)?.friend : undefined;

    return (
        <AnimatePresence>
            {show && (
                <Modal label="Geschafft" onClose={onClose} showClose={false}>
                    {sticker ? (
                        <motion.div
                            className="reward-sticker-card"
                            initial={{ scale: 0.4, rotate: -14 }}
                            animate={{ scale: 1, rotate: -4 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}
                        >
                            <span aria-hidden>{sticker.emoji}</span>
                            <strong>{sticker.name}</strong>
                        </motion.div>
                    ) : (
                        <div className="reward-critter hop"><Critter kind="fox" mood="happy" outfit={world.outfit} /></div>
                    )}
                    <h2>{sticker ? 'Neuer Sticker!' : 'Geschafft!'}</h2>
                    <ul className="reward-list">
                        <li><Star aria-hidden /> {xp} Sterne gesammelt</li>
                        {leveledUp && <li><TrendingUp aria-hidden /> Nächstes Level erreicht</li>}
                        {achievement && <li><Award aria-hidden /> {achievement.title}</li>}
                    </ul>
                    {goal.place && (
                        <Link to="/insel" className="reward-goal">
                            <BuildingArt id={goal.place.id} stage={(world.built[goal.place.id] ?? 0) + 1} />
                            <span>
                                <strong>{thankful ? `${thankful.name} hat ein Geschenk für dich!` : goal.missing ? `Noch ${goal.missing} Sterne ${goal.place.to}` : `${goal.place.name}: Jetzt ${world.built[goal.place.id] ? 'verschönern' : 'bauen'}!`}</strong>
                                <i className="goal-bar"><i style={{ width: `${Math.min(1, goal.stars / goal.cost) * 100}%` }} /></i>
                            </span>
                        </Link>
                    )}
                    <button type="button" className="btn btn-primary btn-wide" onClick={onClose}>Weiter</button>
                </Modal>
            )}
        </AnimatePresence>
    );
};

export default RewardCelebration;
