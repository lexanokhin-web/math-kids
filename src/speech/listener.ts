import { beforeSpeaking, isSpeaking, watchSpeaking } from '../audio/player';
import { GAME_SOUND } from '../utils/soundManager';
import type { FromWorker, Task, ToWorker } from './messages';
import { hearsMenu, PARTS } from './store';

/** Why the microphone does not work: not allowed, not there, anything else */
export type Problem = 'blocked' | 'missing' | 'broken';
export interface Listening {
    phase: 'off' | 'starting' | 'on';
    problem: Problem | null;
    /** Someone is speaking right now */
    hearing: boolean;
    /** The app itself speaks, so it does not listen */
    paused: boolean;
    /** The recogniser knows words for every answer of this task */
    able: boolean;
    /** The last thing that counted was said. Whoever touches the screen goes on with the hands. */
    spoken: boolean;
}
export type Heard = Extract<FromWorker, { type: 'heard' | 'read' }>;

let state: Listening = { phase: 'off', problem: null, hearing: false, paused: false, able: true, spoken: false };
const listeners = new Set<() => void>();
const update = (change: Partial<Listening>) => { state = { ...state, ...change }; listeners.forEach(fn => fn()); };
export const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getListening = () => state;
for (const touch of ['pointerdown', 'keydown']) window.addEventListener(touch, () => { if (state.spoken) update({ spoken: false }); }, true);

/** Switched off with the key. Stays so from game to game and is forgotten when the app is closed. Otherwise the microphone goes on by itself. */
let unwanted = false;
/** The next touch of the page brings it back: some browsers give no sound before the first one, or nobody has spoken for a long time */
let asleep = false;
/** Signs of the microphone on the screen. Without one nothing is heard. */
let screens = 0;
/** Raised by every start and stop: whatever still arrives from before is ignored */
let run = 0;

/** `front` is for a window that may open before the page behind it is ready */
interface Offer { task: Task; hear: (heard: Heard) => void; front?: boolean }
interface Back { go: () => void; front?: boolean }
/** Everything on the screen that takes an answer. A window in front of the game comes last, so the last one counts. */
const offers = new Map<object, Offer>();
/** The same for "Zurück": first the window is closed, then the page */
const backs = new Map<object, Back>();
const top = <T extends { front?: boolean }>(all: Map<object, T>) => [...all.values()].filter((o, _, list) => o.front || !list.some(x => x.front)).at(-1) ?? null;
let offer: Offer | null = null;
let back: Back | null = null;
let taskId = 0;
const task = (): Task | null => {
    if (!back) return offer && offer.task;
    return offer ? { ...offer.task, extras: [...(offer.task.extras ?? []), 'back'] } : { kind: 'answers', forms: [], right: null, extras: ['back'] };
};

let worker: Worker | null = null;
let engine: Promise<void> | null = null;
let sleep = 0;
let stream: MediaStream | null = null;
let context: AudioContext | null = null;
let node: AudioWorkletNode | null = null;

const send = (message: ToWorker, transfer: Transferable[] = []) => worker?.postMessage(message, transfer);

/** After a tone it takes a moment until the room is quiet again */
const TONE = 700;
let tone = 0;
/** The microphone is closed while the app speaks, see `letGo` */
let away = false;
const isQuiet = () => !isSpeaking() && !tone && !away;
const sendTask = () => {
    if (state.phase !== 'on') return;
    update({ paused: isSpeaking() || away, hearing: false });
    send({ type: 'task', id: taskId, task: isQuiet() ? task() : null });
};
window.addEventListener(GAME_SOUND, () => {
    clearTimeout(tone);
    tone = window.setTimeout(() => { tone = 0; sendTask(); }, TONE);
    sendTask();
});

/** Nobody speaks: the microphone does not stay on for a child that went away. Longer where nothing else is there to go on with. */
const LONELY = 180_000, LONELY_MENU = 600_000;
let lonely = 0;
const stayAwake = () => { clearTimeout(lonely); lonely = window.setTimeout(() => { stop(); asleep = true; }, hearsMenu() ? LONELY_MENU : LONELY); };

