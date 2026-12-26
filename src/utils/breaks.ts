const KEY = 'mathkids_break';
/** Minutes until a break, 0 = no reminder */
export const BREAKS = [0, 20, 30, 45];
export const getBreak = () => {
    const minutes = Number(localStorage.getItem(KEY));
    return BREAKS.includes(minutes) ? minutes : 0;
};
export const setBreak = (minutes: number) => localStorage.setItem(KEY, String(minutes));

const SECONDS = 15;
let active = 0;
let hiddenAt = 0;
/** Counts only while the app is on the screen. Being away for ten minutes is a break as well. */
export const countActiveTime = () => {
    const onChange = () => {
        if (document.hidden) hiddenAt = Date.now();
        else if (hiddenAt && Date.now() - hiddenAt > 10 * 60_000) active = 0;
    };
    const timer = setInterval(() => { if (!document.hidden) active += SECONDS; }, SECONDS * 1000);
    document.addEventListener('visibilitychange', onChange);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onChange); };
};

export const breakIsDue = () => getBreak() > 0 && active >= getBreak() * 60;
/** Sent at the end of a round: whoever plays the same game with the voice for a long time never opens another page */
export const ROUND_OVER = 'mathkids-round-over';
/** After the break the counting starts again */
export const breakIsOver = () => { active = 0; };
