/** Words of the speech model. Long German words it does not have are heard in parts: "Buchbilder" as "buch bilder" */
export const makeVocabulary = (words: string[]) => {
    const known = new Set(words);
    const parts = (word: string, most: number): string[] | null => {
        if (known.has(word)) return [word];
        if (most < 2) return null;
        // The longest first part that leaves something known
        for (let cut = word.length - 3; cut >= 3; cut--) if (known.has(word.slice(0, cut))) {
            const rest = parts(word.slice(cut), most - 1);
            if (rest) return [word.slice(0, cut), ...rest];
        }
        return null;
    };
    return {
        has: (word: string) => known.has(word),
        /** The text in words of the model, or null */
        spell: (text: string) => {
            const all = text.split(' ').map(word => parts(word, 3));
            return all.some(p => !p) ? null : all.flat().join(' ');
        },
        /** With `gap` for the words it does not know, and without them: "Foxis Winter" as "[unk] winter" and "winter" */
        spellAround: (text: string, gap: string) => {
            const all = text.split(' ').map(word => parts(word, 3)), rest = all.flatMap(p => p ?? []).join(' ');
            return rest.length > 3 ? [all.map(p => p?.join(' ') ?? gap).join(' '), rest] : [];
        },
    };
};
