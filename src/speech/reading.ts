import { soundDistance } from './sounds';

/** The words of a text as the recogniser knows them. Every word keeps its place, a dash becomes an empty one. */
export const readingWords = (text: string) => text.split(/\s+/).filter(Boolean).map(word => word.toLowerCase().replace(/[^a-zäöüß]/g, ''));

const fits = (heard: string, target: string) => heard === target || (target.length > 3 && soundDistance(heard, target) <= 1);

/**
 * How many words are read after hearing these? Starts behind the `from` words that were read before.
 * A child may stumble, repeat a word or miss one. Words the recogniser cannot know (`null`) are passed over.
 */
export const follow = (target: (string | null)[], from: number, heard: string[]) => {
    let at = from;
    const skip = (i: number) => { while (i < target.length && !target[i]) i++; return i; };
    heard.forEach((word, i) => {
        for (let next = skip(at), missed = 0; missed < 3 && next < target.length; next = skip(next + 1), missed++) if (fits(word, target[next]!)) {
            // Short words are everywhere: behind a gap they only count together with the word after them
            const after = target[skip(next + 1)];
            if (!missed || word.length > 4 || (after && heard[i + 1] && fits(heard[i + 1], after))) at = next + 1;
            break;
        }
    });
    return at > from && skip(at) === target.length ? target.length : at;
};
