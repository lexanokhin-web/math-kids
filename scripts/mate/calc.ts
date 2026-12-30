// A small calculator that reads the sums of the olympiad as a child sees them: 3 × (4 + 5), √(2² × 3²), 3/4, log₂ 8, 2x + 5.
const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', LOW = '₀₁₂₃₄₅₆₇₈₉';
const digits = (s: string, from: string) => Number([...s].map(c => from.indexOf(c)).join(''));
const factorial = (n: number): number => (n < 0 || n > 170 || !Number.isInteger(n) ? NaN : n < 2 ? 1 : n * factorial(n - 1));

/** NaN if the text is not a sum */
export const calc = (text: string, vars: Record<string, number> = {}): number => {
    // The comma in C(5,2) is none of a number
    const s = text.trim().replace(/[−–]/g, '-').replace(/C\(([^,;]*),/g, 'C($1;');
    let i = 0, bad = false;
    const blank = () => { while (s[i] === ' ') i++; };
    const take = (re: RegExp) => { blank(); const m = new RegExp(re.source, 'y'); m.lastIndex = i; const found = m.exec(s); if (found) i = m.lastIndex; return found; };
    const start = /[\d(√πxabi]|log|sin|cos|tan|C\(/y;
    const more = () => { blank(); start.lastIndex = i; return start.test(s); };
    const inBrackets = () => { const v = plus(); if (!take(/\)/)) bad = true; return v; };
    /** 3x or x or 30° behind sin and cos */
    const angle = () => { if (take(/\(/)) { const v = inBrackets(); return take(/°/) ? v * Math.PI / 180 : v; } const n = take(/\d+/), k = n ? Number(n[0]) : 1; if (take(/°/)) return k * Math.PI / 180; return take(/x/) ? k * vars.x : n ? k : NaN; };
    const atom = (): number => {
        let m = take(/C\(/);
        if (m) { const n = plus(); if (!take(/;/)) bad = true; const k = inBrackets(); return factorial(n) / factorial(k) / factorial(n - k); }
        m = take(/log([₀-₉]+)/);
        if (m) return Math.log(power()) / Math.log(digits(m[1], LOW));
        m = take(/sin|cos|tan/);
        if (m) return Math[m[0] as 'sin' | 'cos' | 'tan'](angle());
        if (take(/√/)) { const n = take(/\d+(,\d+)?/); return Math.sqrt(n ? Number(n[0].replace(',', '.')) : atom()); }
        if (take(/\(/)) return inBrackets();
        m = take(/\d+\/\d+(?![\d,])/);
        if (m) { const [a, b] = m[0].split('/').map(Number); return a / b; }
        m = take(/\d+(,\d+)?/);
        if (m) return Number(m[0].replace(',', '.'));
        if (take(/π/)) return Math.PI;
        m = take(/[a-z]/);
        if (m && m[0] in vars) return vars[m[0]];
        bad = true;
        return NaN;
    };
    const power = (): number => {
        let v = atom();
        for (;;) {
            const m = take(/[⁰¹²³⁴-⁹]+/);
            if (m) v **= digits(m[0], UP);
            else if (take(/\^/)) v **= take(/-/) ? -atom() : atom();
            else if (take(/!/)) v = factorial(v);
            else return v;
        }
    };
    const signed = (): number => (take(/-/) ? -signed() : power());
    const times = (): number => {
        let v = signed();
        for (;;) {
            if (take(/[×·]/)) v *= signed();
            else if (take(/[÷/]/)) v /= signed();
            else if (more()) v *= power();
            else return v;
        }
    };
    const plus = (): number => { let v = times(); for (;;) { if (take(/\+/)) v += times(); else if (take(/-/)) v -= times(); else return v; } };
    const v = plus();
    blank();
    return bad || i < s.length ? NaN : v;
};
export const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
