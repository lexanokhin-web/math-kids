/**
 * Words that are no answer but do something, see EXTRAS in phrases.ts: "ja" and "nein" when Foxi is not sure, "Hilfe" asks for help,
 * "weiter" leaves out a sentence while reading, "zurück" leaves the page, "hoch" and "runter" move a long menu.
 */
export type Extra = 'yes' | 'no' | 'help' | 'next' | 'back' | 'up' | 'down';

/** What the app wants to hear. `asks` are the texts of the question on the screen: many children read them aloud first, and that is no answer. */
export type Task =
    /** One of the visible answers. For each of them everything that may be said, see phrases.ts. `right` is null where all of them are fine, like in a menu. */
    | { kind: 'answers'; forms: string[][]; right: number | null; extras?: Extra[]; asks?: string[] }
    /** Any number, for games where it is typed */
    | { kind: 'number'; upTo: number; right: number; extras?: Extra[]; asks?: string[] }
    /** The words of a text in their order */
    | { kind: 'reading'; words: string[]; extras?: Extra[] };

/** Where the child may go on: a word instead of the button */
export const NEXT_FORMS = ['weiter', 'fertig', 'okay'];
export const NEXT: Task = { kind: 'answers', forms: [NEXT_FORMS], right: 0 };

export type Verdict =
    | 'right'
    /** Clearly another answer, heard twice */
    | 'wrong'
    /** Perhaps this one: the app asks and nothing is counted */
    | 'maybe'
    | 'nothing'
    | Extra;

export type ToWorker =
    | { type: 'load'; model: string; wasm: string }
    | { type: 'microphone'; port: MessagePort; rate: number }
    /** null = nobody has to answer now, sound is thrown away */
    | { type: 'task'; id: number; task: Task | null };

export type FromWorker =
    | { type: 'ready' }
    | { type: 'broken'; reason: string }
    /** Whether the recogniser knows words for every answer of this task */
    | { type: 'able'; id: number; able: boolean }
    /** Someone began or stopped speaking */
    | { type: 'hearing'; on: boolean }
    /** `answer` is its position, or the number itself where any number is possible */
    | { type: 'heard'; id: number; verdict: Verdict; answer: number | null }
    /** So many words of the text were read */
    | { type: 'read'; id: number; count: number };
