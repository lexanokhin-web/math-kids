import { useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import GameHeader from '../components/ui/GameHeader';
import LevelSelectionOverlay from '../components/LevelSelectionOverlay';
import RewardCelebration, { type Reward } from '../components/RewardCelebration';
import { findGame } from '../data/catalog';
import { loadProgress, rewardOf, setGameLevel, trackGeneralGame } from '../utils/progressManager';
import QuizStage from './QuizStage';
import { buildRound, shuffle, type Question } from './core';
import { QUIZZES } from './registry';

const ROUND = 10;
const XP = 20;
/** No microphone here: letters, pictures, answers that sound alike, invented words and English */
const SILENT = ['muster', 'mehrzahl', 'gross-klein', 'rechtschreiben', 'fehlende-laute', 'verben', 'vergangenheit', 'steigern', 'abc', 'anlaute', 'englisch', 'englisch-reden'];

const QuizGame = ({ id }: { id: string }) => {
    const navigate = useNavigate();
    const found = findGame(`/quiz/${id}`)!;
    const gameId = found.game.levelId!;
    const seen = useRef(new Set<string>());
    const [level, setLevel] = useState(() => Number(loadProgress()[`${gameId}Level`]) || 1);
    const [queue, setQueue] = useState<Question[]>([]);
    const [index, setIndex] = useState(0);
    const [again, setAgain] = useState<Question[]>([]);
    const [picking, setPicking] = useState(true);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);

    const start = (l: number) => {
        setGameLevel(gameId, l);
        setLevel(l);
        setQueue(buildRound(QUIZZES[id], l, ROUND, seen.current));
        setIndex(0); setAgain([]); setPicking(false);
    };
    const next = (hadMistake: boolean) => {
        const question = queue[index];
        const first = index < queue.length - again.length;
        // A task with a mistake comes back once at the end of the round
        const comeback = hadMistake && first ? [...again, { ...question, options: question.options && shuffle(question.options) }] : again;
        const list = hadMistake && first ? [...queue, comeback[comeback.length - 1]] : queue;
        if (index + 1 < list.length) { setAgain(comeback); setQueue(list); setIndex(index + 1); return; }
        const res = trackGeneralGame(gameId, XP, again.length <= 2);
        setReward(rewardOf(res));
        setShowReward(true);
        setLevel(Number(res.progress[`${gameId}Level`]) || 1);
    };

    const question = queue[index], voice = !SILENT.includes(id);
    return (
        <div className="play" data-subject={found.subject.id}>
            <GameHeader title={found.game.title} step={index + 1} total={queue.length || ROUND} level={level} onLevel={() => setPicking(true)} />
            {question && !picking && <QuizStage key={index} question={question} onDone={next} voice={voice} />}
            <AnimatePresence>
                {picking && <LevelSelectionOverlay gameId={gameId} currentLevel={level} onSelectLevel={start} onClose={() => (question ? setPicking(false) : navigate('/'))} title={found.game.title} voice={voice} />}
            </AnimatePresence>
            <RewardCelebration voice={voice} show={showReward} reward={reward} onClose={() => { setShowReward(false); setQueue([]); setPicking(true); }} />
        </div>
    );
};

const QuizView = () => {
    const { id = '' } = useParams();
    return QUIZZES[id] && findGame(`/quiz/${id}`) ? <QuizGame key={id} id={id} /> : <Navigate to="/" replace />;
};
export default QuizView;
