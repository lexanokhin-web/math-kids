import { STICKER_WORDS } from './stickerWords';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface Sticker {
    id: string;
    emoji: string;
    name: string;
    rarity: Rarity;
    collectionId: string;
}

export interface Collection {
    id: string;
    name: string;
    description: string;
    /** What a full page gives. The sticker book promises it, addXP in progressManager keeps it. */
    bonusTitle: string;
    icon: string;
    stickers: Sticker[];
}

export const RARITY_CONFIG = {
    common: { name: 'Gewöhnlich', color: '#4ade80', chance: 0.50 },
    uncommon: { name: 'Ungewöhnlich', color: '#3b82f6', chance: 0.30 },
    rare: { name: 'Selten', color: '#a855f7', chance: 0.12 },
    epic: { name: 'Episch', color: '#ec4899', chance: 0.06 },
    legendary: { name: 'Legendär', color: '#eab308', chance: 0.02 }
};

// --- BASE ORIGINAL COLLECTIONS ---
export const BASE_COLLECTIONS: Collection[] = [
    {
        id: 'zoo',
        name: 'Wildtiere',
        description: 'Sammle Tiere aus dem Dschungel!',
        bonusTitle: 'immer 2 Sterne extra',
        icon: '🦁',
        stickers: [
            { id: 'lion', emoji: '🦁', name: 'Löwe', rarity: 'rare', collectionId: 'zoo' },
            { id: 'tiger', emoji: '🐯', name: 'Tiger', rarity: 'uncommon', collectionId: 'zoo' },
            { id: 'elephant', emoji: '🐘', name: 'Elefant', rarity: 'uncommon', collectionId: 'zoo' },
            { id: 'giraffe', emoji: '🦒', name: 'Giraffe', rarity: 'uncommon', collectionId: 'zoo' },
            { id: 'monkey', emoji: '🐒', name: 'Affe', rarity: 'common', collectionId: 'zoo' },
            { id: 'zebra', emoji: '🦓', name: 'Zebra', rarity: 'common', collectionId: 'zoo' }
        ]
    },
    {
        id: 'farm',
        name: 'Bauernhof',
        description: 'Alle Freunde vom Lande.',
        bonusTitle: 'öfter seltene Sticker',
        icon: '🐮',
        stickers: [
            { id: 'cow', emoji: '🐮', name: 'Kuh', rarity: 'common', collectionId: 'farm' },
            { id: 'pig', emoji: '🐷', name: 'Schwein', rarity: 'common', collectionId: 'farm' },
            { id: 'chicken', emoji: '🐔', name: 'Huhn', rarity: 'common', collectionId: 'farm' },
            { id: 'sheep', emoji: '🐑', name: 'Schaf', rarity: 'uncommon', collectionId: 'farm' },
            { id: 'horse', emoji: '🐴', name: 'Pferd', rarity: 'rare', collectionId: 'farm' },
            { id: 'chick', emoji: '🐣', name: 'Küken', rarity: 'legendary', collectionId: 'farm' }
        ]
    },
    {
        id: 'pets',
        name: 'Haustiere',
        description: 'Beste Freunde für zu Hause.',
        bonusTitle: 'ein Tag Pause, und deine Tage in Folge bleiben',
        icon: '🐶',
        stickers: [
            { id: 'dog', emoji: '🐶', name: 'Hund', rarity: 'common', collectionId: 'pets' },
            { id: 'cat', emoji: '🐱', name: 'Katze', rarity: 'common', collectionId: 'pets' },
            { id: 'rabbit', emoji: '🐰', name: 'Hase', rarity: 'uncommon', collectionId: 'pets' },
            { id: 'hamster', emoji: '🐹', name: 'Hamster', rarity: 'uncommon', collectionId: 'pets' },
            { id: 'parrot', emoji: '🦜', name: 'Papagei', rarity: 'rare', collectionId: 'pets' },
            { id: 'goldfish', emoji: '🐠', name: 'Goldfisch', rarity: 'epic', collectionId: 'pets' }
        ]
    },
    {
        id: 'ocean',
        name: 'Unterwasser',
        description: 'Geheimnisse der Tiefsee.',
        bonusTitle: 'ein paar Sterne extra',
        icon: '🐙',
        stickers: [
            { id: 'octopus', emoji: '🐙', name: 'Krake', rarity: 'uncommon', collectionId: 'ocean' },
            { id: 'whale', emoji: '🐋', name: 'Wal', rarity: 'rare', collectionId: 'ocean' },
            { id: 'shark', emoji: '🦈', name: 'Hai', rarity: 'epic', collectionId: 'ocean' },
            { id: 'crab', emoji: '🦀', name: 'Krabbe', rarity: 'common', collectionId: 'ocean' },
            { id: 'squid', emoji: '🦑', name: 'Tintenfisch', rarity: 'uncommon', collectionId: 'ocean' },
            { id: 'dolphin', emoji: '🐬', name: 'Delfin', rarity: 'legendary', collectionId: 'ocean' }
        ]
    },
    {
        id: 'birds',
        name: 'Vögel',
        description: 'Hoch in den Lüften.',
        bonusTitle: 'du steigst schneller auf',
        icon: '🦜',
        stickers: [
            { id: 'owl', emoji: '🦉', name: 'Eule', rarity: 'rare', collectionId: 'birds' },
            { id: 'eagle', emoji: '🦅', name: 'Adler', rarity: 'epic', collectionId: 'birds' },
            { id: 'flamingo', emoji: '🦩', name: 'Flamingo', rarity: 'uncommon', collectionId: 'birds' },
            { id: 'peacock', emoji: '🦚', name: 'Pfau', rarity: 'legendary', collectionId: 'birds' },
            { id: 'toucan', emoji: '🦜', name: 'Tukan', rarity: 'common', collectionId: 'birds' },
            { id: 'penguin', emoji: '🐧', name: 'Pinguin', rarity: 'common', collectionId: 'birds' }
        ]
    },
    {
        id: 'fruits',
        name: 'Früchte & Beeren',
        description: 'Lecker und gesund!',
        bonusTitle: 'viele Sterne extra',
        icon: '🍓',
        stickers: [
            { id: 'strawberry', emoji: '🍓', name: 'Erdbeere', rarity: 'common', collectionId: 'fruits' },
            { id: 'apple', emoji: '🍎', name: 'Apfel', rarity: 'common', collectionId: 'fruits' },
            { id: 'banana', emoji: '🍌', name: 'Banane', rarity: 'common', collectionId: 'fruits' },
            { id: 'watermelon', emoji: '🍉', name: 'Wassermelone', rarity: 'uncommon', collectionId: 'fruits' },
            { id: 'cherry', emoji: '🍒', name: 'Kirsche', rarity: 'rare', collectionId: 'fruits' },
            { id: 'pineapple', emoji: '🍍', name: 'Ananas', rarity: 'epic', collectionId: 'fruits' }
        ]
    }
];

const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

const BIG_DATA_COLLECTIONS: Collection[] = STICKER_WORDS.map((page, p) => {
    const id = `bigdata_col_${p + 1}`;
    return {
        id,
        name: `Wortschatz-Sammlung ${p + 1}`,
        description: `${page.length} Wörter und ihre Bilder.`,
        bonusTitle: 'immer 2 Sterne extra',
        icon: page[0][0],
        stickers: page.map(([emoji, name], i) => ({ id: `${id}_${i + 1}`, emoji, name, rarity: RARITY_ORDER[i % 5], collectionId: id })),
    };
});

/** The pages with words, each gives the same bonus */
export const WORD_PAGES = BIG_DATA_COLLECTIONS.map(c => c.id);

export const STICKER_COLLECTIONS: Collection[] = [
  ...BASE_COLLECTIONS,
  ...BIG_DATA_COLLECTIONS
];
