import { getComfort } from './comfort';

/** Sent with every answer, true = right. Foxi listens to it. */
export const GAME_SOUND = 'mathkids-answer';
const tell = (good: boolean) => window.dispatchEvent(new CustomEvent(GAME_SOUND, { detail: good }));

// Simple sound manager using Web Audio API for UI sounds
class SoundManager {
    private ctx: AudioContext | null = null;
    private enabled: boolean = true;

    constructor() {
        this.enabled = localStorage.getItem('mathkids_sound_enabled') !== 'false';
    }

    private getCtx() {
        if (!this.ctx) {
            const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            this.ctx = new AudioContextClass();
        }
        // Phones put it to sleep after a call or in the background, and it stays silent until someone wakes it
        if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
        return this.ctx;
    }

    setEnabled(value: boolean) {
        this.enabled = value;
        localStorage.setItem('mathkids_sound_enabled', value.toString());
    }

    isEnabled() {
        return this.enabled;
    }

    playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.1) {
        volume *= getComfort().volume / 100;
        if (!this.enabled || !volume) return;
        try {
            const ctx = this.getCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);

            gain.gain.setValueAtTime(volume, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(volume / 10, ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch (e) {
            console.error('Failed to play sound', e);
        }
    }

    playClick() {
        this.playTone(440, 0.1, 'sine', 0.1);
    }

    playCorrect() {
        tell(true);
        this.playSuccess();
    }

    playSuccess() {
        this.playTone(523.25, 0.1, 'sine', 0.1); // C5
        setTimeout(() => this.playTone(659.25, 0.2, 'sine', 0.1), 100); // E5
    }

    /** Two soft low steps, not a buzzer */
    playIncorrect() {
        tell(false);
        this.playTone(330, 0.16, 'sine', 0.09); // E4
        setTimeout(() => this.playTone(262, 0.26, 'sine', 0.09), 130); // C4
    }

    playLevelUp() {
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.3, 'triangle', 0.1), i * 150);
        });
    }

    /** The rustle of a page that turns over: noise that gets brighter, swells and fades */
    playPage() {
        const volume = 0.05 * (getComfort().volume / 100), seconds = 0.5;
        if (!this.enabled || !volume) return;
        try {
            const ctx = this.getCtx(), length = Math.round(ctx.sampleRate * seconds), noise = ctx.createBuffer(1, length, ctx.sampleRate);
            noise.copyToChannel(Float32Array.from({ length }, (_, i) => (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.sqrt(i / length)) ** 2), 0);
            const paper = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
            paper.buffer = noise;
            band.type = 'bandpass';
            band.frequency.setValueAtTime(1200, ctx.currentTime);
            band.frequency.exponentialRampToValueAtTime(5000, ctx.currentTime + seconds);
            gain.gain.value = volume;
            paper.connect(band).connect(gain).connect(ctx.destination);
            paper.start();
        } catch (e) {
            console.error('Failed to play sound', e);
        }
    }

    playSticker() {
        this.playTone(880, 0.1, 'square', 0.05); // A5
        setTimeout(() => this.playTone(1760, 0.4, 'sine', 0.1), 100); // A6
    }
}

export const soundManager = new SoundManager();

export const answerSound = (right: boolean) => (right ? soundManager.playCorrect() : soundManager.playIncorrect());
