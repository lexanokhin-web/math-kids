/** File name of a recording: a hash of the exact text, so a changed text never plays an old recording */
export const audioId = (text: string) => {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (const ch of text) {
        const c = ch.codePointAt(0)!;
        a = Math.imul(a ^ c, 2654435761);
        b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    return (a >>> 0).toString(16).padStart(8, '0');
};
