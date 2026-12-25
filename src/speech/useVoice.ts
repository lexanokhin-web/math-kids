import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { enter, getListening, listenFor, subscribe, switchOff, switchOn, type Listening } from './listener';
import type { Extra, Task } from './messages';
import { answerForms } from './phrases';
import { canHear, checkSpeech, useSpeechStore } from './store';

export interface Voice extends Listening {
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
    /** "Ja" to an answer Foxi was not sure about. Without it that answer is given. */
    onYes?: () => void;
    onNo?: () => void;
    /** "Hilfe" */
    onHelp?: () => void;
    onRead?: (count: number) => void;
    /** How Foxi calls an answer he is not sure about */
    nameOf?: (answer: number) => string;
    /** false where the voice never helps */
    use?: boolean;
}

/** The task for a choice of answers */
export const choiceTask = (answers: string[], right: string): Task | 'no' => {
    const forms = answerForms(answers);
    return forms ? { kind: 'answers', forms, right: answers.indexOf(right) } : 'no';
};

/** Answers with the voice for a game. null if a grown-up has not switched them on. */
export const useVoice = ({ task, round = 0, onAnswer, onYes, onNo, onHelp, onRead, nameOf, use = true }: Listener): Voice | null => {
    const { on, ready } = useSpeechStore();
    const listening = useSyncExternalStore(subscribe, getListening);
    const [says, setSays] = useState<Voice['says']>(null);
    const latest = useRef({ onAnswer, onYes, onNo, onHelp, onRead, nameOf, says });
    useEffect(() => { latest.current = { onAnswer, onYes, onNo, onHelp, onRead, nameOf, says }; });
    const owner = useRef({});
    const asked = use && on && canHear(), enabled = asked && ready === true;
    useEffect(() => { if (asked && ready === null) void checkSpeech(); }, [asked, ready]);
    useEffect(() => (enabled ? enter() : undefined), [enabled]);

    const key = `${round}|${JSON.stringify(task)}`;
    const [shown, setShown] = useState(key);
    // A new task: what was said about the old one is over
    if (shown !== key) { setShown(key); setSays(null); }
    const open = says !== null && says.answer !== null, helps = Boolean(onHelp);
    useEffect(() => {
        const mine = owner.current, next = JSON.parse(key.slice(key.indexOf('|') + 1)) as Listener['task'];
        if (!enabled || !next || next === 'no') return;
        const extras: Extra[] = [...(open ? ['yes' as const, 'no' as const] : []), ...(helps ? ['help' as const] : [])];
        listenFor(mine, {
            task: next.kind === 'reading' ? next : { ...next, extras },
            hear: heard => {
                const { onAnswer, onYes, onNo, onHelp, onRead, nameOf, says } = latest.current;
                if (heard.type === 'read') { onRead?.(heard.count); return; }
                const { verdict, answer } = heard, asked = says?.answer ?? null;
                // Foxi has asked something: a noise is no reply
                if (verdict === 'nothing' && asked !== null) return;
                const unsure = verdict === 'maybe' || verdict === 'nothing' || verdict === 'no';
                setSays(unsure ? { maybe: answer === null ? null : nameOf?.(answer) ?? String(answer), answer } : null);
                if (verdict === 'help') onHelp?.();
                else if (verdict === 'no') onNo?.();
                else if (verdict === 'yes') { if (onYes) onYes(); else if (asked !== null) onAnswer?.(asked, true); }
                else if (answer !== null) onAnswer?.(answer, !unsure);
            },
        });
        return () => listenFor(mine, null);
    }, [enabled, key, open, helps]);

    if (!enabled) return null;
    return { ...listening, able: listening.able && task !== 'no', says, toggle: () => (listening.phase === 'off' ? switchOn() : switchOff()), forget: () => setSays(null) };
};
