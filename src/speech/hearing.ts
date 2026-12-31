import { inWords } from '../utils/numberWords';
import { numberForms } from './phrases';
import { follow } from './reading';
import { soundDistance, soundsLikePart } from './sounds';

/**
 * Words that turn up in every room. Without them the recogniser presses whatever it hears into one of the answers:
 * "Milch" became "null" and "sagen" became "siebzehn", both without any doubt.
 */
const TALK = 'ja nein ich du er sie es wir das die der den ist sind war was wo wie wer und oder nicht auch noch mal nochmal mama papa oma komm warte weiß weißt gut so hier da bitte danke hallo kann kannst haben hat geht gehen mit von auf in zu für dann aber jetzt schon ein eine kein mehr viel weil wenn doch guck schau heute morgen spielen fertig stopp essen trinken haus kind schule lass mach los oh ach okay'.split(' ');
export const NUMBERS = [...Array.from({ length: 21 }, (_, n) => n), 30, 40, 50, 60, 70, 80, 90, 100].map(inWords);
/** What comes before an answer: "das ist sieben", "drei plus vier gleich sieben" */
const BEFORE = ['das ist', 'es ist', 'es sind', 'das sind', 'ich glaube', 'gleich', 'ist gleich', 'plus', 'minus', 'mal', 'macht'];
/** The recogniser's own word for any other sound */
export const NOISE = '[unk]';

const times = (text: string, n: number) => Array<string>(n).fill(text);

/**
 * The list for the recogniser. The more often a text is in it, the likelier it is: the answers count `weight` times.
 * Words that sound like an answer are left out, they would only steal it.
 */
export const wordList = (answers: string[][], { weight = 12, others = NUMBERS, asks = [] }: { weight?: number; others?: string[]; asks?: string[] } = {}): string[] => {
    const said = [...new Set(answers.flat().flatMap(form => form.split(' ')))];
    const steals = (word: string) => said.some(s => soundDistance(word, s) <= 1.5 || soundsLikePart(word, s));
    return [
        ...answers.flatMap(forms => forms.flatMap((form, i) => times(form, i ? Math.ceil(weight / 2) : weight))),
        ...(others === NUMBERS ? NUMBERS.filter(word => !said.some(s => soundDistance(word, s) <= 1.5)) : others),
        ...[...BEFORE, ...TALK].filter(text => !text.split(' ').some(steals)),
        // Whoever can say "ja" can say "nein", it must not become "neun"
        // The question itself, for those who read it aloud
        ...asks.flatMap(text => times(text, 3)),
        ...(said.includes('ja') && !said.includes('nein') ? times('nein', 4) : []),
        ...times(NOISE, 4),
    ];
};

/** What may be said around a wish: "ich möchte bitte Plus spielen" */
const WISH = 'ich möchte will mag nehme wir wollen gern gerne bitte und dann jetzt heute auch mal noch nochmal das den die zu zur zum spiel spielen üben machen lernen öffne öffnen'.split(' ');
/** More of what is said at home all day. Without "muss" the words "ich muss" opened "Minus". */
const HOME = 'muss musst müssen darf darfst willst soll sollst hast habe hatte bist sind mach machst macht machten gehst kommt kommst kommen gib gibt geben nimm nimmst nehmen sag sagst sagt sagen sieh siehst sehen hör hörst hören hol holen lauf laufen schlaf schlafen denn warum wann wohin mein meine meinen dein deine mir dir mich dich uns euch ihr ihm ihn alle alles etwas nichts niemand einer keine schön lieb müde laut leise schnell langsam groß große klein kleine alt neu kalt warm gestern gleich immer nie wieder zusammen allein alleine draußen drinnen oben unten raus rein weg hin her halt moment genau richtig falsch klar super toll vielleicht bisschen wenig erste letzte guten abend nacht hause zimmer bett tisch stuhl tür fenster hund katze ball auto wasser milch saft brot apfel buch handy telefon fernseher film musik lied kinder junge mädchen baby opa frau mann tschüss am im an um bei nach vor über unter bis von aus wegen'.split(' ');
/**
 * The list for a menu. Here nobody waits for an answer, and whatever is taken for a name opens a page.
 * So the words of a room stay in it, also those that sound like a name.
 */
