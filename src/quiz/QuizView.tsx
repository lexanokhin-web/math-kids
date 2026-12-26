import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import GameHeader from '../components/ui/GameHeader';
import LevelSelectionOverlay from '../components/LevelSelectionOverlay';
import RewardCelebration, { type Reward } from '../components/RewardCelebration';
import { canSpeak, findGame } from '../data/catalog';
import { loadProgress, rewardOf, setGameLevel, trackGeneralGame } from '../utils/progressManager';
import QuizStage from './QuizStage';
import { useTranslation } from '../i18n/language';
import { buildRound, shuffle, type Question } from './core';
import { loadSet } from './loadSet';
import { memoryOf } from './memory';
import { QUIZZES } from './registry';
import { isReady, isSet, memoryName, setRound, stockOf, type QuizSet } from './sets';

const ROUND = 10;
const XP = 20;

const QuizGame = ({ id }: { id: string }) => {
    const navigate = useNavigate();
    const found = findGame(`/quiz/${id}`)!;
    const gameId = found.game.levelId!;
    const [memory] = useState(() => memoryOf(memoryName(id)));
    const { lang } = useTranslation();
    const [set, setSet] = useState<QuizSet | null>(null);
    useEffect(() => {
        if (!isSet(id)) return;
        let here = true;
        loadSet(id, lang).then(s => { if (here) setSet(s); }, () => { /* no internet before the first visit */ });
        return () => { here = false; };
    }, [id, lang]);
    const [level, setLevel] = useState(() => Number(loadProgress()[`${gameId}Level`]) || 1);
    const [queue, setQueue] = useState<Question[]>([]);
    const [index, setIndex] = useState(0);
    const [again, setAgain] = useState<Question[]>([]);
    const [picking, setPicking] = useState(true);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);

    const begin = (l: number, round: Question[]) => {
        setGameLevel(gameId, l);
        setLevel(l);
        setQueue(round);
        setIndex(0); setAgain([]); setPicking(false);
    };
    const start = (l: number) => {
        if (!isSet(id)) begin(l, buildRound(QUIZZES[id], l, ROUND, memory));
        else if (set) begin(l, setRound(set, l, ROUND, memory));
        // Chosen before the questions were there
        else loadSet(id, lang).then(s => { setSet(s); begin(l, setRound(s, l, ROUND, memory)); }, () => {});
    };
    const next = (hadMistake: boolean) => {
        const question = queue[index];
        const first = index < queue.length - again.length;
        if (first) memory.add(question.key);
        // A task with a mistake comes back once at the end of the round
        const comeback = hadMistake && first ? [...again, { ...question, options: question.options && shuffle(question.options) }] : again;
        const list = hadMistake && first ? [...queue, comeback[comeback.length - 1]] : queue;
        if (index + 1 < list.length) { setAgain(comeback); setQueue(list); setIndex(index + 1); return; }
        const res = trackGeneralGame(gameId, XP, comeback.length <= 2 && (!set || isReady(stockOf(set, level, memory))));
        setReward(rewardOf(res));
        setShowReward(true);
        setLevel(Number(res.progress[`${gameId}Level`]) || 1);
    };

    const question = queue[index], voice = canSpeak(found.game.to);
    return (
        <div className="play" data-subject={found.subject.id}>
            <GameHeader title={found.game.title} step={index + 1} total={queue.length || ROUND} level={level} onLevel={() => setPicking(true)} />
            {question && !picking && <QuizStage key={index} question={question} onDone={next} voice={voice} />}
            <AnimatePresence>
                {picking && <LevelSelectionOverlay gameId={gameId} currentLevel={level} onSelectLevel={start} news={set ? [1, 2, 3].map(l => stockOf(set, l, memory).fresh) : undefined} onClose={() => (question ? setPicking(false) : navigate('/'))} title={found.game.title} voice={voice} />}
            </AnimatePresence>
            <RewardCelebration voice={voice} show={showReward} reward={reward} onClose={() => { setShowReward(false); setQueue([]); setPicking(true); }} />
        </div>
    );
};

const QuizView = () => {
    const { id = '' } = useParams();
    return (QUIZZES[id] || isSet(id)) && findGame(`/quiz/${id}`) ? <QuizGame key={id} id={id} /> : <Navigate to="/" replace />;
};
export default QuizView;
