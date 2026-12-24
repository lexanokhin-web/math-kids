import type { CritterKind } from './Critter';
import { loadWorld, starsLeft, type World } from './state';
import { loadProgress } from '../utils/progressManager';

export interface Place {
    id: string; name: string; /** "bis zur Bäckerei" */ to: string;
    chapter: number; cost: number; x: number; y: number;
    friend: { kind: CritterKind; name: string; hello: string; lines: string[]; gift: string };
}

export const PLACES: Place[] = [
    { id: 'house', name: 'Foxis Haus', to: 'zu Foxis Haus', chapter: 0, cost: 30, x: 105, y: 478, friend: { kind: 'mouse', name: 'Mika', hello: 'Piep! Darf ich im Dachboden wohnen? Ich räume auch auf!', lines: ['Ich habe heute drei Krümel gefunden!', 'Unter dem Sofa ist es am gemütlichsten.', 'Psst, ich übe Klavier. Ganz leise.'], gift: '🧀' } },
    { id: 'garden', name: 'Blumengarten', to: 'zum Blumengarten', chapter: 0, cost: 50, x: 318, y: 455, friend: { kind: 'rabbit', name: 'Hoppel', hello: 'So viele Blumen! Hier pflanze ich auch Karotten.', lines: ['Riech mal, die Rosen blühen!', 'Ich habe mit einer Karotte gesprochen. Sie war still.', 'Hopp, hopp! Machst du mit?'], gift: '🌻' } },
    { id: 'bakery', name: 'Bäckerei', to: 'zur Bäckerei', chapter: 0, cost: 70, x: 212, y: 405, friend: { kind: 'bear', name: 'Bruno', hello: 'Brumm! Endlich wieder ein warmer Ofen. Magst du Brezeln?', lines: ['Heute gibt es Sternenkekse.', 'Ich habe Mehl auf der Nase, oder?', 'Der Teig muss noch schlafen. Ich auch.'], gift: '🥨' } },
    { id: 'pond', name: 'Seerosenteich', to: 'zum Seerosenteich', chapter: 1, cost: 90, x: 62, y: 372, friend: { kind: 'frog', name: 'Fritz', hello: 'Quak! Das Wasser ist genau richtig nass.', lines: ['Wetten, ich hüpfe höher als du?', 'Heute Abend gebe ich ein Quakkonzert.', 'Eine Fliege hat mich ausgelacht.'], gift: '🪷' } },
    { id: 'playground', name: 'Spielplatz', to: 'zum Spielplatz', chapter: 1, cost: 120, x: 325, y: 350, friend: { kind: 'panda', name: 'Pia', hello: 'Eine Rutsche! Ich rutsche zuerst. Nein, du!', lines: ['Noch einmal! Und noch einmal!', 'Ich habe Bambus in der Brotdose.', 'Schaukeln ist fast wie fliegen.'], gift: '🪁' } },
    { id: 'library', name: 'Bücherei', to: 'zur Bücherei', chapter: 1, cost: 150, x: 200, y: 312, friend: { kind: 'owl', name: 'Olga', hello: 'Schuhu! Tausend Geschichten warten auf uns.', lines: ['Hast du heute schon gelesen?', 'Mein Lieblingsbuch hat Eselsohren. Armer Esel.', 'Pst! Die Bücher träumen gerade.'], gift: '📚' } },
    { id: 'icecream', name: 'Eisdiele', to: 'zur Eisdiele', chapter: 2, cost: 180, x: 88, y: 285, friend: { kind: 'pig', name: 'Rosa', hello: 'Oink! Ich erfinde Eis mit Gurkengeschmack.', lines: ['Zwei Kugeln machen doppelt froh.', 'Gurkeneis mag nur ich. Umso besser!', 'Vorsicht, es tropft!'], gift: '🍦' } },
    { id: 'treehouse', name: 'Baumhaus', to: 'zum Baumhaus', chapter: 2, cost: 210, x: 318, y: 250, friend: { kind: 'koala', name: 'Kiki', hello: 'Gähn … ein Haus mit Bett im Baum. Perfekt.', lines: ['Ich habe nur neunzehn Stunden geschlafen.', 'Von hier oben sieht man das ganze Meer.', 'Umarmst du auch gern Bäume?'], gift: '🌿' } },
    { id: 'windmill', name: 'Windmühle', to: 'zur Windmühle', chapter: 2, cost: 250, x: 200, y: 215, friend: { kind: 'cat', name: 'Mimi', hello: 'Miau! Ich fange jeden Flügel. Irgendwann.', lines: ['Runde für Runde für Runde … schnurr.', 'Ich habe nichts umgeworfen. Fast nichts.', 'Mehl macht schöne Pfotenspuren.'], gift: '🎐' } },
    { id: 'lighthouse', name: 'Leuchtturm', to: 'zum Leuchtturm', chapter: 3, cost: 300, x: 342, y: 155, friend: { kind: 'penguin', name: 'Pepe', hello: 'Ahoi! Jetzt findet jedes Schiff den Weg zu uns.', lines: ['Ich habe eine Flaschenpost geschrieben.', 'Watscheln ist die beste Art zu gehen.', 'Am Horizont winkt ein Wal!'], gift: '⚓' } },
    { id: 'observatory', name: 'Sternwarte', to: 'zur Sternwarte', chapter: 3, cost: 350, x: 66, y: 180, friend: { kind: 'hedgehog', name: 'Ida', hello: 'Oh, wie es funkelt! Ich zähle alle Sterne. Eins, zwei …', lines: ['Ich war bei tausendvier. Oder tausendfünf?', 'Der Mond hat mir zugezwinkert.', 'Meine Stacheln zeigen nach Norden.'], gift: '🔭' } },
    { id: 'castle', name: 'Sternenschloss', to: 'zum Sternenschloss', chapter: 3, cost: 400, x: 205, y: 122, friend: { kind: 'dragon', name: 'Dilo', hello: 'Ich spucke kein Feuer. Nur Konfetti. Versprochen!', lines: ['Im Schloss ist Platz für alle.', 'Hatschi! Ups, Konfetti.', 'Keiner baut so schön wie du!'], gift: '🎉' } },
];
export const MAX_STAGE = 3;
export const STAGE_NAMES = ['', 'gebaut', 'geschmückt', 'golden'];
export const stageCost = (place: Place, next: number) => (next === 1 ? place.cost : next === 2 ? place.cost : Math.round(place.cost * 1.5));

