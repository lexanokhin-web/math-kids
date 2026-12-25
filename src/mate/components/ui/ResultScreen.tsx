import { ArrowLeft, RotateCcw } from 'lucide-react';
import VoiceKey from '../../../components/ui/VoiceKey';
import { useBackKey } from '../../../speech/useVoice';
import Critter from '../../../world/Critter';
import { loadWorld } from '../../../world/state';
import { picture } from '../../../data/pictures';
import { formatDuration } from '../../data/time';
import { useLocalization } from '../../hooks/useLocalization';

interface Props {
    score: number;
    correctCount: number;
    totalExercises: number;
    time: number;
    stars: number;
    onRetry: () => void;
    onBack: () => void;
}

const WORDS = [['keepTrying', 'tryAgain'], ['goodJob', 'canBeBetter'], ['awesome', 'almostPerfect'], ['wellDone', 'perfectResult']];

const ResultScreen = ({ score, correctCount, totalExercises, time, stars, onRetry, onBack }: Props) => {
    const { t, lang } = useLocalization();
    const voice = useBackKey(true);
    const stats = [
        [String(score), 'points'],
        [`${correctCount}/${totalExercises}`, 'correct'],
        [`${Math.round((correctCount / totalExercises) * 100)}%`, 'accuracy'],
        [formatDuration(time), 'time'],
    ];
    return (
        <div className="play-stage" lang={lang}>
            <div className="ask is-quiet"><span className="ask-foxi"><span className="hop"><Critter kind="fox" mood={stars ? 'happy' : 'think'} outfit={loadWorld().outfit} /></span></span></div>
            <div className="sheet mate-result">
                <span className="big-stars" role="img" aria-label={`${stars} / 3`}>{[1, 2, 3].map(n => <img key={n} className={n <= stars ? 'on' : ''} src={picture('preis-stern')} alt="" width={384} height={256} />)}</span>
                <h2>{t(WORDS[stars][0])}</h2>
                <p>{t(WORDS[stars][1])}</p>
                <dl>{stats.map(([value, label]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>
            </div>
            <div className="modal-actions is-wide">
                <button type="button" className="btn btn-primary" onClick={onRetry}><RotateCcw aria-hidden /> {t('retry')}</button>
                <button type="button" className="btn" onClick={onBack}><ArrowLeft aria-hidden /> {t('toTopics')}</button>
            </div>
            {voice && <VoiceKey voice={voice} />}
        </div>
    );
};
export default ResultScreen;
