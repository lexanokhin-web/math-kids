export type DayTime = 'morning' | 'day' | 'evening' | 'night';

/** Part of the day with its sky */
export const dayTime = (hour24: number): { key: DayTime; name: string; icon: string } =>
    hour24 >= 6 && hour24 < 12 ? { key: 'morning', name: 'Morgen', icon: '🌅' }
        : hour24 >= 12 && hour24 < 18 ? { key: 'day', name: 'Nachmittag', icon: '☀️' }
            : hour24 >= 18 && hour24 < 22 ? { key: 'evening', name: 'Abend', icon: '🌇' }
                : { key: 'night', name: 'Nacht', icon: '🌙' };

export const formatTime = (h: number, m: number) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

/** Choices of the child that hold for all clock games */
export const readClockPrefs = () => ({ use24: localStorage.getItem('mathkids_clock_24h') !== 'false', colored: localStorage.getItem('mathkids_clock_hands_style') !== 'monochrome' });
export const saveUse24 = (on: boolean) => localStorage.setItem('mathkids_clock_24h', String(on));
export const saveColored = (on: boolean) => localStorage.setItem('mathkids_clock_hands_style', on ? 'bicolor' : 'monochrome');
