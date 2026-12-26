import type { SubjectId } from './catalog';

/** The picture of every game, painted from the scenes in scripts/art/jobs/games.ts */
const NAMES: Record<string, string> = {
    '/game/addition': 'spiel-plus', '/game/subtraction': 'spiel-minus', '/game/manual': 'spiel-plus-minus', '/game/multiplication': 'spiel-mal', '/quiz/teilen': 'spiel-teilen', '/quiz/verdoppeln': 'spiel-verdoppeln',
    '/quiz/sachaufgaben': 'spiel-rechengeschichten', '/quiz/zehnerfreunde': 'spiel-zehnerfreunde', '/quiz/fehlende-zahl': 'spiel-fehlende-zahl', '/quiz/rechenkette': 'spiel-rechenkette', '/quiz/rechenzeichen': 'spiel-zeichen-zauber',
    '/game/verticalAddition': 'spiel-schriftlich-plus', '/game/verticalSubtraction': 'spiel-schriftlich-minus', '/clock': 'spiel-uhr', '/clock-words': 'spiel-uhr-worte', '/clock-dual': 'spiel-tag-nacht', '/quiz/geld': 'spiel-geld', '/quiz/kalender': 'spiel-kalender',
    '/quiz/masse': 'spiel-messen', '/quiz/formen': 'spiel-formen', '/quiz/blitzblick': 'spiel-blitzblick', '/quiz/nachbarzahlen': 'spiel-nachbarzahlen', '/quiz/zahlenstrahl': 'spiel-zahlenstrahl', '/quiz/stellenwert': 'spiel-zehner-einer',
    '/quiz/zahlwoerter': 'spiel-zahlwoerter', '/quiz/zahlen-ordnen': 'spiel-zahlen-ordnen', '/quiz/gerade': 'spiel-gerade', '/comparison': 'spiel-groesser-kleiner', '/sequence': 'spiel-schlange', '/bridge': 'spiel-bruecke', '/sequence-memory': 'spiel-merken', '/quiz/muster': 'spiel-muster',
    '/artikel': 'spiel-artikel', '/wortarten': 'spiel-wortarten', '/quiz/mehrzahl': 'spiel-mehrzahl', '/quiz/verben': 'spiel-verben', '/quiz/vergangenheit': 'spiel-frueher-heute', '/quiz/steigern': 'spiel-steigern', '/quiz/satzbau': 'spiel-satzbau', '/quiz/satzzeichen': 'spiel-satzzeichen',
    '/quiz/gross-klein': 'spiel-gross-klein', '/quiz/rechtschreiben': 'spiel-richtig-schreiben', '/quiz/fehlende-laute': 'spiel-fehlende-laute', '/quiz/anlaute': 'spiel-anlaute', '/quiz/abc': 'spiel-abc', '/matching/antonyms': 'spiel-gegenteile', '/matching/synonyms': 'spiel-synonyme',
    '/rhyme': 'spiel-reim', '/gap': 'spiel-luecken', '/unscramble': 'spiel-wort-salat', '/image-match': 'spiel-bild-wort', '/syllables-train': 'spiel-silben-zug', '/quiz/wort-baumeister': 'spiel-baumeister', '/quiz/passt-nicht': 'spiel-passt-nicht',
    '/syllables': 'lesen-silben', '/words': 'lesen-woerter', '/phrases': 'lesen-saetze', '/extended-sentences': 'lesen-stufe-1', '/sentences': 'lesen-stufe-2', '/lola-level-2': 'lesen-stufe-3', '/lola-level-3': 'lesen-stufe-4', '/lola-level-4': 'lesen-stufe-5',
    '/texte': 'lesen-geschichten', '/winter': 'lesen-winter', '/quiz/raetsel': 'lesen-raetsel', '/quiz/stimmt-das': 'lesen-stimmt-das', '/quiz/geschichten': 'lesen-puzzle',
    '/quiz/tiere': 'wissen-tiere', '/quiz/natur': 'wissen-natur', '/quiz/koerper': 'wissen-koerper', '/quiz/verkehr': 'wissen-verkehr', '/quiz/weltall': 'wissen-weltall', '/quiz/deutschland': 'wissen-deutschland', '/quiz/mix': 'wissen-mix', '/quiz/laender': 'wissen-laender', '/quiz/frueher': 'wissen-frueher', '/quiz/maerchen': 'wissen-maerchen', '/quiz/essen': 'wissen-essen', '/quiz/berufe': 'wissen-berufe', '/quiz/sport': 'wissen-sport', '/quiz/englisch': 'wissen-englisch', '/quiz/englisch-reden': 'wissen-englisch-reden', '/quiz/logik': 'wissen-logik',
};
export const picture = (name: string) => `/images/spiele/${name}.webp`;
export const gamePicture = (path: string) => picture(NAMES[path] ?? 'preis-stern');
/** Pictures of the four subjects */
export const FACH: Record<SubjectId, string> = { math: 'fach-mathe', deutsch: 'fach-deutsch', reading: 'fach-lesen', wissen: 'fach-wissen' };
