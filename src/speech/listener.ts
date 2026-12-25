import { isSpeaking, watchSpeaking } from '../audio/player';
import { GAME_SOUND } from '../utils/soundManager';
import type { FromWorker, Task, ToWorker } from './messages';
import { PARTS } from './store';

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
}
export type Heard = Extract<FromWorker, { type: 'heard' | 'read' }>;

let state: Listening = { phase: 'off', problem: null, hearing: false, paused: false, able: true };
const listeners = new Set<() => void>();
const update = (change: Partial<Listening>) => { state = { ...state, ...change }; listeners.forEach(fn => fn()); };
export const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getListening = () => state;

/** The child switched it on. Stays so from game to game until the child switches it off, and is forgotten when the app is closed. */
let wanted = false;
/** Screens that can use an answer */
let screens = 0;
/** Raised by every start and stop: whatever still arrives from before is ignored */
let run = 0;

interface Offer { task: Task; hear: (heard: Heard) => void }
/** Everything on the screen that takes an answer. A window in front of the game comes last, so the last one counts. */
const offers = new Map<object, Offer>();
let offer: Offer | null = null;
let taskId = 0;

let worker: Worker | null = null;
let engine: Promise<void> | null = null;
let sleep = 0;
let stream: MediaStream | null = null;
let context: AudioContext | null = null;

const send = (message: ToWorker, transfer: Transferable[] = []) => worker?.postMessage(message, transfer);

/** After a tone it takes a moment until the room is quiet again */
const TONE = 700;
let tone = 0;
const isQuiet = () => !isSpeaking() && !tone;
const sendTask = () => {
    if (state.phase !== 'on') return;
    update({ paused: isSpeaking(), hearing: false });
    send({ type: 'task', id: taskId, task: isQuiet() && offer ? offer.task : null });
};
watchSpeaking(sendTask);
window.addEventListener(GAME_SOUND, () => {
    clearTimeout(tone);
    tone = window.setTimeout(() => { tone = 0; sendTask(); }, TONE);
    sendTask();
});

/** Nobody speaks: the microphone does not stay on for a child that went away */
const LONELY = 180_000;
let lonely = 0;
const stayAwake = () => { clearTimeout(lonely); lonely = window.setTimeout(() => switchOff(), LONELY); };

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
        else offer?.hear(data);
    };
    send({ type: 'load', model: PARTS.model, wasm: PARTS.wasm });
});

/** Closes the microphone. The recogniser stays ready for a minute, the next game may need it. */
const stop = (problem: Problem | null = null) => {
    run += 1;
    clearTimeout(lonely);
    stream?.getTracks().forEach(t => { t.onended = null; t.stop(); });
    stream = null;
    void context?.close().catch(() => {});
    context = null;
    send({ type: 'task', id: 0, task: null });
    clearTimeout(sleep);
    sleep = window.setTimeout(closeEngine, 60_000);
    update({ phase: 'off', problem, hearing: false, paused: false });
};

const start = async () => {
    const mine = ++run;
    clearTimeout(sleep);
    update({ phase: 'starting', problem: null });
    try {
        const sound = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        if (mine !== run) { sound.getTracks().forEach(t => t.stop()); return; }
        stream = sound;
        sound.getAudioTracks()[0].onended = () => stop('missing');
        const audio = context = new AudioContext();
        await Promise.all([startEngine(), audio.audioWorklet.addModule(PARTS.worklet), audio.resume()]);
        if (mine !== run) return;
        const node = new AudioWorkletNode(audio, 'microphone', { channelCount: 1, channelCountMode: 'explicit', numberOfOutputs: 1 });
        const { port1, port2 } = new MessageChannel();
        node.port.postMessage(port1, [port1]);
        send({ type: 'microphone', port: port2, rate: audio.sampleRate }, [port2]);
        audio.createMediaStreamSource(sound).connect(node);
        // Without this some browsers do not run it. It gives out silence.
        node.connect(audio.destination);
        update({ phase: 'on' });
        stayAwake();
        sendTask();
    } catch (e) {
        if (mine !== run) return;
        const name = e instanceof DOMException ? e.name : '';
        stop(name === 'NotAllowedError' || name === 'SecurityError' ? 'blocked' : name === 'NotFoundError' || name === 'NotReadableError' ? 'missing' : 'broken');
        if (!name) closeEngine();
        wanted = false;
    }
};

export const switchOn = () => { wanted = true; if (state.phase === 'off') void start(); };
export const switchOff = () => { wanted = false; if (state.phase !== 'off' || state.problem) stop(); };

/** Nothing is heard while the page is in the background */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (state.phase !== 'off') stop(); } else if (wanted && screens && state.phase === 'off') void start();
});

/** A screen that takes answers was opened. The microphone goes on by itself if it was on in the game before. */
export const enter = () => {
    screens += 1;
    if (wanted && state.phase === 'off') void start();
    return () => {
        screens -= 1;
        // The next task of a game may be a new screen
        setTimeout(() => { if (!screens && state.phase !== 'off') stop(); }, 300);
    };
};

/** null = this one takes no answer now */
export const listenFor = (owner: object, next: Offer | null) => {
    offers.delete(owner);
    if (next) offers.set(owner, next);
    const last = [...offers.values()].at(-1) ?? null;
    if (last === offer) return;
    offer = last;
    taskId += 1;
    update({ able: true });
    sendTask();
};

/** Asks for the microphone while a grown-up is there. Nothing is heard yet. */
export const askForMicrophone = async (): Promise<Problem | null> => {
    try {
        (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop());
        return null;
    } catch (e) { return e instanceof DOMException && e.name === 'NotAllowedError' ? 'blocked' : 'missing'; }
};
