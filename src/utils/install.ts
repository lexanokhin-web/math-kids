import { useSyncExternalStore } from 'react';

/** Sent by Chrome and Edge when the page can be installed as an app */
interface InstallPrompt extends Event { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }

let offer: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const set = (next: InstallPrompt | null) => { offer = next; listeners.forEach(fn => fn()); };

/** The offer comes once, soon after the start. It is kept for the page for parents, children should not install anything. */
export const watchForInstall = () => {
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); set(e as InstallPrompt); });
    window.addEventListener('appinstalled', () => set(null));
};

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
/** iPads say they are a Mac, but no Mac has a touchscreen */
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** What can be done on this device: a button, the way through the menu of Safari, or nothing */
export const useInstall = (): 'button' | 'safari' | null =>
    useSyncExternalStore(subscribe, () => (isInstalled() ? null : offer ? 'button' : isApple() ? 'safari' : null));
export const install = async () => {
    const answer = await offer?.prompt();
    // The browser allows only one question per offer
    if (answer) set(null);
};
