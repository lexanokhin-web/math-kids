import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AArrowDown, AArrowUp, ArrowRight, Languages, Shuffle, Volume2 } from 'lucide-react';
import { shuffleArray } from '../utils/syllablesData';
import { addXP, trackReading } from '../utils/progressManager';
import { soundManager } from '../utils/soundManager';
import { hasVoice, play, prepareVoice, prepareWords, stopSpeech as stopRecording, type VoiceLang } from '../audio/player';
import { useTranslation } from '../i18n/language';
import GameHeader from './ui/GameHeader';
import Ask from './ui/Ask';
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
}: ReadingViewTemplateProps) => {
    const [fontSize, setFontSize] = useState(() => parseFloat(localStorage.getItem(storageKey) ?? '') || defaultFontSize);
    const [cards, setCards] = useState(() => shuffleArray([...data]));
    const [index, setIndex] = useState(0);
    const [readCount, setReadCount] = useState(0);
    const [locked, setLocked] = useState(readFirstSeconds > 0);
    const [speaking, setSpeaking] = useState(false);
    const [highlight, setHighlight] = useState(-1);
    const [showTranslation, setShowTranslation] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [reward, setReward] = useState<Reward | null>(null);
    const watchdog = useRef<number | undefined>(undefined);

    const text = cards[index % cards.length];
    const { lang, t } = useTranslation();
    const translation = translate ? t(text) : null;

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
        clearTimeout(watchdog.current);
        stopRecording();
        setSpeaking(false);
        setHighlight(-1);
    }, []);

    useEffect(() => () => clearTimeout(watchdog.current), []);

    /** Plays the recording, or lets the device read if there is none */
    const read = (words: string, lang: VoiceLang) => {
        stopSpeech();
        const locale = lang === 'de' ? 'de-DE' : lang;
        play([words], lang, {
            onEnd: () => { setSpeaking(false); setHighlight(-1); },
            onWord: lang === 'de' ? setHighlight : undefined,
            fallback: () => speak(words, locale),
        });
        setSpeaking(true);
    };

    const speak = (words: string, lang: string) => {
        if (!('speechSynthesis' in window)) {
            setSpeaking(false);
            setNotice('Dieses Gerät kann leider nicht vorlesen.');
            return;
        }

        const utterance = new SpeechSynthesisUtterance(words);
        utterance.lang = lang;
        utterance.rate = lang === 'de-DE' ? 0.7 : 0.9;

        if (lang !== 'de-DE') {
            // German keeps the system default voice, which is usually the best one on German devices
            const voices = window.speechSynthesis.getVoices().filter(v => v.lang.startsWith(lang));
            const best = voices.find(v => /Google|Natural/.test(v.name)) ?? voices[0];
            if (best) utterance.voice = best;
        } else {
            utterance.onboundary = event => {
                if (event.name !== 'word') return;
                const before = words.slice(0, event.charIndex).trim();
                setHighlight(before === '' ? 0 : before.split(/\s+/).length);
            };
        }

        const done = () => {
            clearTimeout(watchdog.current);
            setSpeaking(false);
            setHighlight(-1);
        };
        utterance.onend = done;
        utterance.onerror = event => {
            // "interrupted" and "canceled" come from our own cancel() before the next utterance
            if (event.error !== 'interrupted' && event.error !== 'canceled') done();
        };

        setSpeaking(true);
        window.speechSynthesis.speak(utterance);
        // Some devices without a matching voice never report the end
        watchdog.current = window.setTimeout(done, 4000 + words.length * 180);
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
        else if (translation && hasVoice(lang)) read(translation, lang);
    };

    const goNext = () => {
        stopSpeech();
        const sticker = countsAsReading ? trackReading().unlockedSticker : null;
        const { leveledUp, unlockedAchievement } = addXP(xp);
        setReadCount(count => count + 1);
        setShowTranslation(false);
        setIndex(i => (i + 1) % cards.length);
        setLocked(readFirstSeconds > 0);

        if (sticker || leveledUp || unlockedAchievement) {
            soundManager.playLevelUp();
            setReward({ xp, sticker, leveledUp, achievement: unlockedAchievement });
        } else {
            soundManager.playCorrect();
        }
    };

    const shuffle = () => {
        stopSpeech();
        setCards(shuffleArray([...data]));
        setShowTranslation(false);
        setIndex(0);
        setLocked(readFirstSeconds > 0);
    };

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

            <Ask>
                <p className="reading-tip" role="status">{notice ?? (locked ? 'Lies zuerst selbst.' : 'Tippe auf „Anhören“ und vergleiche.')}</p>
            </Ask>

            <button type="button" className="reading-card" onClick={listen} aria-label={`${text}. Anhören`}>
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
                        {text.split(/\s+/).map((word, i) => (
                            <span key={i} className={i === highlight ? 'is-spoken' : ''}>{word} </span>
                        ))}
                    </motion.span>
                </AnimatePresence>
            </button>

            {showTranslation && translation && <p className="tr-text" lang={lang}>{translation}</p>}

            <div className="reading-actions">
                <button type="button" className="btn" onClick={listen} aria-disabled={locked}>
                    <Volume2 aria-hidden className={speaking ? 'is-speaking' : ''} /> Anhören
                </button>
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

            <RewardCelebration show={reward !== null} reward={reward} onClose={() => setReward(null)} />
        </div>
    );
};

export default ReadingViewTemplate;
