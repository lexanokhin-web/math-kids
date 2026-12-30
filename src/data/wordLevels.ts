import { expandedGapData, expandedRhymeData, expandedWordListData, expandedUnscrambleData, expandedSyllableData, type GapItem, type RhymeItem, type SyllableItem, type UnscrambleItem } from '../utils/bigDataStore';
import { antonymsData, type WordPair } from '../utils/antonymsData';
import { synonymsData } from '../utils/synonymsData';
import { lines } from '../quiz/core';
import { WORDS } from './moreWords';

const LEVELS = [1, 2, 3] as const;
const rows = (text: string) => lines(text).map(line => line.split('|'));
/** The words that were there first, shared out between the levels, and the new ones */
const levelsOf = <T,>(old: readonly T[], ends: [number, number], texts: string[], make: (fields: string[]) => T): T[][] =>
    [old.slice(0, ends[0]), old.slice(ends[0], ends[1]), old.slice(ends[1])].map((part, i) => [...part, ...rows(texts[i]).map(make)]);

/** "Wurm|Turm|Erde,Raupe,Käfer|🪱" */
export const RHYMES = levelsOf<RhymeItem>(expandedRhymeData, [19, 38], WORDS.reime, ([word, rhyme, wrong, emoji]) => ({ word, rhyme, distractors: wrong.split(','), emoji }));
/** "Die Kuh ruft __.|muh|miau,quak|🐄" */
export const GAPS = levelsOf<GapItem>(expandedGapData, [22, 44], WORDS.luecken, ([text, answer, wrong, emoji]) => ({
    sentence: text.replace(/__(\S)/, '__ $1').split(' ').map(word => (word === '__' ? answer : word)), answer, options: [answer, ...wrong.split(',')], emoji,
}));
/** "Kuh|🐄" */
export const PICTURES = levelsOf<{ word: string; emoji: string }>(expandedWordListData, [15, 50], WORDS.bildwort, ([word, emoji]) => ({ word, emoji }));
/** "HUT|🎩". The number of letters makes the level. */
export const SCRAMBLED: UnscrambleItem[] = [...expandedUnscrambleData, ...WORDS.wortsalat.flatMap(rows).map(([word, emoji]) => ({ word, emoji }))];
/** "Giraffe|Gi-raf-fe|🦒". The number of syllables makes the level. */
export const SYLLABLES: SyllableItem[] = [...expandedSyllableData, ...WORDS.silben.flatMap(rows).map(([word, parts, emoji]) => ({ word, syllables: parts.split('-'), emoji }))];
/** "viel|wenig" */
const pairs = (old: WordPair[], texts: string[]) => [...old, ...LEVELS.flatMap(level => rows(texts[level - 1]).map(([word1, word2]) => ({ word1, word2, level })))];
export const ANTONYMS = pairs(antonymsData, WORDS.gegenteile);
export const SYNONYMS = pairs(synonymsData, WORDS.synonyme);