/** Nobody touches the screen of a game that is played with the voice, it would go dark */
let light: WakeLockSentinel | null = null;
const keepLight = async () => {
    const mine = run;
    try {
        const got = await navigator.wakeLock.request('screen');
        if (mine === run) light = got; else void got.release();
    } catch { /* not every browser can do that */ }
};

/** Safari lets a page say what its sound is for */
const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
const soundIsFor = (type: 'auto' | 'playback') => { if (session && session.type !== type) session.type = type; };
const openMicrophone = () => {
    soundIsFor('auto');
    return navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
};
const close = (sound: MediaStream | null) => sound?.getTracks().forEach(t => { t.onended = null; t.stop(); });

/**
 * Phones and tablets treat an open microphone like a phone call: whatever is played meanwhile gets much quieter, even at full volume.
 * There the microphone closes while the app speaks and comes back after the last word.
 */
const LETS_GO = session !== undefined || matchMedia('(pointer: coarse)').matches;
/** How long the change takes, and the pause before it comes back: another text may follow (ms) */
const CHANGE = 350, COME_BACK = 250;
let coming = 0;
const letGo = () => {
    away = true;
    close(stream);
    stream = null;
    // As long as this runs, some phones do not leave the call
    void context?.suspend().catch(() => {});
    soundIsFor('playback');
};
const comeBack = async (evenNow = false) => {
    const mine = run;
    try {
        const sound = await openMicrophone();
        // Switched off meanwhile, or the app speaks again
        if (mine !== run || !away || (isSpeaking() && !evenNow)) { close(sound); return false; }
        away = false;
        hold(sound);
        context!.createMediaStreamSource(sound).connect(node!);
        void context!.resume().catch(() => {});
        sendTask();
        return true;
    } catch (e) {
        if (mine === run) giveUp(e);
        return false;
    }
};
beforeSpeaking({
    letGo: () => {
        if (!LETS_GO || !stream) return 0;
        letGo();
        return CHANGE;
    },
    comeBack: () => comeBack(true),
});
watchSpeaking(() => {
    clearTimeout(coming);
    if (away && !isSpeaking() && state.phase === 'on') coming = window.setTimeout(comeBack, COME_BACK);
    sendTask();
});

const closeEngine = () => { worker?.terminate(); worker = null; engine = null; };
const startEngine = () => engine ??= new Promise<void>((ready, failed) => {
    const mine = worker = new Worker(PARTS.worker, { type: 'module' });
    mine.onerror = e => failed(new Error(e.message));
    mine.onmessage = ({ data }: MessageEvent<FromWorker>) => {
        if (mine !== worker) return;
        if (data.type === 'ready') ready();
        else if (data.type === 'broken') { failed(new Error(data.reason)); if (state.phase !== 'off') stop('broken'); closeEngine(); }
        else if (data.type === 'hearing') { stayAwake(); if (state.phase === 'on') update({ hearing: data.on }); }
        else if (data.id !== taskId || !isQuiet()) return;
        else if (data.type === 'able') update({ able: data.able });
        else if (data.type === 'heard' && data.verdict === 'back') back?.go();
        else {
            if (data.type === 'read' || data.verdict === 'right' || data.verdict === 'yes') update({ spoken: true });
            offer?.hear(data);
        }
    };
    send({ type: 'load', model: PARTS.model, wasm: PARTS.wasm });
});

/** Closes the microphone. The recogniser stays ready for a minute, the next game may need it. */
const stop = (problem: Problem | null = null) => {
    run += 1;
    clearTimeout(lonely);
    clearTimeout(coming);
    close(stream);
    stream = null;
    away = false;
    soundIsFor('auto');
    void context?.close().catch(() => {});
    context = node = null;
    void light?.release().catch(() => {});
    light = null;
    send({ type: 'task', id: 0, task: null });
    clearTimeout(sleep);
    sleep = window.setTimeout(closeEngine, 60_000);
    update({ phase: 'off', problem, hearing: false, paused: false, spoken: false });
};

