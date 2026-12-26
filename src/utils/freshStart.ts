const KEY = 'mathkids_reloaded';
const HOUR = 3_600_000;
let reloading = false;
/** True while the page is on its way to the new version */
export const isReloading = () => reloading;
const reload = () => { reloading = true; window.location.reload(); };

/** A newer version was stored while this page was open */
let outdated = false;
/** It comes together with the next page, never in the middle of a task */
export const takeNewVersion = () => { if (outdated) reload(); };

export const watchForNewVersion = () => {
    // After a release the files of the old version are gone. A page that has been open since then cannot load further
    // screens, so it loads itself once more. If that does not help within a minute, the error page is shown instead.
    window.addEventListener('vite:preloadError', () => {
        if (!navigator.onLine) return;
        try {
            if (Date.now() - Number(sessionStorage.getItem(KEY)) < 60_000) return;
            sessionStorage.setItem(KEY, String(Date.now()));
        } catch {
            return;
        }
        reload();
    });

    const worker = navigator.serviceWorker;
    if (!worker) return;
    // On the very first visit one takes over as well, that is no newer version
    let known = Boolean(worker.controller), asked = Date.now();
    worker.addEventListener('controllerchange', () => { outdated = known; known = true; });
    // The browser looks for a new version only when a page is loaded, but on a tablet the app stays open for days
    document.addEventListener('visibilitychange', () => {
        if (document.hidden || Date.now() - asked < HOUR) return;
        asked = Date.now();
        void worker.getRegistration().then(found => found?.update()).catch(() => { /* no internet: tried again later */ });
    });
};