export interface Chapter { title: string; pages: { kind?: CritterKind; text: string }[] }
export const CHAPTERS: Chapter[] = [
    { title: 'Der große Sturm', pages: [
        { kind: 'fox', text: 'Hallo, ich bin Foxi! Ich wohne auf der Sterneninsel. Bis gestern war es hier wunderschön.' },
        { text: 'Doch in der Nacht kam ein großer Sturm. Er pustete die Häuser fort, und meine Freunde mussten die Insel verlassen.' },
        { kind: 'fox', text: 'Zum Glück gibt es Sterne! Du bekommst sie, wenn du rechnest, liest und rätselst. Damit bauen wir alles neu. Hilfst du mir?' }] },
    { title: 'Licht im Fenster', pages: [
        { kind: 'bear', text: 'Es duftet wieder nach Brot! Mika, Hoppel und Bruno sitzen am Tisch und lachen.' },
        { kind: 'mouse', text: '„Schaut mal“, piepst Mika. „Der Nebel zieht ab. Da ist ja noch mehr Insel!“' },
        { kind: 'fox', text: 'Am Morgen findet Foxi einen nassen Brief: „Wir kommen gern zurück. Gibt es bei euch Wasser zum Baden? Euer Fritz.“' }] },
    { title: 'Die Spur aus Federn', pages: [
        { kind: 'owl', text: 'Eule Olga blättert in einem alten Buch. „Hier steht etwas über den Sturm“, murmelt sie.' },
        { text: '„Wenn der große Stern auf dem Schloss erlischt, verliert der Wind den Weg.“ Darum hat er alles durcheinandergewirbelt!' },
        { kind: 'fox', text: '„Dann müssen wir den großen Stern wieder anzünden!“, ruft Foxi. Doch der Weg zum Berg ist noch weit.' }] },
    { title: 'Der Wind sagt Entschuldigung', pages: [
        { kind: 'cat', text: 'Die Mühle dreht sich, und Mimi hört eine leise Stimme in den Flügeln.' },
        { text: '„Es tut mir leid“, flüstert der Wind. „Ich war allein im Dunkeln und hatte Angst. Da habe ich zu fest geweint.“' },
        { kind: 'fox', text: '„Du darfst bei uns bleiben“, sagt Foxi. „Hilf uns, den Berg zu erreichen!“ Und der Wind schiebt die letzten Wolken beiseite.' }] },
    { title: 'Der große Stern leuchtet', pages: [
        { kind: 'dragon', text: 'Dilo holt tief Luft und niest. Eine Wolke aus Konfetti fliegt auf den Turm, und der große Stern beginnt zu leuchten!' },
        { text: 'Alle zwölf Freunde tanzen. Sogar der Wind spielt mit den Fahnen, ganz sanft.' },
        { kind: 'fox', text: 'Das hast du geschafft! Jetzt machen wir die Insel noch schöner: mit Schmuck, goldenen Dächern und allem, was dir einfällt.' }] },
];