const hold = (sound: MediaStream) => {
    stream = sound;
    sound.getAudioTracks()[0].onended = () => stop('missing');
};
const giveUp = (e: unknown) => {
    const name = e instanceof DOMException ? e.name : '';
    stop(name === 'NotAllowedError' || name === 'SecurityError' ? 'blocked' : name === 'NotFoundError' || name === 'NotReadableError' ? 'missing' : 'broken');
    if (!name) closeEngine();
    unwanted = true;
};

const start = async () => {
    const mine = ++run;
    clearTimeout(sleep);
    update({ phase: 'starting', problem: null });
    try {
        const sound = await openMicrophone();
        if (mine !== run) { close(sound); return; }
        hold(sound);
        if (LETS_GO && isSpeaking()) letGo();
        const audio = context = new AudioContext();
        // Some browsers wait here for the first touch of the page
        const runs = Promise.race([audio.resume().then(() => true), new Promise<boolean>(ok => setTimeout(ok, 3000, false))]);
        await Promise.all([startEngine(), audio.audioWorklet.addModule(PARTS.worklet), runs]);
        if (mine !== run) return;
        if (!await runs) { stop(); asleep = true; return; }
        node = new AudioWorkletNode(audio, 'microphone', { channelCount: 1, channelCountMode: 'explicit', numberOfOutputs: 1 });
        const { port1, port2 } = new MessageChannel();
        node.port.postMessage(port1, [port1]);
        send({ type: 'microphone', port: port2, rate: audio.sampleRate }, [port2]);
        // Without this some browsers do not run it. It gives out silence.
        node.connect(audio.destination);
        if (stream) audio.createMediaStreamSource(stream).connect(node);
        update({ phase: 'on' });
        stayAwake();
        void keepLight();
        sendTask();
        // The app spoke while everything was getting ready
        if (away && !isSpeaking()) void comeBack();
    } catch (e) { if (mine === run) giveUp(e); }
};

export const switchOn = () => { unwanted = false; if (state.phase === 'off') void start(); };
export const switchOff = () => { unwanted = true; if (state.phase !== 'off' || state.problem) stop(); };

/** Some browsers ask on every visit whether they may use it. Only a grown-up can end that, in the settings of the browser. */
const begin = () => { if (screens > 0 && state.phase === 'off' && !unwanted && !document.hidden) void start(); };
window.addEventListener('click', () => { if (asleep) { asleep = false; begin(); } });

/** Nothing is heard while the page is in the background */
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) begin(); else if (state.phase !== 'off') stop();
});

/** A sign of the microphone is on the screen, so it goes on. Not if it was switched off with the key. */
export const enter = () => {
    screens += 1;
    begin();
    return () => {
        screens -= 1;
        // The next page may still be on its way, and going off and on again takes longer
        setTimeout(() => { if (!screens && state.phase !== 'off') stop(); }, 1000);
    };
};

const renew = () => {
    const [last, had] = [top(offers), back];
    back = top(backs);
    if (last === offer && !had === !back) return;
    offer = last;
    taskId += 1;
    update({ able: true });
    sendTask();
};
/** null = this one takes no answer now */
export const listenFor = (owner: object, next: Offer | null) => {
    offers.delete(owner);
    if (next) offers.set(owner, next);
    renew();
};
export const listenForBack = (owner: object, next: Back | null) => {
    backs.delete(owner);
    if (next) backs.set(owner, next);
    renew();
};

/** Asks for the microphone while a grown-up is there. Nothing is heard yet. */
export const askForMicrophone = async (): Promise<Problem | null> => {
    try {
        (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop());
        return null;
    } catch (e) { return e instanceof DOMException && e.name === 'NotAllowedError' ? 'blocked' : 'missing'; }
};
