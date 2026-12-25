// Runs next to the sound card: passes the microphone on in pieces of 0.1 s, nothing is kept
declare const sampleRate: number;
declare const registerProcessor: (name: string, processor: new () => AudioWorkletProcessor) => void;
declare class AudioWorkletProcessor { readonly port: MessagePort }

class Microphone extends AudioWorkletProcessor {
    private out: MessagePort | null = null;
    private piece = new Float32Array(Math.round(sampleRate / 10));
    private filled = 0;

    constructor() {
        super();
        this.port.onmessage = e => { this.out = e.data as MessagePort | null; };
    }

    process([input]: Float32Array[][]) {
        const sound = input[0];
        if (!sound || !this.out) return true;
        for (let from = 0; from < sound.length;) {
            const part = sound.subarray(from, from + this.piece.length - this.filled);
            this.piece.set(part, this.filled);
            this.filled += part.length;
            from += part.length;
            if (this.filled < this.piece.length) break;
            this.out.postMessage(this.piece, [this.piece.buffer]);
            this.piece = new Float32Array(this.piece.length || Math.round(sampleRate / 10));
            this.filled = 0;
        }
        return true;
    }
}
registerProcessor('microphone', Microphone);
