// Reads and writes the few file formats a small Vosk model is made of (OpenFst graphs and Kaldi matrices)

const FST = 2125659606, SYMBOLS = 2125658996, ADD_ON = 446681434;

const reader = buf => {
    let at = 0;
    const next = (size, get) => { const v = get(at); at += size; return v; };
    const self = {
        buf,
        at: () => at,
        to: p => { at = p; },
        u8: () => next(1, p => buf[p]),
        i32: () => next(4, p => buf.readInt32LE(p)),
        i64: () => next(8, p => Number(buf.readBigInt64LE(p))),
        big: () => next(8, p => buf.readBigUInt64LE(p)),
        text: () => { const n = self.i32(); return next(n, p => buf.toString('utf8', p, p + n)); },
    };
    return self;
};
const writer = () => {
    const parts = [];
    const put = (size, set) => { const b = Buffer.alloc(size); set(b); parts.push(b); };
    const self = {
        u8: v => put(1, b => b.writeUInt8(v)),
        i32: v => put(4, b => b.writeInt32LE(v)),
        i64: v => put(8, b => b.writeBigInt64LE(BigInt(v))),
        big: v => put(8, b => b.writeBigUInt64LE(v)),
        text: s => { const b = Buffer.from(s, 'utf8'); self.i32(b.length); parts.push(b); },
        raw: b => { parts.push(Buffer.from(b)); },
        done: () => Buffer.concat(parts),
    };
    return self;
};

const readHeader = r => {
    if (r.i32() !== FST) throw new Error('not a graph');
    return { type: r.text(), arc: r.text(), version: r.i32(), flags: r.i32(), props: r.big(), start: r.i64(), states: r.i64(), arcs: r.i64() };
};
const writeHeader = (w, h) => { w.i32(FST); w.text(h.type); w.text(h.arc); w.i32(h.version); w.i32(h.flags); w.big(h.props); w.i64(h.start); w.i64(h.states); w.i64(h.arcs); };

const readSymbols = r => {
    if (r.i32() !== SYMBOLS) throw new Error('no list of words');
    r.text(); r.i64();
    const ids = new Map();
    for (let n = r.i64(); n > 0; n--) { const word = r.text(); ids.set(word, r.i64()); }
    return ids;
};

/** Words of the language model and how rare they are (the larger, the rarer) */
export const readWords = file => {
    const r = reader(file), h = readHeader(r);
    if (h.type !== 'ngram') throw new Error(`expected an ngram graph, got ${h.type}`);
    const ids = readSymbols(r);
    if (h.flags & 2 && h.flags & 1) readSymbols(r);
    // Layout of NGramFst: three counts, bitmaps, then the arrays. The first state holds the single words.
    const p = r.at(), states = r.i64(), futures = r.i64(), finals = r.i64();
    const bits = n => ((n + 63) >>> 6) * 8;
    const future = p + 24 + bits(states * 2 + 1);
    const words = future + bits(futures + states + 1) + bits(states) + (states + 1) * 4;
    const probs = words + futures * 4 + (states + 1) * 4 + finals * 4;
    // Zeros in the bitmap separate the states: the run of ones after the first zero belongs to state 0
    let bit = 0; const isOne = i => (file[future + (i >> 3)] >> (i & 7)) & 1;
    while (isOne(bit)) bit++;
    const rare = new Map();
    for (let i = bit + 1, n = 0; isOne(i); i++, n++) rare.set(file.readInt32LE(words + n * 4), file.readFloatLE(probs + n * 4));
    return { ids, rare };
};

/** A graph without any rule for the order of words, it only carries the names. The rules come from the list of possible answers. */
export const writeWords = ids => {
    const w = writer();
    writeHeader(w, { type: 'vector', arc: 'standard', version: 2, flags: 2, props: 3n, start: 0, states: 1, arcs: 0 });
    w.i32(SYMBOLS); w.text('words'); w.i64([...ids.values()].reduce((a, b) => Math.max(a, b), 0) + 1); w.i64(ids.size);
    for (const [word, id] of ids) { w.text(word); w.i64(id); }
    const last = Buffer.alloc(12); // weight 0 = may end here, no arcs
    w.raw(last);
    return w.done();
};