export const wishList = (names: string[][], extras: string[][]): string[] => {
    const said = [...names, ...extras].flat();
    return [...said.flatMap(form => times(form, 4)), ...new Set([...TALK, ...WISH, ...HOME].filter(word => !said.includes(word))), ...times(NOISE, 4)];
};

export interface Word { word: string; conf: number }
export interface Heard { /** Position of the answer, null when nothing fits */ answer: number | null; /** 0 to 1 */ sure: number }
const NOTHING: Heard = { answer: null, sure: 0 };

/**
 * Which answer was said? Only one that stands alone or behind "das ist" counts, everything else was not meant for the app.
 * Behind the first `count` come the other words, like "zurück". They count alone only: "ich komme gleich zurück" is just talk.
 */
export const understand = (words: Word[], answers: string[][], count = answers.length): Heard => {
    const clear = words.filter(w => w.word !== NOISE);
    if (!clear.length) return NOTHING;
    const text = clear.map(w => w.word).join(' ');
    // Something unknown before or after it: perhaps this was not meant as an answer
    const doubt = clear.length < words.length ? 0.5 : 1;
    const sureOf = (from: number) => doubt * clear.slice(from).reduce((low, w) => Math.min(low, w.conf), 1);
    const exact = answers.findIndex(forms => forms.includes(text));
    if (exact >= 0) return { answer: exact, sure: sureOf(0) };
    // "drei plus vier ist gleich sieben", "nein, acht": what counts comes last
    let start = clear.length;
    while (start && !/^(ist|sind|gleich|macht|glaube|ja|nein)$/.test(clear[start - 1].word)) start--;
    const rest = clear.slice(start).map(w => w.word).join(' ');
    const last = start ? answers.slice(0, count).findIndex(forms => forms.includes(rest)) : -1;
    if (last >= 0) return { answer: last, sure: sureOf(start) };
    return nearly(clear, answers);
};

/** Long answers may be said with small mistakes */
const nearly = (words: Word[], answers: string[][]): Heard => {
    const score = answers.map(forms => Math.max(0, ...forms.map(form => {
        const target = form.split(' ');
        return target.length < 3 ? 0 : (2 * inOrder(words.map(w => w.word), target)) / (words.length + target.length);
    })));
    const most = Math.max(0, ...score), best = score.indexOf(most), second = Math.max(0, ...score.filter((_, i) => i !== best));
    return most >= 0.65 && most - second >= 0.2 ? { answer: best, sure: most } : NOTHING;
};

/** Which name of a menu was said, alone or as a wish? The longest one counts: "Plus und Minus", not "Plus". */
export const understandWish = (words: Word[], names: string[][]): Heard => {
    const text = (part: Word[]) => part.map(w => w.word).join(' ');
    for (let size = words.length; size; size--) for (let from = 0; from + size <= words.length; from++) {
        const name = words.slice(from, from + size), rest = [...words.slice(0, from), ...words.slice(from + size)];
        const answer = names.findIndex(forms => forms.includes(text(name)));
        if (answer < 0 || !rest.every(w => w.word === NOISE || WISH.includes(w.word))) continue;
        return { answer, sure: name.reduce((low, w) => Math.min(low, w.conf), rest.some(w => w.word === NOISE) ? 0.5 : 1) };
    }
    return nearly(words.filter(w => w.word !== NOISE), names);
};
/** Could it still become another name? "Plus" may go on with "und Minus". */
export const mayGoOn = (text: string, names: string[][], answer: number) => {
    const words = text.split(' ');
    return names.some((forms, other) => other !== answer && forms.some(form => words.some((_, i) => form.startsWith(`${words.slice(i).join(' ')} `))));
};

/** Length of the longest row of words both texts have in the same order */
const inOrder = (a: string[], b: string[]) => {
    let row = Array<number>(b.length + 1).fill(0);
    for (const x of a) row = b.reduce<number[]>((next, y, j) => { next.push(x === y ? row[j] + 1 : Math.max(row[j + 1], next[j])); return next; }, [0]);
    return row[b.length];
};

