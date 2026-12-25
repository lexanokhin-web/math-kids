import { speakGerman } from './germanSpeech';

const GERMAN_NUM_WORDS: Record<number, string> = {
    0: 'null',
    1: 'eins',
    2: 'zwei',
    3: 'drei',
    4: 'vier',
    5: 'fünf',
    6: 'sechs',
    7: 'sieben',
    8: 'acht',
    9: 'neun',
    10: 'zehn',
    11: 'elf',
    12: 'zwölf',
    13: 'dreizehn',
    14: 'vierzehn',
    15: 'fünfzehn',
    16: 'sechzehn',
    17: 'siebzehn',
    18: 'achtzehn',
    19: 'neunzehn',
    20: 'zwanzig',
    25: 'fünfundzwanzig',
    30: 'dreißig',
    35: 'fünfunddreißig',
    40: 'vierzig',
    45: 'fünfundvierzig',
    50: 'fünfzig',
    55: 'fünfundfünfzig'
};

const capitalizeWord = (str: string) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

export interface GermanTimeInfo {
    colloquialRule: string;    // "Viertel nach drei", "Fünf vor halb vier", "Halb vier", etc.
    formal24: string;          // "15:15 Uhr"
    spokenText: string;        // Sentence for TTS (e.g. "Es ist Viertel nach drei.")
    displayPhrase: string;     // Combined phrase
}

export const getSmartGermanTime = (hour24: number, minutes: number): GermanTimeInfo => {
    const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const nextH12 = (h12 % 12) + 1;

    const hWord = h12 === 1 ? 'eins' : (GERMAN_NUM_WORDS[h12] || String(h12));
    const nextHWord = nextH12 === 1 ? 'eins' : (GERMAN_NUM_WORDS[nextH12] || String(nextH12));
    const hUhrWord = h12 === 1 ? 'ein' : (GERMAN_NUM_WORDS[h12] || String(h12));

    let colloquialRule = '';

    if (minutes === 0) {
        colloquialRule = `${capitalizeWord(hUhrWord)} Uhr`;
    } else if (minutes === 5) {
        colloquialRule = `Fünf nach ${hWord}`;
    } else if (minutes === 10) {
        colloquialRule = `Zehn nach ${hWord}`;
    } else if (minutes === 15) {
        colloquialRule = `Viertel nach ${hWord}`;
    } else if (minutes === 20) {
        colloquialRule = `Zwanzig nach ${hWord}`;
    } else if (minutes === 25) {
        colloquialRule = `Fünf vor halb ${nextHWord}`;
    } else if (minutes === 30) {
        colloquialRule = `Halb ${nextHWord}`;
    } else if (minutes === 35) {
        colloquialRule = `Fünf nach halb ${nextHWord}`;
    } else if (minutes === 40) {
        colloquialRule = `Zwanzig vor ${nextHWord}`;
    } else if (minutes === 45) {
        colloquialRule = `Viertel vor ${nextHWord}`;
    } else if (minutes === 50) {
        colloquialRule = `Zehn vor ${nextHWord}`;
    } else if (minutes === 55) {
        colloquialRule = `Fünf vor ${nextHWord}`;
    } else if (minutes < 25) {
        const mWord = GERMAN_NUM_WORDS[minutes] || String(minutes);
        colloquialRule = `${capitalizeWord(mWord)} nach ${hWord}`;
    } else if (minutes < 30) {
        const diff = 30 - minutes;
        const diffWord = GERMAN_NUM_WORDS[diff] || String(diff);
        colloquialRule = `${capitalizeWord(diffWord)} vor halb ${nextHWord}`;
    } else if (minutes < 35) {
        const diff = minutes - 30;
        const diffWord = GERMAN_NUM_WORDS[diff] || String(diff);
        colloquialRule = `${capitalizeWord(diffWord)} nach halb ${nextHWord}`;
    } else {
        const diff = 60 - minutes;
        const diffWord = GERMAN_NUM_WORDS[diff] || String(diff);
        colloquialRule = `${capitalizeWord(diffWord)} vor ${nextHWord}`;
    }

    const formattedH = hour24 < 10 ? `0${hour24}` : `${hour24}`;
    const formattedM = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const formal24 = `${formattedH}:${formattedM} Uhr`;

    // Strictly speaks the time itself: "Es ist Viertel nach drei." / "Es ist halb vier."
    const spokenText = `Es ist ${colloquialRule}.`;
    const displayPhrase = colloquialRule;

    return {
        colloquialRule,
        formal24,
        spokenText,
        displayPhrase
    };
};

export const speakGermanTime = (text: string): Promise<void> => new Promise(resolve => speakGerman(text, resolve));
