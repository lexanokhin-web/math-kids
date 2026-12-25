import { useSyncExternalStore } from 'react';

/** How the app looks, moves and sounds on this device */
export interface Comfort {
    /** Size of the letters in percent */
    text: number;
    /** No animations, also where the device itself does not ask for it */
    calm: boolean;
    /** Speed of the voice, 1 = as recorded */
    speed: number;
    /** Sounds and voice, 0 to 100 */
    volume: number;
}

export const TEXT_SIZES = [100, 112.5, 125];
export const VOICE_SPEEDS = [0.8, 1, 1.2];
const KEYS: Record<keyof Comfort, string> = { text: 'mathkids_text_size', calm: 'mathkids_calm', speed: 'mathkids_voice_speed', volume: 'mathkids_volume' };

const stored = (key: keyof Comfort) => localStorage.getItem(KEYS[key]);
const oneOf = (list: number[], value: string | null, fallback: number) => (list.includes(Number(value)) ? Number(value) : fallback);
const load = (): Comfort => {
    const volume = Number(stored('volume') ?? NaN);
    return {
        text: oneOf(TEXT_SIZES, stored('text'), 100),
        calm: stored('calm') === 'true',
        speed: oneOf(VOICE_SPEEDS, stored('speed'), 1),
        volume: volume >= 0 && volume <= 100 ? volume : 100,
    };
};

let comfort = load();
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getComfort = () => comfort;
export const useComfort = () => useSyncExternalStore(subscribe, getComfort);

/** Sizes in the styles are given in rem, so everything follows the size of the page, see settings.css */
export const applyComfort = () => {
    const root = document.documentElement;
    root.style.setProperty('--text-size', String(comfort.text / 100));
    root.classList.toggle('calm', comfort.calm);
};

export const setComfort = (change: Partial<Comfort>) => {
    comfort = { ...comfort, ...change };
    for (const key of Object.keys(change) as (keyof Comfort)[]) localStorage.setItem(KEYS[key], String(comfort[key]));
    applyComfort();
    listeners.forEach(fn => fn());
};

/** For confetti and other movement made by scripts */
export const isCalm = () => comfort.calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
