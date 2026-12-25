/** Rough German pronunciation, one sign per sound: enough to tell which answers sound alike */
const RULES: [RegExp, string][] = [
    [/[^a-zäöüß]/g, ''],
    [/sch/g, 'S'], [/^s(?=[pt])/g, 'S'], [/ch/g, 'X'], [/ph/g, 'f'], [/qu/g, 'kv'], [/ck/g, 'k'], [/tz|z/g, 'C'], [/x/g, 'ks'], [/ng/g, 'N'],
    [/ie/g, 'i'], [/ei|ai|ey|ay/g, 'A'], [/eu|äu/g, 'O'], [/au/g, 'U'],
    [/([aeiouäöüyAOU])h/g, '$1'], [/ä/g, 'e'], [/ü/g, 'y'], [/ß/g, 's'], [/w/g, 'V'], [/v/g, 'f'], [/c/g, 'k'],
    [/(.)\1+/g, '$1'], [/ig$/g, 'iX'], [/dt$|d$/g, 't'], [/b$/g, 'p'], [/g$/g, 'k'],
];
export const soundsOf = (word: string) => RULES.reduce((w, [from, to]) => w.replace(from, to), word.toLowerCase());

const VOWELS = 'aeiouyöAOU';
const ALIKE = ['mnN', 'bp', 'dt', 'gk', 'fV', 'sSCX', 'rl'];
const swap = (a: string, b: string) => (a === b ? 0 : (VOWELS.includes(a) && VOWELS.includes(b)) || ALIKE.some(g => g.includes(a) && g.includes(b)) ? 0.5 : 1);

/** How many sounds have to change to turn one into the other. Close ones ("neun", "nein") count half. */
const distance = (x: string, y: string) => {
    let row = Array.from({ length: y.length + 1 }, (_, i) => i);
    for (let i = 1; i <= x.length; i++) {
        const next = [i];
        for (let j = 1; j <= y.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + swap(x[i - 1], y[j - 1]));
        row = next;
    }
    return row[y.length];
};
const joined = (text: string) => text.split(/\s+/).map(soundsOf).join('');

export const soundDistance = (a: string, b: string) => distance(joined(a), joined(b));

/** Is the long word likely to be heard as this short one plus something? "dreißig" as "drei ich", "sieben" as "wie du" */
export const soundsLikePart = (short: string, long: string) => {
    const [x, y] = [soundsOf(short), soundsOf(long)];
    return y.length > x.length && Math.min(distance(x, y.slice(0, x.length)), distance(x, y.slice(-x.length))) <= 1;
};

/** So close that the recogniser may mix them up: "fünfzehn" and "fünfzig", "zehn" and "vierzehn" */
export const isAlike = (a: string, b: string) => {
    const [x, y] = [joined(a), joined(b)];
    return distance(x, y) <= 2 || (x.length > 2 && y.length > 2 && (x.endsWith(y) || y.endsWith(x)));
};

/** The same word with another ending: "Hunde" and "Hunden". Endings are too weak to tell them apart. */
export const sameStart = (a: string, b: string) => {
    const [x, y] = [joined(a), joined(b)];
    let same = 0;
    while (same < x.length && x[same] === y[same]) same++;
    return Math.max(x.length, y.length) - same <= 2 && [...x.slice(0, same)].some(s => VOWELS.includes(s));
};
