import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Award, Star, TrendingUp } from 'lucide-react';
import type { Achievement } from '../utils/progressManager';
import type { Sticker } from '../utils/stickerData';
import Modal from './ui/Modal';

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
                        <img src="/images/mascot_fox.webp" alt="" width={112} height={112} className="reward-fox" />
                    )}
                    <h2>{sticker ? 'Neuer Sticker!' : 'Geschafft!'}</h2>
                    <ul className="reward-list">
                        <li><Star aria-hidden /> {xp} Punkte gesammelt</li>
                        {leveledUp && <li><TrendingUp aria-hidden /> Nächstes Level erreicht</li>}
                        {achievement && <li><Award aria-hidden /> {achievement.title}</li>}
                    </ul>
                    <button type="button" className="btn btn-primary btn-wide" onClick={onClose}>Weiter</button>
                </Modal>
            )}
        </AnimatePresence>
    );
};

export default RewardCelebration;
