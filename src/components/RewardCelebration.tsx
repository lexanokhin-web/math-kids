import { useEffect, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ROUND_OVER } from '../utils/breaks';
import { isCalm } from '../utils/comfort';
import { Link, useNavigate } from 'react-router-dom';
import type { Achievement } from '../utils/progressManager';
import type { Sticker } from '../utils/stickerData';
import { NEXT } from '../speech/messages';
import { useGoOn, useMenuVoice, useVoice } from '../speech/useVoice';
import Modal from './ui/Modal';
import NextKey from './ui/NextKey';
import VoiceKey from './ui/VoiceKey';
import Critter, { BuildingArt } from '../world/Critter';
import { PLOTS, nextGoal } from '../world/plots';
import { loadWorld, wishReady } from '../world/state';
import { picture } from '../data/pictures';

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
    /** In games that listen, the child can also say "Weiter". In all games, if they are chosen with the voice. */
    voice?: boolean;
    /** Where "Zurück" leads, if not to the menu */
    onBack?: () => void;
}

const COLORS = ['#2563D9', '#D8404A', '#FF9A3D', '#1F9D57'];
/** Time to look at a reward before a round played with the voice goes on */
const LOOK = 7000;

const RewardCelebration = ({ show, onClose, reward, voice: listens = false, onBack }: RewardCelebrationProps) => {
    const goOn = () => { onClose(); window.dispatchEvent(new Event(ROUND_OVER)); };
    const leveledUp = Boolean(reward?.leveledUp);
    const navigate = useNavigate(), menu = useMenuVoice();
    const voice = useVoice({ use: listens || menu, task: show ? NEXT : null, onAnswer: goOn });
    const goes = useGoOn(show, goOn, LOOK);

    useEffect(() => {
        if (!show) return;
        const burst = (particleCount: number) => { if (!isCalm()) confetti({ particleCount, spread: 80, origin: { y: 0.5 }, colors: COLORS }); };
        burst(120);
        if (!leveledUp) return;
        const timer = setTimeout(() => burst(160), 600);
        return () => clearTimeout(timer);
    }, [show, leveledUp]);

    if (!reward) return null;
    const { xp = 10, achievement, sticker } = reward;
    const world = loadWorld();
    const goal = nextGoal(world);
    const thankful = wishReady(world) ? PLOTS.find(p => p.id === world.wish?.friend)?.friend : undefined;

    const part = (stars: number) => `${Math.max(0, Math.min(1, stars / goal.cost)) * 100}%`;

    return (
        <AnimatePresence>
            {show && (
                <Modal label="Geschafft" onClose={goOn} onBack={onBack ?? (() => navigate('/'))} showClose={false}>
                    <div className="reward-top">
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
                    </div>
                    <h2>{sticker ? 'Neuer Sticker!' : 'Geschafft!'}</h2>
                    {(leveledUp || achievement) && <ul className="reward-list">
                        {leveledUp && <li><img src={picture('preis-stern')} alt="" width={384} height={256} /> Nächstes Level erreicht</li>}
                        {achievement && <li><img src={picture('preis-pokal')} alt="" width={384} height={256} /> {achievement.title}</li>}
                    </ul>}
                    <div className="reward-way">
                        <p className="reward-stars"><img src={picture('preis-stern')} alt="" width={384} height={256} /> {xp} Sterne gesammelt</p>
                        {goal.place && <>
                            {Array.from({ length: 7 }, (_, i) => <img key={i} className="fly-star" style={{ '--i': i } as CSSProperties} src={picture('preis-stern')} alt="" width={384} height={256} />)}
                            <Link to="/insel" className="reward-goal">
                                <BuildingArt id={goal.place.id} stage={(world.built[goal.place.id] ?? 0) + 1} />
                                <span>
                                    <strong>{thankful ? `${thankful.name} hat ein Geschenk für dich!` : goal.missing ? `Noch ${goal.missing} Sterne ${goal.place.to}` : `${goal.place.name}: Jetzt ${world.built[goal.place.id] ? 'verschönern' : 'bauen'}!`}</strong>
                                    <i className="goal-bar"><motion.i initial={{ width: part(goal.stars - xp) }} animate={{ width: part(goal.stars) }} transition={{ delay: 1.3, duration: 0.8 }} /></i>
                                </span>
                            </Link>
                        </>}
                    </div>
                    {voice && voice.phase !== 'off' && <VoiceKey voice={voice} ask={goes ? 'Gleich geht es weiter.' : menu ? 'Sag „Weiter“ oder „Zurück“.' : 'Sag „Weiter“.'} />}
                    <NextKey goes={goes} ms={LOOK} onClick={goOn} />
                </Modal>
            )}
        </AnimatePresence>
    );
};

export default RewardCelebration;
