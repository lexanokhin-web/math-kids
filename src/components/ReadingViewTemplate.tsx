import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AArrowDown, AArrowUp, ArrowRight, Languages, Shuffle, Volume2 } from 'lucide-react';
import { shuffleArray } from '../utils/syllablesData';
import { addXP, rewardOf, trackReading } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { hasVoice, play, prepareVoice, prepareWords, stopSpeech as stopRecording, type VoiceLang } from '../audio/player';
import { useRecorded } from '../i18n/recorded';
import { useTranslation } from '../i18n/language';
import { NEXT } from '../speech/messages';
import { readingWords } from '../speech/reading';
import { useVoice } from '../speech/useVoice';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
import VoiceKey from './ui/VoiceKey';
import RewardCelebration, { type Reward } from './RewardCelebration';

interface ReadingViewTemplateProps {
    data: string[];
    title: string;
    storageKey: string;
    defaultFontSize?: number;
    /** Seconds to read alone before listening and moving on. 0 turns it off. */
    readFirstSeconds?: number;
    /** Offer the translation */
    translate?: boolean;
    xp?: number;
    /** Count the card towards reading stickers and achievements */
    countsAsReading?: boolean;
    /** Foxi can listen while the child reads. Not for syllables, they are no words. */
    aloud?: boolean;
}

const MIN_FONT = 1.5;
const MAX_FONT = 6;

