import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { enter, getListening, listenFor, listenForBack, subscribe, switchOff, switchOn, type Listening } from './listener';
import type { Extra, Task, Verdict } from './messages';
import { answerForms, EXTRAS, menuForms } from './phrases';
import { canHear, checkSpeech, useSpeechStore } from './store';
import { isCalm } from '../utils/comfort';

export interface Voice extends Listening {
    /** Games are chosen with the voice too, and every page can be left with "Zurück" */
    menu: boolean;
    /** What Foxi says about the last thing he heard: an answer he is not sure about, or null = not understood */
    says: { maybe: string | null; answer: number | null } | null;
    toggle: () => void;
    /** The child goes on with the buttons, what Foxi asked is over */
    forget: () => void;
}
interface Listener {
    /** null = there is nothing to answer right now. 'no' = this one cannot be spoken. */
    task: Task | 'no' | null;
    /** Raise it for a new task that sounds like the one before */
    round?: number | string;
    onAnswer?: (answer: number, sure: boolean) => void;
    /** What the other words do. "Ja" and "nein" count while Foxi is not sure, a "ja" without a function gives the answer he asked about. */
    extras?: Partial<Record<Exclude<Extra, 'back'>, () => void>>;
    onRead?: (count: number) => void;
    /** How Foxi calls an answer he is not sure about */
    nameOf?: (answer: number) => string;
    /** false where the voice never helps */
    use?: boolean;
    /** A window that may open before the page behind it is ready */
    front?: boolean;
}

const isExtra = (verdict: Verdict): verdict is Extra => verdict in EXTRAS;
const toggle = () => (getListening().phase === 'off' ? switchOn() : switchOff());

/** The task for a choice of answers. `asks` are the texts of the question as they stand on the screen. */
export const choiceTask = (answers: string[], right: string, asks?: string[]): Task | 'no' => {
    const forms = answerForms(answers);
    return forms ? { kind: 'answers', forms, right: answers.indexOf(right), asks } : 'no';
};

/** Has a grown-up switched it on, and is everything there? */
const useReady = (wanted: boolean) => {
    const { ready } = useSpeechStore(), asked = wanted && canHear();
    useEffect(() => { if (asked && ready === null) void checkSpeech(); }, [asked, ready]);
    return asked && ready === true;
};
/** Does the menu listen too? */
export const useMenuVoice = () => {
    const { on, menu } = useSpeechStore();
    return useReady(on && menu);
};

/** Answers with the voice for a game. null if a grown-up has not switched them on. */
export const useVoice = ({ task, round = 0, onAnswer, extras = {}, onRead, nameOf, use = true, front }: Listener): Voice | null => {
    const { on } = useSpeechStore();
    const enabled = useReady(use && on), menu = useMenuVoice();
    const listening = useSyncExternalStore(subscribe, getListening);
    const [says, setSays] = useState<Voice['says']>(null);
    const latest = useRef({ onAnswer, extras, onRead, nameOf, says });
    useEffect(() => { latest.current = { onAnswer, extras, onRead, nameOf, says }; });
    const owner = useRef({});

    const key = `${round}|${JSON.stringify(task)}`;
    const [shown, setShown] = useState(key);
    // A new task: what was said about the old one is over
    if (shown !== key) { setShown(key); setSays(null); }
    const open = says !== null && says.answer !== null;
    const more = (Object.keys(extras) as (keyof typeof extras)[]).filter(name => extras[name] && name !== 'yes' && name !== 'no').join(' ');
    useEffect(() => {
        const mine = owner.current, next = JSON.parse(key.slice(key.indexOf('|') + 1)) as Listener['task'];
        if (!enabled || !next || next === 'no') return;
        listenFor(mine, {
            front, task: { ...next, extras: [...(open ? ['yes', 'no'] : []), ...more.split(' ').filter(Boolean)] as Extra[] },
            hear: heard => {
                const { onAnswer, extras, onRead, nameOf, says } = latest.current;
                if (heard.type === 'read') { onRead?.(heard.count); return; }
                const { verdict, answer } = heard, asked = says?.answer ?? null;
                // Foxi has asked something: a noise is no reply
                if (verdict === 'nothing' && asked !== null) return;
                const unsure = verdict === 'maybe' || verdict === 'nothing' || verdict === 'no';
                setSays(unsure ? { maybe: answer === null ? null : nameOf?.(answer) ?? String(answer), answer } : null);
                if (answer !== null) onAnswer?.(answer, !unsure);
                else if (verdict === 'yes' && !extras.yes) { if (asked !== null) onAnswer?.(asked, true); }
                else if (isExtra(verdict) && verdict !== 'back') extras[verdict]?.();
            },
        });
        return () => listenFor(mine, null);
    }, [enabled, key, open, more, front]);

    if (!enabled) return null;
    return { ...listening, menu, able: listening.able && task !== 'no', says, toggle, forget: () => setSays(null) };
};

