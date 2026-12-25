/** Words that are no answer but do something: "ja" and "nein" when Foxi is not sure, "Hilfe" asks for help. See EXTRAS in phrases.ts */
export type Extra = 'yes' | 'no' | 'help';

/** What the app wants to hear */
export type Task =
    /** One of the visible answers. For each of them everything that may be said, see phrases.ts. `right` is null where all of them are fine. */
    | { kind: 'answers'; forms: string[][]; right: number | null; extras?: Extra[] }
    /** Any number, for games where it is typed */
    | { kind: 'number'; upTo: number; right: number; extras?: Extra[] }
    /** The words of a text in their order */
    | { kind: 'reading'; words: string[] };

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