/** The list for any number up to `upTo`. What children usually say instead of the right one counts more: a little beside it, ten off, digits swapped. */
export const numberList = (right: number, upTo: number, extras: string[][] = [], asks: string[] = []) => {
    const near = new Set([0, 1, -1, 2, -2, 3, -3, 10, -10].map(d => right + d));
    if (right > 9 && right < 100) near.add((right % 10) * 10 + Math.floor(right / 10));
    const others = [
        ...Array.from({ length: Math.min(upTo, 99) + 1 }, (_, n) => inWords(n)),
        ...Array.from({ length: Math.min(9, Math.floor(upTo / 100)) }, (_, i) => inWords((i + 1) * 100)),
        ...(upTo >= 100 ? ['hundert'] : []), ...(upTo >= 1000 ? ['tausend'] : []),
        // Among so many numbers "null" is heard as "neun"
    ].filter(word => right || word !== 'neun');
    return wordList([...[...near].filter(n => n >= 0 && n <= upTo).map(numberForms), ...extras], { weight: 4, others, asks });
};

/** The question on the screen while a child may still be reading it aloud */
export interface Asked {
    /** Its words, null where the recogniser does not know one */
    parts: (string | null)[];
    /** Where each of its texts ends */
    ends: number[];
    /** So many of them were read already */
    read: number;
}
/**
 * Takes the reading aloud out of what was heard. Gives back what is left as an answer, or null if nobody has answered yet.
 * "Was reimt sich auf Haus" is no answer, "Was reimt sich auf Haus … Maus" is one. `busy`: the child is probably still reading.
 */
export const withoutQuestion = (words: Word[], asked: Asked, answers: string[][], busy: boolean): Word[] | null => {
    const { parts } = asked, inAnswers = new Set(answers.flat().flatMap(form => form.split(' ')));
    // Words that can only come from the question
    const own = new Set(parts.filter((p): p is string => p !== null && !inAnswers.has(p)));
    const last = words.map(w => own.has(w.word)).lastIndexOf(true), reads = words.filter(w => own.has(w.word)).length;
    if (last >= 0) {
        const text = words.map(w => w.word);
        asked.read = Math.max(asked.read, follow(parts, asked.read, text));
        // "das ist sieben" may share a small word with the question
        if (reads === 1 && !busy && asked.read < 2) return words;
        // What comes behind the last words of the question is the answer. The end of the question may be a word of an answer: "3 + 4", "7 oder 9".
        for (const [i, end] of asked.ends.entries()) {
            const piece = parts.slice(i ? asked.ends[i - 1] : 0, end), at = piece.map(p => p !== null && own.has(p)).lastIndexOf(true);
            if (at < 0 || piece[at] !== text[last]) continue;
            const tail = piece.slice(at + 1).filter(p => p !== null), rest = words.slice(last + 1).filter(w => w.word !== NOISE);
            if (rest.length <= tail.length || !tail.every((p, k) => rest[k].word === p)) continue;
            asked.read = Math.max(asked.read, end);
            return rest.slice(tail.length);
        }
        return null;
    }
    // In the middle of the question: the next word of it, not the answer
    if (asked.read > 0 && asked.read < parts.length && busy && words.length === 1 && parts.slice(asked.read, asked.read + 3).includes(words[0].word)) { asked.read += 1; return null; }
    const strange = words.filter(w => w.word === NOISE).length;
    // Much that is unknown: a text is read or people talk
    return strange > 2 && strange < words.length ? null : words;
};

/** Several answers one after the other: the child reads aloud what there is to choose from. Gives back the last one of them. "Acht, nein, neun" is a child that thinks again. */
export const readsAnswers = (words: Word[], answers: string[][]): number | null => {
    const text = ` ${words.map(w => w.word).join(' ')} `;
    const at = answers.map(forms => Math.max(...forms.map(form => text.lastIndexOf(` ${form} `))));
    return !text.includes(' nein ') && at.filter(i => i >= 0).length > 1 ? at.indexOf(Math.max(...at)) : null;
};