const STATE = 20, ARC = 16;
/** Leaves only the ways through the graph that say one of the words in `keep` */
export const trimGraph = (file, keep) => {
    const r = reader(file), outer = readHeader(r);
    if (outer.type !== 'olabel_lookahead' || r.i32() !== ADD_ON) throw new Error(`unexpected graph ${outer.type}`);
    const h = readHeader(r);
    if (h.type !== 'const' || h.version !== 2) throw new Error(`unexpected graph ${h.type} ${h.version}`);
    const states = r.at(), arcs = states + h.states * STATE;
    const pos = s => file.readUInt32LE(states + s * STATE + 4), count = s => file.readUInt32LE(states + s * STATE + 8);
    const isFinal = s => Number.isFinite(file.readFloatLE(states + s * STATE));
    const word = a => file.readInt32LE(arcs + a * ARC + 4), to = a => file.readInt32LE(arcs + a * ARC + 12);
    const wanted = a => word(a) === 0 || keep.has(word(a));

    // Forward from the start …
    const seen = new Uint8Array(h.states), back = new Map(), queue = [h.start];
    seen[h.start] = 1;
    for (let s = queue.pop(); s !== undefined; s = queue.pop()) for (let a = pos(s), end = a + count(s); a < end; a++) if (wanted(a)) {
        const t = to(a);
        if (back.has(t)) back.get(t).push(s); else back.set(t, [s]);
        if (!seen[t]) { seen[t] = 1; queue.push(t); }
    }
    // … and back from every end
    const good = new Uint8Array(h.states);
    for (let s = 0; s < h.states; s++) if (seen[s] && isFinal(s)) { good[s] = 1; queue.push(s); }
    for (let s = queue.pop(); s !== undefined; s = queue.pop()) for (const t of back.get(s) ?? []) if (!good[t]) { good[t] = 1; queue.push(t); }

    const names = new Int32Array(h.states).fill(-1);
    let n = 0;
    for (let s = 0; s < h.states; s++) if (good[s]) names[s] = n++;
    const outStates = Buffer.alloc(n * STATE), outArcs = [];
    let total = 0;
    for (let s = 0; s < h.states; s++) if (good[s]) {
        const p = names[s] * STATE, first = total;
        let quietIn = 0, quietOut = 0;
        for (let a = pos(s), end = a + count(s); a < end; a++) if (wanted(a) && good[to(a)]) {
            const copy = Buffer.from(file.subarray(arcs + a * ARC, arcs + (a + 1) * ARC));
            copy.writeInt32LE(names[to(a)], 12);
            if (!copy.readInt32LE(0)) quietIn++;
            if (!copy.readInt32LE(4)) quietOut++;
            outArcs.push(copy); total++;
        }
        file.copy(outStates, p, states + s * STATE, states + s * STATE + 4);
        outStates.writeUInt32LE(first, p + 4); outStates.writeUInt32LE(total - first, p + 8);
        outStates.writeUInt32LE(quietIn, p + 12); outStates.writeUInt32LE(quietOut, p + 16);
    }

    // Behind the graph: for every state the numbers of the words that can still come
    r.to(arcs + h.arcs * ARC);
    const w = writer();
    writeHeader(w, outer); w.i32(ADD_ON);
    writeHeader(w, { ...h, start: names[h.start], states: n, arcs: total });
    w.raw(outStates); w.raw(Buffer.concat(outArcs));
    if (!r.u8() || r.u8() || !r.u8()) throw new Error('unexpected list of reachable words');
    w.u8(1); w.u8(0); w.u8(1);
    w.u8(r.u8());
    if (r.u8()) throw new Error('unexpected renaming of words');
    w.u8(0);
    w.i32(r.i32());
    if (r.i64() !== h.states) throw new Error('list of reachable words does not fit the graph');
    w.i64(n);
    for (let s = 0; s < h.states; s++) {
        const from = r.at(), size = 8 + r.i64() * 8 + 4;
        if (good[s]) w.raw(file.subarray(from, from + size));
        r.to(from + size);
    }
    if (r.at() !== file.length) throw new Error('something is left behind the graph');
    return { file: w.done(), states: n, arcs: total };
};

const isSize = (b, p) => b[p] === 4 && b.readInt32LE(p + 1) >= 0;
/**
 * Halves numbers that are stored more exactly than needed: matrices to 16 bit, everything double to single. Kaldi reads all of these.
 * With fewer `bits` the last ones are zero, that makes the packed file smaller.
 */
export const packNumbers = (file, bits = 16) => {
    const out = []; let done = 0;
    const token = /(FM|DM|DP) /g, text = file.toString('latin1'), step = 2 ** (16 - bits), most = 2 ** bits - 1;
    for (let m = token.exec(text); m; m = token.exec(text)) {
        const p = m.index, q = p + 3, wide = m[1][0] === 'D' ? 8 : 4;
        const num = at => (wide === 8 ? file.readDoubleLE(at) : file.readFloatLE(at));
        if (!isSize(file, q)) continue;
        if (m[1] === 'DP') {
            const n = file.readInt32LE(q + 1), size = (n * (n + 1)) / 2, data = q + 5;
            const b = Buffer.alloc(3 + 5 + size * 4); b.write('FP '); file.copy(b, 3, q, q + 5);
            for (let i = 0; i < size; i++) b.writeFloatLE(num(data + i * 8), 8 + i * 4);
            out.push(file.subarray(done, p), b); done = data + size * 8; token.lastIndex = done;
            continue;
        }
        if (!isSize(file, q + 5)) continue;
        const rows = file.readInt32LE(q + 1), cols = file.readInt32LE(q + 6), data = q + 10, size = rows * cols;
        if (!size || data + size * wide > file.length) continue;
        let low = Infinity, high = -Infinity;
        for (let i = 0; i < size; i++) { const v = num(data + i * wide); if (v < low) low = v; if (v > high) high = v; }
        // Kaldi works with low + range * value / 65535, so the largest value must reach the top again
        const range = high - low || 1, b = Buffer.alloc(4 + 16 + size * 2); b.write('CM2 ');
        let at = b.writeFloatLE(low, 4); at = b.writeFloatLE((range * 65535) / (most * step), at); at = b.writeInt32LE(rows, at); at = b.writeInt32LE(cols, at);
        for (let i = 0; i < size; i++) at = b.writeUInt16LE(Math.round(((num(data + i * wide) - low) / range) * most) * step, at);
        out.push(file.subarray(done, p), b); done = data + size * wide; token.lastIndex = done;
    }
    out.push(file.subarray(done));
    return Buffer.concat(out);
};
