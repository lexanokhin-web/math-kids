// The recogniser as scripts/speech/vosk-plugin.ts takes it out of the package
declare module '@lichess-org/vosk-browser/dist/vosk.worker.js' {
    export interface Recognizer {
        SetWords(on: boolean): void;
        /** True at the end of an utterance */
        AcceptWaveform(samples: number, count: number): boolean;
        Result(): string;
        PartialResult(): string;
        FinalResult(): string;
        delete(): void;
    }
    export interface Model { delete(): void }
    export interface Vosk {
        FS: { mkdirTree(path: string): void; writeFile(path: string, data: Uint8Array, options?: { canOwn: boolean }): void; unlink(path: string): void };
        HEAPF32: Float32Array;
        _malloc(bytes: number): number;
        _free(at: number): void;
        SetLogLevel(level: number): void;
        Model: new (path: string) => Model;
        Recognizer: new (model: Model, rate: number, phrases: string) => Recognizer;
    }
    const create: (options: { wasmBinary: ArrayBuffer; print?: (text: string) => void; printErr?: (text: string) => void }) => Promise<Vosk>;
    export default create;
}