const ReadingViewTemplate = ({
    data,
    title,
    storageKey,
    defaultFontSize = 2.5,
    readFirstSeconds = 5,
    translate = true,
    xp = 10,
    countsAsReading = true,
    aloud = true,
}: ReadingViewTemplateProps) => {
    const [fontSize, setFontSize] = useState(() => parseFloat(localStorage.getItem(storageKey) ?? '') || defaultFontSize);
    const [cards, setCards] = useState(() => shuffleArray([...data]));
    const [index, setIndex] = useState(0);
    const [readCount, setReadCount] = useState(0);
    const [locked, setLocked] = useState(readFirstSeconds > 0);
    const [speaking, setSpeaking] = useState(false);
    const [highlight, setHighlight] = useState(-1);
    /** So many words the child has read aloud */
    const [readTo, setReadTo] = useState(0);
    const [showTranslation, setShowTranslation] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);

    const text = cards[index % cards.length];
    const { lang, t } = useTranslation();
    const translation = translate ? t(text) : null;
    // Without a recording the child only reads: no key and no card that would stay silent
    const recorded = useRecorded([text], 'de');
    const translationRecorded = useRecorded(translation ? [translation] : [], lang);
    const Card = recorded === false ? 'div' : 'button';

    useEffect(() => { void prepareVoice('de'); void prepareWords(); }, []);
    useEffect(() => { void prepareVoice(lang); }, [lang]);

    useEffect(() => {
        if (!locked) return;
        const timer = setTimeout(() => setLocked(false), readFirstSeconds * 1000);
        return () => clearTimeout(timer);
    }, [locked, index, readFirstSeconds]);

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(null), 2500);
        return () => clearTimeout(timer);
    }, [notice]);

    const stopSpeech = useCallback(() => {
        stopRecording();
        setSpeaking(false);
        setHighlight(-1);
    }, []);

    /** Plays the recording */
    const read = (words: string, lang: VoiceLang) => {
        stopSpeech();
        setSpeaking(true);
        setReadTo(0);
        play([words], lang, {
            onEnd: () => { setSpeaking(false); setHighlight(-1); },
            onWord: lang === 'de' ? setHighlight : undefined,
            onFail: () => setNotice('Das Vorlesen geht gerade nicht.'),
        });
    };

    const listen = () => {
        if (locked) {
            setNotice('Lies zuerst selbst. Gleich kannst du zuhören.');
            return;
        }
        read(text, 'de');
    };

    const toggleTranslation = () => {
        setShowTranslation(!showTranslation);
        if (showTranslation) stopSpeech();
        else if (translation && translationRecorded !== false && hasVoice(lang)) read(translation, lang);
    };

    const goNext = () => {
        stopSpeech();
        const sticker = countsAsReading ? trackReading().unlockedSticker : null;
        const gain = addXP(xp);
        setReadCount(count => count + 1);
        setShowTranslation(false);
        setReadTo(0);
        setIndex(i => (i + 1) % cards.length);
        setLocked(readFirstSeconds > 0);

        if (sticker || gain.leveledUp || gain.unlockedAchievement) {
            soundManager.playLevelUp();
            setReward(rewardOf({ ...gain, unlockedSticker: sticker }));
        } else {
            soundManager.playCorrect();
        }
    };

    const shuffle = () => {
        stopSpeech();
        setCards(shuffleArray([...data]));
        setShowTranslation(false);
        setReadTo(0);
        setIndex(0);
        setLocked(readFirstSeconds > 0);
    };

    const words = text.split(/\s+/);
    const allRead = readTo === words.length;
    const voice = useVoice({
        use: aloud,
        task: reward ? null : allRead ? NEXT : { kind: 'reading', words: readingWords(text) },
        round: `${readCount} ${index}`,
        onAnswer: (_, sure) => { if (sure) goNext(); },
        // One word that is not understood must not hold the child up
        extras: { next: locked || allRead ? undefined : goNext },
        onRead: count => {
            setReadTo(count);
            if (count < words.length) return;
            // Read to the end: no need to wait any longer
            setLocked(false);
            soundManager.playCorrect();
        },
    });

    const changeFont = (delta: number) => {
        const size = Math.min(MAX_FONT, Math.max(MIN_FONT, fontSize + delta));
        setFontSize(size);
        localStorage.setItem(storageKey, String(size));
    };

    return (
        <div className="play reading-play" data-subject="reading">
            <GameHeader title={title} score={readCount}>
                <div className="tool-group" role="group" aria-label="Schriftgröße">
                    <button type="button" className="icon-btn" onClick={() => changeFont(-0.5)} disabled={fontSize <= MIN_FONT} aria-label="Schrift kleiner">
                        <AArrowDown aria-hidden />
                    </button>
                    <button type="button" className="icon-btn" onClick={() => changeFont(0.5)} disabled={fontSize >= MAX_FONT} aria-label="Schrift größer">
                        <AArrowUp aria-hidden />
                    </button>
                </div>
                <button type="button" className="btn btn-quiet" onClick={shuffle}>
                    <Shuffle aria-hidden /> Mischen
                </button>
            </GameHeader>

            <Ask voice={aloud ? <VoiceKey voice={voice} start="Tippe hier und lies vor." ask={allRead ? 'Sag „Weiter“.' : 'Lies laut vor. Ich höre zu.'} /> : undefined}>
                {(notice || !voice) && <p className="reading-tip" role="status">{notice ?? (recorded === false ? 'Lies laut vor.' : locked ? 'Lies zuerst selbst.' : 'Tippe auf „Anhören“ und vergleiche.')}</p>}
            </Ask>

            <Card className="reading-card" {...(recorded !== false && { type: 'button', onClick: listen, 'aria-label': `${text}. Anhören` })}>
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                        key={`${index}-${text}`}
                        className="reading-text"
                        style={{ fontSize: `${fontSize}rem` }}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.16 }}
                    >
                        {words.map((word, i) => (
                            <span key={i} className={i === highlight ? 'is-spoken' : i < readTo ? 'is-read' : ''}>{word} </span>
                        ))}
                    </motion.span>
                </AnimatePresence>
            </Card>

            {showTranslation && translation && <p className="tr-text" lang={lang}>{translation}</p>}

            <div className="reading-actions">
                {recorded !== false && (
                    <button type="button" className="btn" onClick={listen} aria-disabled={locked} style={recorded ? undefined : { visibility: 'hidden' }}>
                        <Volume2 aria-hidden className={speaking ? 'is-speaking' : ''} /> Anhören
                    </button>
                )}
                {translation && (
                    <button type="button" className="btn" onClick={toggleTranslation} aria-expanded={showTranslation} aria-label="Übersetzung">
                        <Languages aria-hidden /> {lang.toUpperCase()}
                    </button>
                )}
                <button type="button" className="btn btn-primary reading-next" onClick={goNext} disabled={locked}>
                    {locked && <span key={index} className="reading-wait" style={{ animationDuration: `${readFirstSeconds}s` }} />}
                    <span>Weiter</span> <ArrowRight aria-hidden />
                </button>
            </div>

            <RewardCelebration voice={aloud} show={reward !== null} reward={reward} onClose={() => setReward(null)} />
        </div>
    );
};

export default ReadingViewTemplate;
