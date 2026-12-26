import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check, Volume2, VolumeX } from 'lucide-react';
import GameHeader from '../components/ui/GameHeader';
import RewardCelebration, { type Reward } from '../components/RewardCelebration';
import VoiceMenu from '../components/ui/VoiceMenu';
import { LEVELS } from '../utils/levels';
import { loadProgress, saveProgress, rewardOf, trackGeneralGame } from '../utils/progressManager';
import { speakGerman } from '../utils/germanSpeech';
import { turnPage } from '../utils/turnPage';
import { stopSpeech } from '../audio/player';
import QuizStage from './QuizStage';
import { loadTextHelp } from './loadSet';
import { toQuestion } from './sets';
import { TEXTS, type ReadingText } from './texte';
import { picture } from '../data/pictures';
import { useTranslation } from '../i18n/language';
import { Hint, TranslateButton } from '../i18n/Translation';

const doneTexts = () => (loadProgress().textsRead as string[] | undefined) ?? [];

const Library = () => {
    const navigate = useNavigate();
    const [done] = useState(doneTexts);
    const [maybe, setMaybe] = useState<string | null>(null);
    return (
        <div className="play is-long" data-subject="reading">
            <GameHeader title="Geschichten mit Fragen" />
            <div className="panel panel-link">
                <img className="panel-pic" src={picture('lesen-geschichten')} alt="" width={384} height={256} />
                <span>
                    <strong>{done.length} von {TEXTS.length} Texten gelesen</strong>
                    <i className="goal-bar" aria-hidden><i style={{ width: `${(done.length / TEXTS.length) * 100}%` }} /></i>
                </span>
            </div>
            {LEVELS.map(l => (
                <section key={l.id} className="library-shelf">
                    <h2><span aria-hidden>{l.icon}</span> {l.name}</h2>
                    <ul>{TEXTS.filter(t => t.level === l.id).map(t => (
                        <li key={t.id}><Link to={`/texte/${t.id}`} className={`book ${done.includes(t.id) ? 'is-done' : ''} ${maybe === t.title ? 'is-maybe' : ''}`}><span className="book-cover" aria-hidden><span>{t.emoji}</span></span><strong>{t.title}<Hint of={t.title} /></strong>{done.includes(t.id) && <Check className="book-check" aria-label="Gelesen" />}</Link></li>
                    ))}</ul>
                </section>
            ))}
            <VoiceMenu ask="Sag den Namen oder „Runter“." onMaybe={setMaybe} choices={TEXTS.map(t => ({ name: t.title, go: () => navigate(`/texte/${t.id}`) }))} />
        </div>
    );
};

const Reader = ({ text }: { text: ReadingText }) => {
    const navigate = useNavigate();
    const page = useRef<HTMLDivElement>(null);
    const [index, setIndex] = useState(-1);
    const [speaking, setSpeaking] = useState(false);
    const [peek, setPeek] = useState(false);
    const [reward, setReward] = useState<Reward | null>(null);
    const [showReward, setShowReward] = useState(false);
    const { lang } = useTranslation();
    const [help, setHelp] = useState<string[]>([]);
    useEffect(() => {
        let here = true;
        void loadTextHelp(lang).then(all => { if (here) setHelp(all.slice(TEXTS.slice(0, TEXTS.indexOf(text)).flatMap(t => t.questions).length)); });
        return () => { here = false; };
    }, [text, lang]);
    const questions = useMemo(() => text.questions.map((line, i) => toQuestion(line, help[i])), [text, help]);

    const listen = () => {
        if (speaking) { stopSpeech(); return; }
        setSpeaking(true);
        speakGerman([text.title, ...text.paragraphs], () => setSpeaking(false));
    };
    const toQuestions = () => { stopSpeech(); turnPage(page.current); setIndex(0); };
    const next = () => {
        setPeek(false);
        if (index + 1 < questions.length) { setIndex(index + 1); return; }
        const done = doneTexts(), first = !done.includes(text.id);
        // New texts are worth more, reading one again still counts
        const xp = first ? 15 + text.level * 5 : 10;
        const res = trackGeneralGame('texte', xp, false);
        if (first) { res.progress.textsRead = [...done, text.id]; saveProgress(res.progress); }
        setReward(rewardOf(res));
        setShowReward(true);
    };
    const body = <div ref={page} className={`story-page level-${text.level}`}><span className="book-cover story-cover" aria-hidden><span>{text.emoji}</span></span>{text.paragraphs.map((p, i) => <p key={i}>{p}</p>)}<TranslateButton of={text.paragraphs} /></div>;

    return (
        <div className="play" data-subject="reading">
            <GameHeader title={text.title} onBack={() => navigate('/texte')} {...(index >= 0 ? { step: index + 1, total: questions.length } : {})} />
            {index < 0 ? <>
                <VoiceMenu top ask="Sag „Vorlesen“ oder „Fragen“." choices={[{ name: 'Zu den Fragen', say: ['fragen', 'weiter'], go: toQuestions }, { name: 'Vorlesen', say: ['lies vor', 'lies mir vor', 'bitte vorlesen'], go: listen }]} />
                {body}
                <div className="reading-actions">
                    <button type="button" className="btn" onClick={listen} aria-label={speaking ? 'Vorlesen stoppen' : 'Vorlesen'}>{speaking ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}<span className="only-wide">{speaking ? 'Stopp' : 'Vorlesen'}</span></button>
                    <button type="button" className="btn btn-primary reading-next" onClick={toQuestions}><span>Zu den Fragen</span> <ArrowRight aria-hidden /></button>
                </div>
            </> : <>
                <button type="button" className="btn text-peek" aria-expanded={peek} onClick={() => setPeek(!peek)}>{peek ? 'Text zuklappen' : 'Im Text nachlesen'}</button>
                {peek && body}
                <QuizStage key={index} question={questions[index]} onDone={next} />
            </>}
            <RewardCelebration voice show={showReward} reward={reward} onClose={() => navigate('/texte')} onBack={() => navigate('/texte')} />
        </div>
    );
};

const TextLibrary = () => {
    const { id } = useParams();
    const text = TEXTS.find(t => t.id === id);
    return text ? <Reader key={text.id} text={text} /> : <Library />;
};
export default TextLibrary;
