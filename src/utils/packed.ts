import { WORDS } from './saveWords';

/** Kinds of values. The kind is in the last three bits of a number, the rest is a size, a place or the value itself. */
const WORD = 0, TEXT = 1, INT = 2, LIST = 3, OBJECT = 4, WORDS_ONLY = 5, OTHER = 6;
/** For OTHER: these three, everything above is the length of a JSON text */
const FIXED = [null, false, true];
const places = new Map<unknown, number>(WORDS.map((word, i) => [word, i]));

/** JSON in few bytes, so that a save game fits into a code for the camera. Lists of known words lose their order. */
export const pack = (value: unknown) => {
    const out: number[] = [];
    // Seven bits per byte, the eighth says that more follows
    const number = (n: number) => { for (; n > 127; n = Math.floor(n / 128)) out.push((n % 128) + 128); out.push(n); };
    const start = (kind: number, size: number) => number(size * 8 + kind);
    const text = (kind: number, content: string, add = 0) => {
        const bytes = new TextEncoder().encode(content);
        start(kind, bytes.length + add);
        bytes.forEach(byte => out.push(byte));
    };
    const write = (v: unknown): void => {
        if (typeof v === 'string') {
            const place = places.get(v);
            if (place === undefined) text(TEXT, v);
            else start(WORD, place);
        } else if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 2 ** 40) {
            start(INT, v);
        } else if (Array.isArray(v)) {
            const known = [...new Set(v.map(x => places.get(x)))].filter(place => place !== undefined).sort((a, b) => a - b);
            if (v.length && known.length === v.length) {
                start(WORDS_ONLY, v.length);
                // Only the steps from one place to the next
                known.forEach((place, i) => number(place - (i ? known[i - 1] : 0)));
            } else {
                start(LIST, v.length);
                v.forEach(write);
            }
        } else if (typeof v === 'object' && v !== null) {
            const entries = Object.entries(v);
            start(OBJECT, entries.length);
            entries.flat().forEach(write);
        } else {
            const fixed = FIXED.indexOf(v as null);
            if (fixed >= 0) start(OTHER, fixed);
            else text(OTHER, JSON.stringify(v) ?? 'null', FIXED.length);
        }
    };
    write(value);
    return Uint8Array.from(out);
};

/** Throws when the bytes are damaged or cut off */
export const unpack = (bytes: Uint8Array): unknown => {
    let at = 0;
    const number = () => {
        let n = 0;
        for (let unit = 1; unit < 2 ** 50; unit *= 128) {
            if (at >= bytes.length) break;
            const byte = bytes[at++];
            n += (byte % 128) * unit;
            if (byte < 128) return n;
        }
        throw new Error('cut off');
    };
    const text = (length: number) => new TextDecoder().decode(bytes.subarray(at, at += length));
    const word = (place: number) => {
        if (place >= WORDS.length) throw new Error('from a newer version');
        return WORDS[place];
    };
    const read = (): unknown => {
        const head = number(), kind = head % 8, size = Math.floor(head / 8);
        if (kind === WORD) return word(size);
        if (kind === INT) return size;
        if (kind === OTHER && size < FIXED.length) return FIXED[size];
        // Everything below takes at least one byte per entry, so a wrong size cannot fill the memory
        const length = kind === OTHER ? size - FIXED.length : size;
        if (length > bytes.length - at) throw new Error('cut off');
        if (kind === TEXT) return text(length);
        if (kind === OTHER) return JSON.parse(text(length));
        if (kind === LIST) return Array.from({ length }, read);
        if (kind === OBJECT) return Object.fromEntries(Array.from({ length }, () => [read(), read()]));
        if (kind !== WORDS_ONLY) throw new Error('unknown kind');
        let place = 0;
        return Array.from({ length }, () => word(place += number()));
    };
    return read();
};
