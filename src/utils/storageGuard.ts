/**
 * Everything the app remembers is in localStorage. With blocked cookies, in some private windows or on a full disk the
 * browser throws at every access, and the page stayed white. This file is imported before anything else and then puts
 * a stand-in there: the app works as usual and only forgets everything when it is closed.
 */
const works = () => {
    try {
        const key = 'mathkids_probe';
        window.localStorage.setItem(key, '1');
        window.localStorage.removeItem(key);
        return true;
    } catch {
        return false;
    }
};

/** False when nothing can be kept until the next visit */
export const storageWorks = works();

if (!storageWorks) {
    const memory = new Map<string, string>();
    // A full storage can still be read
    try { for (const [key, value] of Object.entries(window.localStorage)) memory.set(key, String(value)); } catch { /* blocked */ }
    const standIn: Storage = {
        get length() { return memory.size; },
        key: index => [...memory.keys()][index] ?? null,
        getItem: key => memory.get(key) ?? null,
        setItem: (key, value) => { memory.set(key, String(value)); },
        removeItem: key => { memory.delete(key); },
        clear: () => memory.clear(),
    };
    Object.defineProperty(window, 'localStorage', { value: standIn, configurable: true });
}

/** Forgotten when the tab is closed. Where it is blocked, it stays empty. */
export const session = {
    get: (key: string) => { try { return window.sessionStorage.getItem(key); } catch { return null; } },
    set: (key: string, value: string) => { try { window.sessionStorage.setItem(key, value); } catch { /* blocked or full */ } },
    remove: (key: string) => { try { window.sessionStorage.removeItem(key); } catch { /* blocked */ } },
};
