const KEY = 'mathkids_reloaded';
let reloading = false;
/** True while the page is on its way to the new version */
export const isReloading = () => reloading;

/**
 * After a release the files of the old version are gone. A page that has been open since then cannot load further
 * screens, so it loads itself once more. If that does not help within a minute, the error page is shown instead.
 */
export const watchForNewVersion = () => window.addEventListener('vite:preloadError', () => {
    if (!navigator.onLine) return;
    try {
        if (Date.now() - Number(sessionStorage.getItem(KEY)) < 60_000) return;
        sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
        return;
    }
    reloading = true;
    window.location.reload();
});