/** After a spoken answer the next task comes by itself, unless a grown-up has switched that off. A touch of the screen stops it. True while it waits. */
export const useGoOn = (done: boolean, go: () => void, ms: number) => {
    const { auto } = useSpeechStore(), { spoken } = useSyncExternalStore(subscribe, getListening);
    const goes = done && auto && spoken, latest = useRef(go);
    useEffect(() => { latest.current = go; });
    useEffect(() => {
        if (!goes) return;
        const timer = setTimeout(() => latest.current(), ms);
        return () => clearTimeout(timer);
    }, [goes, ms]);
    return goes;
};
/** Long enough for a child to read this */
export const timeToRead = (text: string) => 1400 + 75 * text.length;

/** The microphone is on only while its sign is on the screen */
export const useSign = (shown: boolean) => { useEffect(() => (shown ? enter() : undefined), [shown]); };

/** For games that are played with the hands: the voice still leads back to the menu. null while the microphone is off. */
export const useBackKey = (use: boolean): Voice | null => {
    const voice = useVoice({ use: useMenuVoice() && use, task: 'no' });
    useSign(voice !== null);
    return voice && voice.phase !== 'off' ? voice : null;
};

/** "Zurück" with the voice. The window in front comes before the page. */
export const useBack = (go: () => void, front?: boolean) => {
    const use = useMenuVoice(), latest = useRef(go), owner = useRef({});
    useEffect(() => { latest.current = go; });
    useEffect(() => {
        if (!use) return;
        const mine = owner.current;
        listenForBack(mine, { go: () => latest.current(), front });
        return () => listenForBack(mine, null);
    }, [use, front]);
};

export interface Choice { name: string; /** Other words for it */ say?: string[]; go: () => void }
const scroll = (pages: number) => window.scrollBy({ top: pages * window.innerHeight, behavior: isCalm() ? 'auto' : 'smooth' });
/** In a menu nobody has to answer. After this time a question of Foxi is over, so that a "ja" to somebody else opens nothing. */
const PATIENCE = 15_000, SORRY = 5_000;

/** A page where something is opened: everything on it can be called by its name. `maybe` is the one Foxi is not sure about. */
export const useVoiceMenu = (choices: Choice[]) => {
    const use = useMenuVoice(), forms = use ? menuForms(choices.map(c => c.name)).map((f, i) => [...f, ...(choices[i].say ?? [])]) : [];
    const voice = useVoice({
        use, task: { kind: 'answers', forms, right: null },
        onAnswer: (i, sure) => { if (sure) choices[i].go(); },
        extras: { up: () => scroll(-0.6), down: () => scroll(0.6) },
        nameOf: i => choices[i].name,
    });
    const says = voice?.says ?? null, asked = says?.answer ?? null, forget = useRef(() => {});
    useEffect(() => { forget.current = () => voice?.forget(); });
    useEffect(() => {
        if (!says) return;
        const timer = setTimeout(() => forget.current(), says.answer === null ? SORRY : PATIENCE);
        return () => clearTimeout(timer);
    }, [says]);
    return { voice, maybe: asked === null ? null : choices[asked]?.name ?? null };
};
