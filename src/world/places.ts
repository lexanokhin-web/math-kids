import { type Plot, PLOTS } from './plots';

export * from './plots';
export { CHAPTERS, STORIES } from './chapters';

interface Talk { hello: string; lines: string[] }
export interface Place extends Plot { friend: Plot['friend'] & Talk }

/** What the friends say when they move in and later */
export const TALK: Record<string, Talk> = {
    house: { hello: 'Piep! Darf ich im Dachboden wohnen? Ich räume auch auf!', lines: ['Ich habe heute drei Krümel gefunden!', 'Unter dem Sofa ist es am gemütlichsten.', 'Psst, ich übe Klavier. Ganz leise.'] },
    garden: { hello: 'So viele Blumen! Hier pflanze ich auch Karotten.', lines: ['Riech mal, die Rosen blühen!', 'Ich habe mit einer Karotte gesprochen. Sie war still.', 'Hopp, hopp! Machst du mit?'] },
    bakery: { hello: 'Brumm! Endlich wieder ein warmer Ofen. Magst du Brezeln?', lines: ['Heute gibt es Sternenkekse.', 'Ich habe Mehl auf der Nase, oder?', 'Der Teig muss noch schlafen. Ich auch.'] },
    pond: { hello: 'Quak! Das Wasser ist genau richtig nass.', lines: ['Wetten, ich hüpfe höher als du?', 'Heute Abend gebe ich ein Quakkonzert.', 'Eine Fliege hat mich ausgelacht.'] },
    playground: { hello: 'Eine Rutsche! Ich rutsche zuerst. Nein, du!', lines: ['Noch einmal! Und noch einmal!', 'Ich habe Bambus in der Brotdose.', 'Schaukeln ist fast wie fliegen.'] },
    library: { hello: 'Schuhu! Tausend Geschichten warten auf uns.', lines: ['Hast du heute schon gelesen?', 'Mein Lieblingsbuch hat Eselsohren. Armer Esel.', 'Pst! Die Bücher träumen gerade.'] },
    icecream: { hello: 'Oink! Ich erfinde Eis mit Gurkengeschmack.', lines: ['Zwei Kugeln machen doppelt froh.', 'Gurkeneis mag nur ich. Umso besser!', 'Vorsicht, es tropft!'] },
    treehouse: { hello: 'Gähn … ein Haus mit Bett im Baum. Perfekt.', lines: ['Ich habe nur neunzehn Stunden geschlafen.', 'Von hier oben sieht man das ganze Meer.', 'Umarmst du auch gern Bäume?'] },
    windmill: { hello: 'Miau! Ich fange jeden Flügel. Irgendwann.', lines: ['Runde für Runde für Runde … schnurr.', 'Ich habe nichts umgeworfen. Fast nichts.', 'Mehl macht schöne Pfotenspuren.'] },
    lighthouse: { hello: 'Ahoi! Jetzt findet jedes Schiff den Weg zu uns.', lines: ['Ich habe eine Flaschenpost geschrieben.', 'Watscheln ist die beste Art zu gehen.', 'Am Horizont winkt ein Wal!'] },
    observatory: { hello: 'Oh, wie es funkelt! Ich zähle alle Sterne. Eins, zwei …', lines: ['Ich war bei tausendvier. Oder tausendfünf?', 'Der Mond hat mir zugezwinkert.', 'Meine Stacheln zeigen nach Norden.'] },
    castle: { hello: 'Ich spucke kein Feuer. Nur Konfetti. Versprochen!', lines: ['Im Schloss ist Platz für alle.', 'Hatschi! Ups, Konfetti.', 'Keiner baut so schön wie du!'] },
    // Second island
    woolhouse: { hello: 'Mäh! Hier ist es ja kuschelig. Ich stricke dir gleich einen Schal.', lines: ['Eine Masche rechts, eine Masche links, fertig!', 'Meine Wolle wächst schneller, als ich stricken kann.', 'Zum Einschlafen zähle ich Kinder.'] },
    teahouse: { hello: 'Oh, eine Kanne so groß wie ich! Magst du Erdbeertee?', lines: ['Vorsicht, heiß! Erst pusten, dann trinken.', 'Ich nehme sieben Löffel Honig. Nur heute.', 'Tee schmeckt am besten, wenn jemand dabei ist.'] },
    post: { hello: 'Nak, nak! Endlich kommen hier wieder Briefe an.', lines: ['Heute habe ich drei Briefe und einen Keks verteilt.', 'Ich kenne jede Wolke mit Namen.', 'Der schönste Brief hat ein Herz drauf.'] },
    bath: { hello: 'Eine Badewanne, in die ich hineinpasse! Achtung, gleich spritzt es!', lines: ['Mein Rüssel ist die beste Dusche.', 'Ich habe einen Bart aus Schaum. Steht er mir?', 'Nach dem Baden rieche ich nach Himbeere.'] },
    music: { hello: 'Ich kann brüllen, aber am liebsten singe ich. La, la, laaa!', lines: ['Klatsch mit: eins, zwei, drei!', 'Meine Mähne wackelt im Takt.', 'Leise singen ist schwerer als laut brüllen.'] },
    flight: { hello: 'Wuff! Bitte anschnallen, wir heben gleich ab!', lines: ['Ich jage keine Katzen. Nur Wolken.', 'Beim Landen wedle ich mit dem Schwanz.', 'Von oben sehen die Häuser aus wie Bauklötze.'] },
    atelier: { hello: 'So viele Farben! Keine Sorge, ich wische alles auf. Später.', lines: ['Blau und Gelb ergeben Grün. Das ist fast Zauberei!', 'Ich habe einen Punkt gemalt. Er heißt Karl.', 'An meinem Schwanz klebt noch Rot.'] },
    greenhouse: { hello: 'Ich komme gleich! So, da bin ich. Hier wächst ja alles.', lines: ['Meine Tomaten wachsen langsam. Das gefällt mir.', 'Ich habe mein Haus immer dabei.', 'Wer langsam geht, sieht mehr.'] },
    circus: { hello: 'Manege frei! Ich jongliere mit fünf Bananen. Na gut, mit zwei.', lines: ['Eine Banane habe ich aus Versehen gegessen.', 'Kannst du auf einem Bein stehen? Ich schon. Huch!', 'Der Applaus ist das Beste am Zirkus.'] },
    clocktower: { hello: 'Bin ich zu spät? Nein? Gut. Dann mache ich erst mal Pause.', lines: ['Die Uhr sagt tick. Ich sage … gleich.', 'Um acht stehe ich auf. Oder um zwölf.', 'Nur keine Eile, die Zeit läuft nicht weg.'] },
    wheel: { hello: 'Endlich etwas, das noch höher ist als ich!', lines: ['Von hier oben winke ich allen zu.', 'Mein Hals braucht drei Schals.', 'Ganz oben kitzeln die Wolken an der Nase.'] },
    palace: { hello: 'Willkommen im Palast! Jedes Zimmer hat eine andere Farbe.', lines: ['Mein Horn leuchtet, wenn ich mich freue.', 'Heute trage ich Glitzer. Wie jeden Tag.', 'Wünsch dir was! Ich drücke die Hufe.'] },
};
/** The houses of both islands with everything their friends say, for the recordings (scripts/audio) */
export const PLACES: Place[] = PLOTS.map(p => ({ ...p, friend: { ...p.friend, ...TALK[p.id] } }));
