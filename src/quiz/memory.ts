import { audioId } from '../audio/id';
import type { Memory } from './core';

/** Which tasks a child has done in every quiz: a string of signs for each game, the task done last at the end. More than all questions about the world together. Games with numbers need less. */
const KEY = 'mathkids_seen', SIGN = 6, MOST = 4500;
const signOf = (key: string) => audioId(key).slice(0, SIGN);
const read = (): Record<string, string> => {
    try {
        const all = JSON.parse(localStorage.getItem(KEY) ?? '{}') as unknown;
        return all && typeof all === 'object' ? all as Record<string, string> : {};
    } catch { return {}; }
};

export const memoryOf = (game: string, most = MOST): Memory => {
    const stored = read()[game];
    let signs: string[] = typeof stored === 'string' ? stored.match(new RegExp(`.{${SIGN}}`, 'g')) ?? [] : [];
    let places = new Map(signs.map((sign, i) => [sign, i]));
    return {
        when: key => places.get(signOf(key)),
        add: key => {
            const sign = signOf(key);
            signs = [...signs.filter(s => s !== sign), sign].slice(-most);
            places = new Map(signs.map((s, i) => [s, i]));
            try { localStorage.setItem(KEY, JSON.stringify({ ...read(), [game]: signs.join('') })); } catch { /* full or blocked: only known until the game is closed */ }
        },
    };
};
/** For the games with numbers: there is always something new */
export const FEW = 400;
/** Everything as one text, empty for a new child on the device */
export const takeTasks = () => localStorage.getItem(KEY) ?? '';
export const putTasks = (all: string) => { if (all) localStorage.setItem(KEY, all); else localStorage.removeItem(KEY); };
