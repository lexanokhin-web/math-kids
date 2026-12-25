import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Heart } from 'lucide-react';
import GameHeader from '../../../components/ui/GameHeader';
import RewardCelebration, { type Reward } from '../../../components/RewardCelebration';
import { trackGeneralGame } from '../../../utils/progressManager';
import DragAndDrop from '../../components/exercises/DragAndDrop';
import FillInBlank from '../../components/exercises/FillInBlank';
import MatchPairs from '../../components/exercises/MatchPairs';
import MultipleChoice from '../../components/exercises/MultipleChoice';
import TrueFalse from '../../components/exercises/TrueFalse';
import ResultScreen from '../../components/ui/ResultScreen';
import { shuffle } from '../../data/shuffle';
import { formatDuration } from '../../data/time';
import { getGradeConfig } from '../../data/topics';
import type { AnyExercise, Level } from '../../data/types';
import { translate, useLocalization } from '../../hooks/useLocalization';
import { useGameStore } from '../../store/useGameStore';
import { SKY, getAgeGroup } from '../../styles/themes';

const HEARTS = 3;

const Task = ({ exercise, onAnswer }: { exercise: AnyExercise; onAnswer: (correct: boolean) => void }) => {
    switch (exercise.type) {
        case 'multiple-choice': return <MultipleChoice exercise={exercise} onAnswer={onAnswer} />;
        case 'fill-blank': return <FillInBlank exercise={exercise} onAnswer={onAnswer} />;
        case 'true-false': return <TrueFalse exercise={exercise} onAnswer={onAnswer} />;
        case 'match-pairs': return <MatchPairs exercise={exercise} onAnswer={onAnswer} />;
        case 'drag-drop': return <DragAndDrop exercise={exercise} onAnswer={onAnswer} />;
    }
};

/** One level with its tasks. The clock only counts up: nobody runs out of time. */
const Round = ({ level, onBack }: { level: Level; onBack: () => void }) => {
    const { lang } = useLocalization();
    const { addXP, updateLevelProgress, incrementStreak } = useGameStore.getState();
    const [exercises, setExercises] = useState(() => shuffle(level.exercises));
    const [index, setIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [right, setRight] = useState(0);
    const [hearts, setHearts] = useState(HEARTS);
    const [time, setTime] = useState(0);
    const [stars, setStars] = useState<number | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const over = stars !== null;

    useEffect(() => {
        if (over) return;
        const id = setInterval(() => setTime(s => s + 1), 1000);
        return () => clearInterval(id);
    }, [over]);

    const finish = (correct: number, points: number) => {
        const percent = (correct / exercises.length) * 100, won = level.starThresholds.filter(limit => percent >= limit).length;
        // Playing again never takes stars away
        const old = useGameStore.getState().profile.progress[level.id];
        updateLevelProgress(level.id, { completed: won > 0 || old?.completed === true, stars: Math.max(won, old?.stars ?? 0), bestScore: Math.max(points, old?.bestScore ?? 0), bestTime: Math.min(time, old?.bestTime || Infinity), attempts: (old?.attempts ?? 0) + 1 });
        if (won > 0) {
            addXP(points);
            incrementStreak();
            // Stars for Foxi's island, as in every other game
            const xp = 10 + won * 5, res = trackGeneralGame('olympiade', xp, false);
            setReward({ xp, sticker: res.unlockedSticker, achievement: res.unlockedAchievement, leveledUp: res.leveledUp });
            setShowReward(true);
        }
        setStars(won);
    };

    const answer = (correct: boolean) => {
        const nowRight = right + Number(correct), points = score + (correct ? exercises[index].points || 10 : 0), left = hearts - Number(!correct);
        setRight(nowRight);
        setScore(points);
        setHearts(left);
        setTimeout(() => { if (index + 1 >= exercises.length || left <= 0) finish(nowRight, points); else setIndex(index + 1); }, 300);
    };

    const again = () => { setExercises(shuffle(level.exercises)); setIndex(0); setScore(0); setRight(0); setHearts(HEARTS); setTime(0); setStars(null); };

    if (stars !== null) return <>
        <GameHeader title={translate(level.title, lang)} onBack={onBack} />
        <ResultScreen score={score} correctCount={right} totalExercises={exercises.length} time={time} stars={stars} onRetry={again} onBack={onBack} />
        <RewardCelebration show={showReward} reward={reward} onClose={() => setShowReward(false)} />
    </>;

    return <>
        <GameHeader title={translate(level.title, lang)} onBack={onBack} step={index + 1} total={exercises.length}>
            <span className="hearts" role="img" aria-label={`${hearts} von ${HEARTS} Herzen`}>{Array.from({ length: HEARTS }, (_, i) => <Heart key={i} aria-hidden className={i < hearts ? 'on' : ''} />)}</span>
            <span className="chip" role="timer" aria-live="off"><Clock aria-hidden /> {formatDuration(time)}</span>
        </GameHeader>
        <AnimatePresence mode="wait">
            <motion.div key={`${exercises[index].id}-${lang}`} className="play-stage" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }}>
                <Task exercise={exercises[index]} onAnswer={answer} />
            </motion.div>
        </AnimatePresence>
    </>;
};

const Playground = () => {
    const { gradeId, topicId, levelId } = useParams();
    const navigate = useNavigate();
    const { lang } = useLocalization();
    const grade = parseInt(gradeId || '1'), back = () => navigate(`/mate/grade/${grade}`);
    const level = getGradeConfig(grade)?.topics.find(t => t.id === topicId)?.levels.find(l => l.id === levelId);
    return (
        <div className="play mate" data-subject="math" data-sky={SKY[getAgeGroup(grade)]}>
            {level ? <Round key={level.id} level={level} onBack={back} /> : <><GameHeader title="Mathe-Olympiade" onBack={back} /><p>{lang === 'ru' ? 'Уровень не найден' : 'Level nicht gefunden'}</p></>}
        </div>
    );
};
export default Playground;
