import { fill, numOptions, pick, rnd, sample, shuffle, type Generator, type Phrase, type Question } from './core';

/* Puzzles that are made up new every time. The help in src/i18n/texts/quiz.json has the same sentences with the same blanks. */

const NAMES = ['Mia', 'Ben', 'Lina', 'Emil', 'Zoe', 'Paul', 'Ella', 'Noah', 'Leo', 'Mila', 'Ali', 'Ida'];
const DRAW = 'Male dir die drei Kinder der Reihe nach auf.', CROSS = 'Streiche weg, was nicht sein kann.';

/** Puts the sentences together: German for the child, the parts for the help */
const task = (ask: Phrase, sentences: Phrase[], answer: string, options: string[], hint?: string): Question => {
    const q = fill(ask), text = sentences.map(s => fill(s)).join(' ');
    return { key: `${text} ${q}`, q, text, answer, options: shuffle(options), hint, help: { ask, sentences } };
};

/** Who is taller, who is the tallest, who stands in the middle? */
const ORDER = [
    { more: '{a} ist größer als {b}.', ask: ['Wer ist größer?', 'Wer ist kleiner?'], most: ['Wer ist am größten?', 'Wer ist am kleinsten?'] },
    { more: '{a} ist älter als {b}.', ask: ['Wer ist älter?', 'Wer ist jünger?'], most: ['Wer ist am ältesten?', 'Wer ist am jüngsten?'] },
    { more: '{a} ist schneller als {b}.', ask: ['Wer ist schneller?', 'Wer ist langsamer?'], most: ['Wer ist am schnellsten?', 'Wer ist am langsamsten?'] },
    { more: '{a} hat mehr Murmeln als {b}.', ask: ['Wer hat mehr Murmeln?', 'Wer hat weniger Murmeln?'], most: ['Wer hat die meisten Murmeln?', 'Wer hat die wenigsten Murmeln?'] },
];
const compare: Generator = level => {
    const [a, b, c] = sample(NAMES, 3), { more, ask, most } = pick(ORDER), first = Math.random() < 0.5;
    const one = { of: more, with: { a, b } }, two = { of: more, with: { a: b, b: c } };
    if (level === 1) return task({ of: ask[first ? 0 : 1] }, [one], first ? a : b, [a, b]);
    if (level === 3 && more === ORDER[0].more && Math.random() < 0.6) return task({ of: 'Wer steht in der Mitte?' }, [...shuffle([one, two]), { of: 'Die drei Kinder stellen sich der Größe nach auf.' }], b, [a, b, c], DRAW);
    return task({ of: most[first ? 0 : 1] }, shuffle([one, two]), first ? a : c, [a, b, c], DRAW);
};

/** Where is the ball? */
const CUPS = ['im roten Becher', 'im blauen Becher', 'im grünen Becher', 'im gelben Becher'];
const cups: Generator = level => {
    const [x, y, z, last] = shuffle(CUPS), four = level > 1;
    return task({ of: 'Wo liegt der Ball?' }, [{ of: 'Der Ball liegt nicht {x}.', with: { x } }, { of: 'Er liegt auch nicht {x}.', with: { x: y } }, ...(four ? [{ of: 'Er liegt auch nicht {x}.', with: { x: z } }] : [])], four ? last : z, four ? CUPS : [x, y, z], CROSS);
};

/** Who has which animal? */
const PETS = ['den Hund', 'die Katze', 'den Hasen', 'den Vogel', 'die Maus', 'den Fisch', 'die Schildkröte', 'das Pferd'];
const pets: Generator = level => {
    const [a, b, c] = sample(NAMES, 3), [x, y, z] = sample(PETS, 3);
    // Named in any order, so that the place in the sentence does not give the answer away
    const [n1, n2, n3] = shuffle([a, b, c]), [p1, p2, p3] = shuffle([x, y, z]);
    const all = [{ of: '{a}, {b} und {c} haben zusammen drei Tiere: {x}, {y} und {z}.', with: { a: n1, b: n2, c: n3, x: p1, y: p2, z: p3 } }, { of: 'Jedes Kind hat genau ein Tier.' }];
    // a has x, b has z, c has y
    if (level < 3) return task({ of: 'Wer hat {x}?', with: { x: y } }, [...all, { of: '{a} hat {x}.', with: { a, x } }, { of: '{a} hat nicht {x}.', with: { a: b, x: y } }], c, [a, b, c], CROSS);
    // a has x, b has y, c has z
    return task({ of: 'Wer hat {x}?', with: { x: y } }, [...all, { of: '{a} hat nicht {x} und nicht {y}.', with: { a, x: y, y: z } }, { of: '{a} hat nicht {x}.', with: { a: b, x: z } }], b, [a, b, c], CROSS);
};

/** Which number is it? "zwischen" would leave open whether the borders count */
const range = (low: number, high: number): Phrase[] => [{ of: 'Meine Zahl ist größer als {n}.', with: { n: String(low) } }, { of: 'Sie ist kleiner als {n}.', with: { n: String(high) } }];
const number: Generator = level => {
    if (level === 1) {
        const n = rnd(2, 19);
        return task({ of: 'Wie heißt meine Zahl?' }, range(n - 1, n + 1), String(n), numOptions(n, [n - 1, n + 1]));
    }
    if (level === 2) {
        // Two numbers lie between: one is even, one is odd
        const low = rnd(9, 90), even = Math.random() < 0.5, n = (low + 1) % 2 === (even ? 0 : 1) ? low + 1 : low + 2;
        return task({ of: 'Wie heißt meine Zahl?' }, [...range(low, low + 3), { of: even ? 'Sie ist gerade.' : 'Sie ist ungerade.' }], String(n), numOptions(n, [low, low + 1, low + 2, low + 3]));
    }
    // Only one number of the row of ten can be divided by five and by two
    const ten = rnd(2, 9) * 10, low = ten - rnd(3, 8), high = ten + rnd(3, 8);
    return task({ of: 'Wie heißt meine Zahl?' }, [...range(low, high), { of: 'Sie hat hinten eine Null.' }], String(ten), numOptions(ten, [ten - 10, ten + 10, ten - 1, ten + 1]));
};

/** How many children stand in front or behind? */
const queue: Generator = level => {
    const a = pick(NAMES), many = rnd(level + 3, level * 5 + 3), place = rnd(2, many - 1), behind = Math.random() < 0.5, answer = behind ? many - place : place - 1;
    return task({ of: behind ? 'Wie viele Kinder stehen weiter hinten?' : 'Wie viele Kinder stehen weiter vorne?' }, [{ of: '{n} Kinder stehen in einer Schlange.', with: { n: String(many) } }, { of: '{a} steht auf Platz {n}.', with: { a, n: String(place) } }], String(answer), numOptions(answer, [answer + 1, answer - 1, place, many - place]), 'Male für jedes Kind einen Punkt in eine Reihe.');
};

export const thinking: Generator = level => pick(level === 1 ? [compare, cups, number, queue] : [compare, cups, pets, number, queue])(level);