export const chapterDone = (world: World, chapter: number) => PLACES.filter(p => p.chapter === chapter).every(p => world.built[p.id]);
/** Highest chapter whose plots are free of fog */
export const openChapter = (world: World) => { let c = 0; while (c < 3 && chapterDone(world, c) && world.story > c + 1) c++; return c; };
/** A chapter the child can read now, or null */
export const newStory = (world: World): number | null => {
    if (world.story >= CHAPTERS.length) return null;
    return world.story === 0 || chapterDone(world, world.story - 1) ? world.story : null;
};

export const DECOR: { item: string; name: string; cost: number }[] = [
    { item: '🌷', name: 'Tulpe', cost: 5 }, { item: '🍄', name: 'Pilz', cost: 8 }, { item: '🌲', name: 'Tanne', cost: 10 }, { item: '🌳', name: 'Baum', cost: 10 }, { item: '🌴', name: 'Palme', cost: 12 }, { item: '🪨', name: 'Stein', cost: 5 },
    { item: '🐚', name: 'Muschel', cost: 8 }, { item: '🦋', name: 'Schmetterling', cost: 15 }, { item: '🐞', name: 'Marienkäfer', cost: 12 }, { item: '🎈', name: 'Luftballon', cost: 15 }, { item: '🏮', name: 'Laterne', cost: 20 }, { item: '⛲', name: 'Brunnen', cost: 40 },
    { item: '🛶', name: 'Kanu', cost: 35 }, { item: '⛵', name: 'Segelboot', cost: 50 }, { item: '🦢', name: 'Schwan', cost: 30 }, { item: '⛺', name: 'Zelt', cost: 45 }, { item: '🎠', name: 'Karussell', cost: 80 }, { item: '🌈', name: 'Regenbogen', cost: 100 },
];
export const CLOTHES: { id: string; slot: 'hat' | 'face' | 'neck'; name: string; cost: number }[] = [
    { id: 'scarf', slot: 'neck', name: 'Schal', cost: 20 }, { id: 'glasses', slot: 'face', name: 'Lesebrille', cost: 25 }, { id: 'party', slot: 'hat', name: 'Partyhut', cost: 30 }, { id: 'bow', slot: 'neck', name: 'Schleife', cost: 30 },
    { id: 'cap', slot: 'hat', name: 'Kappe', cost: 40 }, { id: 'sunglasses', slot: 'face', name: 'Sonnenbrille', cost: 50 }, { id: 'flowers', slot: 'hat', name: 'Blumenkranz', cost: 60 }, { id: 'pirate', slot: 'hat', name: 'Piratenhut', cost: 80 },
    { id: 'stars', slot: 'face', name: 'Sternenbrille', cost: 90 }, { id: 'cape', slot: 'neck', name: 'Heldenumhang', cost: 120 }, { id: 'wizard', slot: 'hat', name: 'Zauberhut', cost: 140 }, { id: 'medal', slot: 'neck', name: 'Medaille', cost: 160 }, { id: 'astronaut', slot: 'hat', name: 'Raumhelm', cost: 200 }, { id: 'crown', slot: 'hat', name: 'Krone', cost: 250 },
];

/** The next thing worth saving for: first unbuilt plot, then the cheapest upgrade */
export const nextGoal = (world: World = loadWorld(), xp: number = loadProgress().xp) => {
    const stars = starsLeft(xp, world);
    const open = openChapter(world);
    const next = PLACES.find(p => p.chapter <= open && !world.built[p.id])
        ?? PLACES.filter(p => (world.built[p.id] ?? MAX_STAGE) < MAX_STAGE).sort((a, b) => stageCost(a, world.built[a.id] + 1) - stageCost(b, world.built[b.id] + 1))[0];
    if (!next) return { stars, place: null, cost: 0, missing: 0 };
    const cost = stageCost(next, (world.built[next.id] ?? 0) + 1);
    return { stars, place: next, cost, missing: Math.max(0, cost - stars) };
};
