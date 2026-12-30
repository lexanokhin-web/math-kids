import { artikelKlasse2List } from '../data/grundwortschatzKlasse2';
import { lines, pick, rnd, sample, shuffle, withWrong, type Generator } from './core';
import { MORE } from './deutschListen';

/** One table per level; each line is "a|b|c". The first lines are here, more of them in deutschListen.ts. */
const table = (more: readonly string[], ...levels: string[]) => levels.map((text, i) => lines(`${text}\n${more[i] ?? ''}`).map(line => line.split('|')));

/* ---------- Mehrzahl ---------- */
// Nouns whose plural is unusual or identical to a mass noun are left out
const NO_PLURAL = new Set('Atlas,Globus,Kohlrabi,Pudding,Löwenzahn,Geschirr,Hahn,Milch,Wasser,Käse,Eis,Schokolade,Honig,Reis,Fleisch,Salz,Pfeffer,Zucker,Kakao,Tee,Regen,Schnee,Donner,Nebel,Frühling,Sommer,Herbst,Winter,Sand,Luft,Licht,Pizza,Ananas,Balkon,Onkel,Wort,Schal,Pullover,Schatten,Wind,Feuer,Sonne,Mond,Alphabet,Kreide,Spielzeug,Haar,Turnbeutel,Bonbon'.split(','));
const PLURALS = artikelKlasse2List.filter(n => n.plural && !NO_PLURAL.has(n.word)).map(n => ({ ...n, many: n.plural!.replace('die ', '') }));
const umlaut = (w: string) => w.replace(/^(.*)(au|[aou])/i, (_, a: string, v: string) => a + ({ au: 'äu', a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü', Au: 'Äu' }[v] ?? v));
export const mehrzahl: Generator = level => {
    const n = pick(PLURALS.filter(p => p.level === Math.min(level, 2) || level === 3));
    const wrong = [`${n.word}s`, `${n.word}en`, `${n.word}er`, `${n.word}e`, `${umlaut(n.word)}e`, `${umlaut(n.word)}er`, n.word].map(w => w.replace(/ee(n|r)?$/, (_, x) => 'e' + (x ?? '')));
    const answer = `viele ${n.many}`;
    return { key: n.word, q: 'Eins und viele: Was passt?', big: `${n.gender} ${n.word}`, emoji: n.emoji, answer, options: withWrong(answer, wrong.filter(w => w !== n.many).map(w => `viele ${w}`), level === 1 ? 2 : 3), say: `${n.gender} ${n.word}` };
};

/* ---------- Zusammengesetzte Nomen ---------- */
const COMPOUNDS = table(MORE.baumeister,
    `Haus|Tür|die Haustür|🚪
Schnee|Mann|der Schneemann|⛄
Hand|Schuh|der Handschuh|🧤
Fuß|Ball|der Fußball|⚽
Regen|Bogen|der Regenbogen|🌈
Apfel|Baum|der Apfelbaum|🍎
Eis|Bär|der Eisbär|🐻‍❄️
Schul|Hof|der Schulhof|🏫
Zahn|Bürste|die Zahnbürste|🪥
Regen|Schirm|der Regenschirm|☂️
Käse|Brot|das Käsebrot|🧀
Bilder|Buch|das Bilderbuch|📖
Spiel|Platz|der Spielplatz|🛝
Wasser|Ball|der Wasserball|🏐
Feuer|Wehr|die Feuerwehr|🚒`,
    `Sonne|Blume|die Sonnenblume|🌻
Geburtstag|Kuchen|der Geburtstagskuchen|🎂
Tasche|Lampe|die Taschenlampe|🔦
Kartoffel|Suppe|die Kartoffelsuppe|🥣
Tomate|Suppe|die Tomatensuppe|🍅
Hund|Hütte|die Hundehütte|🐶
Katze|Korb|der Katzenkorb|🐱
Sonne|Brille|die Sonnenbrille|🕶️
Blume|Topf|der Blumentopf|🪴
Schule|Bus|der Schulbus|🚌
Winter|Jacke|die Winterjacke|🧥
Kinder|Zimmer|das Kinderzimmer|🧸
Frühstück|Ei|das Frühstücksei|🥚
Wolle|Mütze|die Wollmütze|🧶`,
    `Weihnachten|Baum|der Weihnachtsbaum|🎄
Straße|Bahn|die Straßenbahn|🚋
Schokolade|Eis|das Schokoladeneis|🍦
Freundschaft|Band|das Freundschaftsband|💞
Woche|Ende|das Wochenende|📅
Zeitung|Papier|das Zeitungspapier|📰
Rettung|Wagen|der Rettungswagen|🚑
Geschichte|Buch|das Geschichtenbuch|📚
Hochzeit|Kleid|das Hochzeitskleid|👰
Küche|Tisch|der Küchentisch|🍽️
Auge|Arzt|der Augenarzt|👁️
Himmel|Bett|das Himmelbett|🛏️`);
export const wortBaumeister: Generator = level => {
    const list = COMPOUNDS[level - 1];
    const [a, b, whole, emoji] = pick(list);
    const [gender, word] = whole.split(' ');
    if (level > 1 && Math.random() < 0.4) return { key: `${word}?`, q: 'Welcher Begleiter passt?', big: `? ${word}`, emoji, answer: gender, options: ['der', 'die', 'das'], hint: `Das letzte Wort bestimmt den Begleiter: ${b}.` };
    const others = list.filter(x => x[2] !== whole).map(x => x[2].split(' ')[1]);
    const reversed = b + a.toLowerCase();
    return { key: word, q: 'Baue ein neues Wort!', big: `${a} + ${b}`, emoji: level === 1 ? emoji : undefined, answer: word, options: withWrong(word, [reversed, ...sample(others, 2)]), explain: `${whole} ${emoji}`, say: `${a}, ${b}` };
};

/* ---------- Sätze bauen ---------- */
const SENTENCES = [
    `Der Hund bellt laut.
Ich mag Eis.
Mama liest ein Buch.
Die Katze schläft gern.
Wir spielen im Garten.
Das Baby lacht.
Oma backt einen Kuchen.
Der Ball ist rot.
Tom malt ein Haus.
Die Sonne scheint hell.
Papa kocht heute Suppe.
Der Frosch hüpft weit.
Lina hat zwei Hasen.
Ich putze meine Zähne.`,
    `Am Montag gehen wir schwimmen.
Der kleine Igel sucht Futter.
Meine Schwester fährt schnell Fahrrad.
Im Winter bauen wir Schneemänner.
Das Eichhörnchen versteckt eine Nuss.
Opa erzählt eine lustige Geschichte.
Die Kinder füttern die Enten.
Heute hat Ben Geburtstag.
Auf dem Baum sitzt eine Eule.
Mein Freund wohnt in Berlin.
Nach der Schule esse ich Nudeln.
Der Bus kommt um acht Uhr.
Im Zoo sehen wir viele Tiere.
Die Lehrerin schreibt an die Tafel.`,
    `Weil es regnet, bleiben wir zu Hause.
Wenn die Ampel rot ist, warten wir.
Emil freut sich, weil bald Ferien sind.
Bevor ich schlafe, lese ich noch.
Die Bienen sammeln Nektar und machen daraus Honig.
Gestern haben wir einen Drachen gebaut.
Der Hund, der dort bellt, heißt Bello.
Ich glaube, dass Mia gewinnt.
Als es dunkel wurde, gingen wir heim.
Nachdem wir gegessen haben, spülen wir ab.
Paul fragt, ob du mitspielen möchtest.
Obwohl es kalt ist, essen wir Eis.`].map((text, i) => lines(`${text}\n${MORE.satzbau[i]}`));
export const satzbau: Generator = level => {
    const sentence = pick(SENTENCES[level - 1]);
    return { key: sentence, q: 'Baue den Satz!', order: sentence.split(' '), say: sentence, hint: 'Der Satz beginnt groß und endet mit einem Punkt.' };
};

/* ---------- Satzzeichen ---------- */
const MARKS = table(MORE.satzzeichen,
    `Wie heißt du|?
Ich habe einen Hund|.
Wo ist mein Schuh|?
Hilfe, es brennt|!
Der Ball ist blau|.
Kommst du mit|?
Stopp, die Ampel ist rot|!
Wir gehen in die Schule|.
Wer hat den Keks gegessen|?
Oma wohnt in der Stadt|.
Aua, das tut weh|!
Wann beginnt die Pause|?`,
    `Warum ist der Himmel blau|?
Pass auf, ein Auto|!
Im Herbst fallen die Blätter|.
Darf ich noch ein Stück Kuchen haben|?
Sei bitte leise|!
Igel schlafen im Winter|.
Wie viele Beine hat eine Spinne|?
Hurra, wir haben gewonnen|!
Mein Bruder spielt Gitarre|.
Hast du deine Hausaufgaben gemacht|?
Lauf schnell weg|!
Am Samstag besuchen wir Tante Ida|.`,
    `Ich möchte wissen, wie spät es ist|.
Weißt du, wo der Schlüssel liegt|?
Er fragt, ob es morgen regnet|.
So ein tolles Tor|!
Mama sagt, dass wir gleich essen|.
Kannst du mir sagen, wann der Zug kommt|?
Hör sofort damit auf|!
Niemand weiß, wer angerufen hat|.
Ob das wohl gut geht|?
Was für ein schöner Regenbogen|!`);
export const satzzeichen: Generator = level => {
    const [text, mark] = pick(MARKS[level - 1]);
    return { key: text, q: 'Welches Zeichen fehlt?', text: `${text} __`, answer: mark, options: ['.', '?', '!'], hint: 'Frage: ?  Ausruf oder Befehl: !  Erzählen: .', say: text + mark };
};

/* ---------- Groß oder klein ---------- */
const CASES = table(MORE.grossKlein,
    `Der __ bellt.|Hund|hund
Ich __ gern Eis.|esse|Esse
Die __ ist rot.|Blume|blume
Wir __ im Park.|spielen|Spielen
Das Auto ist __.|schnell|Schnell
Mein __ heißt Ben.|Bruder|bruder
Der Apfel ist __.|süß|Süß
Im __ steht ein Bett.|Zimmer|zimmer
Oma __ Kuchen.|backt|Backt
__ Katze schläft.|Die|die
Der Fisch __ im Teich.|schwimmt|Schwimmt
Ich habe eine __.|Schwester|schwester`,
    `Am __ gehe ich zum Turnen.|Montag|montag
Der __ Hund knurrt.|große|Große
Wir trinken __ Saft.|kalten|Kalten
Im __ ist es warm.|Sommer|sommer
Papa __ sein Fahrrad.|repariert|Repariert
Die __ hat fünf Finger.|Hand|hand
Lisa ist __ und lacht.|fröhlich|Fröhlich
Hast du __ Bruder gesehen?|meinen|Meinen
Die Kinder haben viel __.|Spaß|spaß
Der Lehrer __ eine Frage.|stellt|Stellt
Meine __ zeigt acht Uhr.|Uhr|uhr
Das Wasser ist sehr __.|tief|Tief`,
    `Beim __ singe ich gern.|Duschen|duschen
Heute __ gehen wir ins Kino.|Abend|abend
Ich gehe __ zum Schwimmen.|montags|Montags
Wir wünschen dir viel __.|Glück|glück
Das __ macht ihm Freude.|Malen|malen
Er kann sehr gut __.|malen|Malen
Zum __ braucht man Ruhe.|Lesen|lesen
Ich habe etwas __ gesehen.|Schönes|schönes
Unsere __ ist groß.|Freundschaft|freundschaft
Sie hat große __ vor Spinnen.|Angst|angst
Wir __ morgen nach Hamburg.|fahren|Fahren`);
export const grossKlein: Generator = level => {
    const [text, answer, wrong] = pick(CASES[level - 1]);
    return { key: text, q: 'Groß oder klein?', text, answer, options: shuffle([answer, wrong]), hint: 'Nomen und Satzanfänge schreibt man groß.' };
};

/* ---------- Richtig schreiben ---------- */
const SPELLING = table(MORE.rechtschreiben,
    `Hund|Hunt,Hunnd|🐶
Biene|Bine,Beine|🐝
Schule|Schuhle,Shule|🏫
Fisch|Fich,Visch|🐟
Vogel|Fogel,Vohgel|🐦
Auto|Outo,Auhto|🚗
Baum|Baun,Boum|🌳
Stern|Schtern,Stehrn|⭐
Eis|Ais,Eiß|🍦
Katze|Kaze,Kazte|🐱
Apfel|Abfel,Appfel|🍎
Brief|Brif,Breif|✉️
Ei|Ai,Ey|🥚
Spinne|Schpinne,Spine|🕷️
Maus|Mauß,Mous|🐭
Bett|Bet,Bätt|🛏️`,
    `Fahrrad|Farrad,Fahrad|🚲
Sonne|Sone,Sohne|☀️
Schlüssel|Schlüsel,Schlüßel|🔑
Brücke|Brüke,Brükke|🌉
Hase|Haase,Hahse|🐰
Berg|Berk,Bärg|⛰️
Schmetterling|Schmeterling,Schmetterlink|🦋
Zähne|Zehne,Zäne|🦷
Mütze|Müze,Müzze|🧢
Käse|Kese,Kähse|🧀
Fuß|Fus,Fuss|🦶
Fuchs|Fux,Fucks|🦊
Löffel|Löfel,Löffell|🥄
Schnecke|Schneke,Schnekke|🐌
Korb|Korp,Korrb|🧺
Schiff|Schif,Schieff|🚢`,
    `Weihnachten|Weinachten,Weihnachtn|🎄
Geburtstag|Geburtztag,Geburstag|🎂
Schokolade|Schockolade,Schokollade|🍫
Eichhörnchen|Eichhörnschen,Eichörnchen|🐿️
Vielleicht|Fielleicht,Villeicht|🤔
Straße|Strasse,Schtraße|🛣️
Krokodil|Krokodiel,Krockodil|🐊
Fernseher|Fernseer,Vernseher|📺
Gewitter|Gewiter,Gewietter|⛈️
Maschine|Maschiene,Mashine|⚙️
Thermometer|Termometer,Thermometa|🌡️
Pizza|Pitza,Piza|🍕
Spaziergang|Spatziergang,Spazirgang|🚶
Paket|Packet,Pakeht|📦
Geschirr|Geschir,Geschierr|🍽️`);
export const richtigSchreiben: Generator = level => {
    const [answer, wrong, emoji] = pick(SPELLING[level - 1]);
    return { key: answer, q: 'Welches Wort ist richtig geschrieben?', emoji, answer, options: shuffle([answer, ...wrong.split(',')]), say: answer };
};

/* ---------- Verben ---------- */
const PERSONS = ['ich', 'du', 'er', 'wir', 'ihr', 'sie alle'];
const VERBS = table(MORE.verben,
    `spielen|spiele,spielst,spielt,spielen,spielt,spielen
malen|male,malst,malt,malen,malt,malen
lernen|lerne,lernst,lernt,lernen,lernt,lernen
lachen|lache,lachst,lacht,lachen,lacht,lachen
kochen|koche,kochst,kocht,kochen,kocht,kochen
hören|höre,hörst,hört,hören,hört,hören
singen|singe,singst,singt,singen,singt,singen
schwimmen|schwimme,schwimmst,schwimmt,schwimmen,schwimmt,schwimmen
kommen|komme,kommst,kommt,kommen,kommt,kommen`,
    `sein|bin,bist,ist,sind,seid,sind
haben|habe,hast,hat,haben,habt,haben
laufen|laufe,läufst,läuft,laufen,lauft,laufen
fahren|fahre,fährst,fährt,fahren,fahrt,fahren
schlafen|schlafe,schläfst,schläft,schlafen,schlaft,schlafen
sehen|sehe,siehst,sieht,sehen,seht,sehen
geben|gebe,gibst,gibt,geben,gebt,geben
lesen|lese,liest,liest,lesen,lest,lesen
essen|esse,isst,isst,essen,esst,essen
arbeiten|arbeite,arbeitest,arbeitet,arbeiten,arbeitet,arbeiten`,
    `wissen|weiß,weißt,weiß,wissen,wisst,wissen
können|kann,kannst,kann,können,könnt,können
müssen|muss,musst,muss,müssen,müsst,müssen
dürfen|darf,darfst,darf,dürfen,dürft,dürfen
wollen|will,willst,will,wollen,wollt,wollen
mögen|mag,magst,mag,mögen,mögt,mögen
werden|werde,wirst,wird,werden,werdet,werden
nehmen|nehme,nimmst,nimmt,nehmen,nehmt,nehmen
sprechen|spreche,sprichst,spricht,sprechen,sprecht,sprechen
treffen|treffe,triffst,trifft,treffen,trefft,treffen`);
export const verben: Generator = level => {
    const [verb, list] = pick(VERBS[level - 1]);
    const forms = list.split(','), i = rnd(0, 5);
    return { key: verb + i, q: `Wie heißt es richtig? (${verb})`, big: `${PERSONS[i]} ___`, answer: forms[i], options: withWrong(forms[i], forms) };
};
const PAST = table(MORE.vergangenheit,
    `ich spiele|ich spielte|ich spielen,ich gespielt
ich male|ich malte|ich gemalt,ich malst
ich lache|ich lachte|ich gelacht,ich lachst
ich bin|ich war|ich bist,ich seid
ich habe|ich hatte|ich hast,ich gehabt
ich koche|ich kochte|ich gekocht,ich kochst
ich lerne|ich lernte|ich gelernt,ich lernst
ich baue|ich baute|ich gebaut,ich baust
ich höre|ich hörte|ich gehört,ich hörst
ich wohne|ich wohnte|ich gewohnt,ich wohnst
ich tanze|ich tanzte|ich getanzt,ich tanz
ich suche|ich suchte|ich gesucht,ich suchst`,
    `ich gehe|ich ging|ich gehte,ich gang
ich sehe|ich sah|ich sehte,ich seh
ich komme|ich kam|ich kommte,ich komm
ich laufe|ich lief|ich laufte,ich läufte
ich esse|ich aß|ich esste,ich iss
ich trinke|ich trank|ich trinkte,ich trunk
ich schlafe|ich schlief|ich schlafte,ich schläfte
ich fahre|ich fuhr|ich fahrte,ich fährte
ich singe|ich sang|ich singte,ich sung
ich gebe|ich gab|ich gebte,ich gib`,
    `sie schreibt|sie schrieb|sie schreibte,sie schreib
er springt|er sprang|er springte,er sprung
wir fliegen|wir flogen|wir fliegten,wir flugen
es brennt|es brannte|es gebrannt,es brann
er denkt|er dachte|er denkte,er dankte
sie bringt|sie brachte|sie bringte,sie brang
ihr findet|ihr fandet|ihr findetet,ihr fundet
er weiß|er wusste|er weißte,er wisste
sie verliert|sie verlor|sie verlierte,sie verlur
wir ziehen|wir zogen|wir ziehten,wir zugen
er liest|er las|er leste,er lies`);
export const vergangenheit: Generator = level => {
    const [now, then, wrong] = pick(PAST[level - 1]);
    return { key: now, q: 'Heute und früher: Was passt?', big: `Heute: ${now}`, text: 'Früher: ___', answer: then, options: shuffle([then, ...wrong.split(',')]), hint: 'Stell dir vor, du erzählst eine Geschichte von gestern.' };
};

/* ---------- Steigern ---------- */
const STEPS = table(MORE.steigern,
    `klein|kleiner|am kleinsten
schnell|schneller|am schnellsten
schön|schöner|am schönsten
laut|lauter|am lautesten
leise|leiser|am leisesten
dick|dicker|am dicksten
hell|heller|am hellsten
süß|süßer|am süßesten
tief|tiefer|am tiefsten`,
    `groß|größer|am größten
alt|älter|am ältesten
jung|jünger|am jüngsten
kalt|kälter|am kältesten
warm|wärmer|am wärmsten
lang|länger|am längsten
kurz|kürzer|am kürzesten
stark|stärker|am stärksten
klug|klüger|am klügsten`,
    `gut|besser|am besten
viel|mehr|am meisten
gern|lieber|am liebsten
hoch|höher|am höchsten
nah|näher|am nächsten
teuer|teurer|am teuersten
dunkel|dunkler|am dunkelsten
gesund|gesünder|am gesündesten`);
export const steigern: Generator = level => {
    const row = pick(STEPS[level - 1]);
    const i = rnd(1, 2), stem = row[0];
    const wrong = i === 1 ? [`${stem}er`, `${stem}erer`, `mehr ${stem}`, `${stem}ste`, umlaut(stem) + 'er'] : [`am ${stem}sten`, `am ${stem}eren`, `am mehr ${stem}`, `am ${umlaut(stem)}eren`];
    // "tiefer/tiefste" style forms that are correct must never be offered as wrong
    return { key: stem + i, q: 'Welches Wort fehlt?', big: row.map((w, j) => (j === i ? '?' : w)).join(' → '), answer: row[i], options: withWrong(row[i], wrong.filter(w => !row.includes(w) && !(/e[lr]$/.test(stem) && w === `${stem}er`) && !(stem === 'gesund' && w.startsWith('gesunder')) && !(stem === 'gesund' && w === 'am gesundsten')), 2) };
};

/* ---------- ABC ---------- */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ABC_WORDS = lines(`Affe,Ball,Clown,Dose,Ente,Fisch,Gabel,Hase,Igel,Jacke,Katze,Lampe,Maus,Nase,Ofen,Pilz,Qualle,Regen,Sonne,Tiger,Uhr,Vogel,Wolke,Zebra`)[0].split(',');
const ABC_CLOSE = `Baum,Bett,Biene,Blume,Brot,Buch
Haus,Hexe,Himmel,Hose,Hund
Kamel,Keks,Kind,Koffer,Kuchen
Mantel,Messer,Milch,Mond,Mund
Tafel,Tee,Tiger,Topf,Tür
Schaf,Schere,Schiff,Schnee,Schule
Salat,Seife,Sofa,Spiegel,Stern,Suppe
Fahne,Feder,Fenster,Fisch,Flasche,Frosch
Gabel,Garten,Geld,Gitarre,Glas,Gras
Lampe,Leiter,Licht,Loch,Löffel,Luft
Nadel,Nase,Nest,Nudel,Nuss
Pferd,Pilz,Pinsel,Pirat,Puppe
Rabe,Radio,Rakete,Regen,Ring,Rose
Wald,Wasser,Welle,Wiese,Wind,Wolke
Zahn,Zaun,Zebra,Zelt,Ziege,Zucker`.split('\n').map(l => l.split(','));
export const abc: Generator = level => {
    if (level === 1 && Math.random() < 0.6) {
        const i = rnd(1, 24), after = Math.random() < 0.6;
        const answer = ABC[i + (after ? 1 : -1)];
        return { key: ABC[i] + after, q: `Welcher Buchstabe kommt ${after ? 'nach' : 'vor'} ${ABC[i]}?`, big: after ? `${ABC[i]} → ?` : `? → ${ABC[i]}`, answer, options: withWrong(answer, [...ABC].filter((c, j) => Math.abs(j - i) < 4 && c !== ABC[i])), hint: 'Sing das ABC-Lied leise mit.' };
    }
    const words = level === 3 ? sample(pick(ABC_CLOSE), 4) : sample(ABC_WORDS, level === 1 ? 3 : 5);
    const order = words.sort((a, b) => a.localeCompare(b, 'de'));
    return { key: order.join(), q: 'Ordne nach dem ABC!', order, hint: level === 3 ? 'Gleicher Anfang? Dann vergleiche den nächsten Buchstaben.' : 'Achte auf den ersten Buchstaben.' };
};

/* ---------- Was passt nicht? ---------- */
const GROUPS = table([],
    `Tiere|Hund,Katze,Pferd,Maus,Kuh,Hase
Obst|Apfel,Birne,Banane,Kirsche,Traube
Farben|rot,blau,grün,gelb,lila
Kleidung|Hose,Jacke,Socke,Mütze,Pullover
Fahrzeuge|Auto,Bus,Zug,Fahrrad,Traktor
Möbel|Tisch,Stuhl,Bett,Schrank,Sofa
Spielzeug|Puppe,Ball,Teddy,Kreisel,Bausteine`,
    `Vögel|Amsel,Eule,Storch,Specht,Taube
Gemüse|Gurke,Karotte,Brokkoli,Zwiebel,Spinat
Werkzeuge|Hammer,Säge,Zange,Bohrer,Schraubenzieher
Insekten|Biene,Ameise,Fliege,Käfer,Wespe
Berufe|Bäcker,Arzt,Lehrerin,Pilotin,Koch
Körperteile|Arm,Bein,Nase,Knie,Bauch
Wetter|Regen,Schnee,Nebel,Hagel,Gewitter
Geschirr|Teller,Tasse,Schüssel,Becher,Untertasse`,
    `Bäume|Eiche,Buche,Tanne,Birke,Ahorn
Blumen|Tulpe,Rose,Nelke,Narzisse,Veilchen
Musikinstrumente|Geige,Flöte,Trompete,Klavier,Trommel
Planeten|Mars,Venus,Jupiter,Saturn,Neptun
Gefühle|Freude,Wut,Angst,Trauer,Stolz
Länder|Italien,Spanien,Polen,Frankreich,Schweden
Verben|laufen,singen,denken,schreiben,träumen
Adjektive|mutig,weich,bunt,ehrlich,schmal
Gewässer|See,Fluss,Bach,Meer,Teich`);
export const wasPasstNicht: Generator = level => {
    const list = GROUPS[level - 1];
    const [a, b] = sample(list, 2);
    if (Math.random() < 0.35) { const words = sample(a[1].split(','), 3); return { key: a[0] + words.join(), twin: `all ${a[0]}`, q: 'Wie heißt das Wort für alle?', text: words.join(', '), answer: a[0], options: withWrong(a[0], list.map(g => g[0])) }; }
    const odd = pick(b[1].split(','));
    return { key: a[0] + odd, twin: odd, q: 'Was passt nicht dazu?', answer: odd, options: shuffle([odd, ...sample(a[1].split(','), 3)]), explain: `Die anderen gehören zusammen: ${a[0]}.` };
};

/* ---------- Anfangslaut und Silben ---------- */
const SOUNDS = table(MORE.anlaute,
    `Affe|A|🐒
Ball|B|⚽
Dino|D|🦖
Ente|E|🦆
Fisch|F|🐟
Gans|G|🪿
Hase|H|🐰
Igel|I|🦔
Kuh|K|🐮
Löwe|L|🦁
Maus|M|🐭
Nase|N|👃
Oma|O|👵
Pinguin|P|🐧
Rakete|R|🚀
Sonne|S|☀️
Tiger|T|🐯
Uhr|U|⏰
Wal|W|🐳
Zebra|Z|🦓`,
    `Schaf|Sch|🐑
Stern|St|⭐
Spinne|Sp|🕷️
Schnecke|Sch|🐌
Stuhl|St|🪑
Spiegel|Sp|🪞
Eis|Ei|🍦
Auto|Au|🚗
Eule|Eu|🦉
Pfanne|Pf|🍳
Pferd|Pf|🐴
Schere|Sch|✂️
Stiefel|St|👢
Auge|Au|👁️
Schule|Sch|🏫`,
    `Vogel|V|🐦
Vater|V|👨
Fuchs|F|🦊
Feder|F|🪶
Vulkan|V|🌋
Vase|V|🏺
Qualle|Qu|🪼
Quadrat|Qu|🟦
Pflaster|Pf|🩹
Fahne|F|🚩
Chamäleon|Ch|🦎
Computer|C|💻
Krone|Kr|👑
Yak|Y|🐃`);
const SOUND_OPTIONS = [[...'ABDEFGHIJKLMNOPRSTUWZ'], ['Sch', 'St', 'Sp', 'Ei', 'Au', 'Eu', 'Pf'], ['V', 'F', 'W', 'Pf', 'Qu', 'Ch', 'C', 'K', 'Y', 'Kn', 'Kr', 'Bl', 'Gl', 'Tr', 'Zw']];
export const anlaute: Generator = level => {
    const [word, sound, emoji] = pick(SOUNDS[level - 1]);
    return { key: word, q: 'Womit beginnt das Wort?', big: '_' + word.slice(sound.length), emoji, answer: sound, options: withWrong(sound, SOUND_OPTIONS[level - 1].filter(o => !o.startsWith(sound) && !sound.startsWith(o))), say: word };
};

/* ---------- Rätsel: Verdrehte Buchstaben, ie/ei, doppelte Mitlaute ---------- */
const TWINS = table(MORE.fehlendeLaute,
    `B__ne|ie|ei|🐝
__s|Ei|Ie|🍦
Br__f|ie|ei|✉️
S__fe|ei|ie|🧼
Z__ge|ie|ei|🐐
B__n|ei|ie|🦵
Sp__gel|ie|ei|🪞
St__n|ei|ie|🪨
R__s|ei|ie|🍚
W__se|ie|ei|🌱
Schw__n|ei|ie|🐷
Fl__ge|ie|ei|🪰`,
    `So__e|nn|n|☀️
Ka__e|tz|z|🐱
Be__|tt|t|🛏️
Te__er|ll|l|🍽️
Brü__e|ck|k|🌉
Na__e|s|ss|👃
Lö__el|ff|f|🥄
Schne__e|ck|k|🐌
Mu__el|sch|ch|🐚
Blu__e|m|mm|🌸
Wo__e|lk|lg|☁️
Mü__e|tz|z|🧢`,
    `Hun__|d|t|🐶
Kor__|b|p|🧺
Ber__|g|k|⛰️
Z__ne|äh|eh|🦷
B__me|äu|eu|🌳
H__ser|äu|eu|🏘️
L__te|eu|äu|👥
Fa__rad|hr|r|🚲
Fu__|ß|s|🦶
Gra__|s|ß|🌱
Hel__|d|t|🦸
Kr__z|eu|äu|➕`);
export const fehlendeLaute: Generator = level => {
    const [gap, answer, wrong, emoji] = pick(TWINS[level - 1]);
    const word = gap.replace('__', answer);
    return { key: gap, q: 'Was fehlt im Wort?', big: gap, emoji, answer, options: shuffle([answer, wrong]), explain: word, say: word, hint: level === 3 ? 'Verlängere das Wort oder suche ein verwandtes Wort.' : 'Höre dir das Wort an.' };
};
