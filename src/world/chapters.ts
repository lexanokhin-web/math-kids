import type { CritterKind } from './Critter';
import type { IsleId } from './state';

export interface Chapter { title: string; /** For the list and for pages without a picture */ icon: string; pages: { kind?: CritterKind; /** Picture in public/images/wolken */ art?: string; text: string }[] }
const HOME_CHAPTERS: Chapter[] = [
    { title: 'Der große Sturm', icon: '🌪️', pages: [
        { kind: 'fox', text: 'Hallo, ich bin Foxi! Ich wohne auf der Sterneninsel. Bis gestern war es hier wunderschön.' },
        { text: 'Doch in der Nacht kam ein großer Sturm. Er pustete die Häuser fort, und meine Freunde mussten die Insel verlassen.' },
        { kind: 'fox', text: 'Zum Glück gibt es Sterne! Du bekommst sie, wenn du rechnest, liest und rätselst. Damit bauen wir alles neu. Hilfst du mir?' }] },
    { title: 'Licht im Fenster', icon: '🥨', pages: [
        { kind: 'bear', text: 'Es duftet wieder nach Brot! Mika, Hoppel und Bruno sitzen am Tisch und lachen.' },
        { kind: 'mouse', text: '„Schaut mal“, piepst Mika. „Der Nebel zieht ab. Da ist ja noch mehr Insel!“' },
        { kind: 'fox', text: 'Am Morgen findet Foxi einen nassen Brief: „Wir kommen gern zurück. Gibt es bei euch Wasser zum Baden? Euer Fritz.“' }] },
    { title: 'Die Spur aus Federn', icon: '📖', pages: [
        { kind: 'owl', text: 'Eule Olga blättert in einem alten Buch. „Hier steht etwas über den Sturm“, murmelt sie.' },
        { text: '„Wenn der große Stern auf dem Schloss erlischt, verliert der Wind den Weg.“ Darum hat er alles durcheinandergewirbelt!' },
        { kind: 'fox', text: '„Dann müssen wir den großen Stern wieder anzünden!“, ruft Foxi. Doch der Weg zum Berg ist noch weit.' }] },
    { title: 'Der Wind sagt Entschuldigung', icon: '🌬️', pages: [
        { kind: 'cat', text: 'Die Mühle dreht sich, und Mimi hört eine leise Stimme in den Flügeln.' },
        { text: '„Es tut mir leid“, flüstert der Wind. „Ich war allein im Dunkeln und hatte Angst. Da habe ich zu fest geweint.“' },
        { kind: 'fox', text: '„Du darfst bei uns bleiben“, sagt Foxi. „Hilf uns, den Berg zu erreichen!“ Und der Wind schiebt die letzten Wolken beiseite.' }] },
    { title: 'Der große Stern leuchtet', icon: '🌟', pages: [
        { kind: 'dragon', text: 'Dilo holt tief Luft und niest. Eine Wolke aus Konfetti fliegt auf den Turm, und der große Stern beginnt zu leuchten!' },
        { text: 'Alle zwölf Freunde tanzen. Sogar der Wind spielt mit den Fahnen, ganz sanft.' },
        { kind: 'fox', text: 'Das hast du geschafft! Jetzt machen wir die Insel noch schöner: mit Schmuck, goldenen Dächern und allem, was dir einfällt.' }] },
];

const CLOUD_CHAPTERS: Chapter[] = [
    { title: 'Ein Licht über den Wolken', icon: '🎈', pages: [
        { kind: 'fox', text: '„Schau mal nach oben!“, ruft Foxi. „Der große Stern leuchtet bis in den Himmel. Da ist ja noch eine Insel!“' },
        { art: 'ballon', text: 'Die Freunde nähen einen bunten Ballon. Alle winken, und der Wind pustet ihn ganz sanft nach oben.' },
        { text: 'Doch die Wolkeninsel ist still und leer. Auf einem alten Schild steht: „Hier wohnt der Regenbogen.“ Aber wo ist er?', art: 'insel' },
        { kind: 'fox', text: '„Das finden wir heraus“, sagt Foxi. „Zuerst bauen wir Häuser für neue Freunde. Machst du mit?“' }] },
    { title: 'Die Pfütze vor der Tür', icon: '💧', pages: [
        { kind: 'sheep', text: 'In der Wollstube ist es warm. Lotte strickt, Hugo kocht Tee, und Emma bringt den ersten Brief.' },
        { kind: 'duck', text: '„Wer hat denn hier gekleckert?“, fragt Emma. Vor jeder Tür liegt eine kleine Pfütze.' },
        { kind: 'fox', text: 'Neben der Pfütze ist eine Blume aufgeblüht. „Da hat jemand heimlich gegossen“, flüstert Foxi. „Aber wer?“' }] },
    { title: 'Ein Lied in der Nacht', icon: '🎵', pages: [
        { kind: 'dog', text: 'Paul fliegt eine große Runde. „Ich sehe nasse Spuren“, ruft er. „Sie führen immer weiter nach oben!“' },
        { kind: 'lion', text: 'In der Nacht macht es plitsch, platsch. Leo spielt ein leises Lied dazu. Da summt jemand mit!' },
        { kind: 'fox', text: '„Wer so schön summt, ist bestimmt nett“, sagt Foxi. „Vielleicht ist er nur schüchtern.“' }] },
    { title: 'Die kleine Regenwolke', icon: '🌧️', pages: [
        { kind: 'raccoon', text: 'Klecks malt Rot, Orange, Gelb, Grün, Blau und Lila. „So sah der Regenbogen aus“, sagt er.' },
        { art: 'wolke', text: 'Da kommt eine kleine graue Wolke näher. „Ich habe die Blumen gegossen“, schnieft sie. „Aber keiner mag Regen. Darum habe ich mich versteckt.“' },
        { kind: 'turtle', text: '„Keiner mag Regen?“, ruft Trudi. „Ohne dich wächst hier kein einziges Blatt!“' },
        { kind: 'fox', text: '„Und ein Regenbogen braucht beides: Sonne und Regen“, sagt Foxi. „Komm mit uns nach oben!“' }] },
    { title: 'Der Regenbogen ist zurück', icon: '🌈', pages: [
        { kind: 'unicorn', text: 'Stella öffnet das Tor vom Palast. Der große Stern schickt sein Licht herauf, und die kleine Wolke lässt es ganz sanft regnen.' },
        { art: 'regenbogen', text: 'Da spannt sich ein Regenbogen über den Himmel! Er reicht von der Wolkeninsel bis hinunter zur Sterneninsel.' },
        { art: 'wolke-froh', text: 'Alle Freunde feiern zusammen, und die kleine Wolke tanzt in der Mitte. Jetzt mag jeder Regen.' },
        { kind: 'fox', text: '„Das hast du geschafft!“, ruft Foxi. „Jetzt machen wir auch die Wolkeninsel golden.“' }] },
];

export const STORIES: Record<IsleId, Chapter[]> = { home: HOME_CHAPTERS, cloud: CLOUD_CHAPTERS };
/** All chapters, one island after the other */
export const CHAPTERS: Chapter[] = [...HOME_CHAPTERS, ...CLOUD_CHAPTERS];
