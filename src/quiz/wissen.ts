import { lines, pick, sample, shuffle, withWrong, type Generator } from './core';

/** Question sets: "question|right answer|wrong,wrong,wrong|short explanation" */
const facts = (...levels: string[]): Generator => {
    const sets = levels.map(t => lines(t).map(l => l.split('|')));
    return level => {
        // Now and then an easier question, so knowledge is repeated
        const [q, answer, wrong, explain] = pick(sets[level > 1 && Math.random() < 0.25 ? level - 2 : level - 1]);
        return { key: q, q, answer, options: withWrong(answer, wrong.split(wrong.includes(';') ? ';' : ',')), explain, say: q };
    };
};

export const tiere = facts(
    `Welches Tier gibt uns Milch?|Kuh|Huhn,Hund,Fisch|Aus Kuhmilch macht man auch Käse und Joghurt.
Welches Tier legt Eier?|Huhn|Katze,Pferd,Schaf|Ein Huhn legt fast jeden Tag ein Ei.
Wo wohnt der Fisch?|im Wasser|im Nest,im Stall,auf dem Baum|Fische atmen im Wasser mit Kiemen.
Welches Tier hat einen langen Rüssel?|Elefant|Giraffe,Löwe,Affe|Mit dem Rüssel kann er trinken, greifen und duschen.
Welches Tier hat Stacheln?|Igel|Hase,Maus,Reh|Bei Gefahr rollt sich der Igel zur Kugel zusammen.
Wie viele Beine hat ein Hund?|4|2,6,8|Hunde laufen auf vier Pfoten.
Welches Tier kann fliegen?|Amsel|Pinguin,Hund,Frosch|Pinguine sind Vögel, können aber nicht fliegen.
Welches Tier trägt sein Haus auf dem Rücken?|Schnecke|Biene,Frosch,Hamster|Bei Trockenheit zieht sie sich ins Haus zurück.
Wer macht den Honig?|Bienen|Ameisen,Fliegen,Käfer|Bienen machen Honig aus Blütennektar.
Wie heißt das Kind vom Hund?|Welpe|Kalb,Küken,Fohlen|Ein Welpe trinkt am Anfang Milch bei der Mutter.
Wie heißt das Kind vom Pferd?|Fohlen|Kalb,Lamm,Welpe|Ein Fohlen kann bald nach der Geburt stehen.
Welches Tier quakt?|Frosch|Kuh,Schaf,Pferd|Froschmännchen locken so die Weibchen an.`,
    `Wie viele Beine hat ein Insekt?|6|4,8,10|Bienen, Käfer und Ameisen haben alle sechs Beine.
Wie viele Beine hat eine Spinne?|8|4,6,10|Mit acht Beinen ist sie kein Insekt.
Was wird aus einer Raupe?|Schmetterling|Biene,Spinne,Regenwurm|Dazwischen ruht sie als Puppe.
Was wird aus einer Kaulquappe?|Frosch|Fisch,Eidechse,Schnecke|Ihr wachsen Beine und der Schwanz verschwindet.
Welches Tier hält Winterschlaf?|Igel|Reh,Fuchs,Amsel|Er frisst sich vorher ein Fettpolster an.
Was frisst ein Eichhörnchen gern?|Nüsse|Gras,Fische,Honig|Es versteckt Nüsse als Vorrat für den Winter.
Welches Tier ist nachts wach?|Eule|Huhn,Biene,Schmetterling|Eulen hören und sehen auch im Dunkeln sehr gut.
Welches ist das größte Tier der Welt?|Blauwal|Elefant,Giraffe,Hai|Er kann etwa 30 Meter lang werden.
Welches Landtier ist am höchsten?|Giraffe|Elefant,Kamel,Pferd|Sie wird über fünf Meter hoch.
Womit atmet ein Fisch?|mit Kiemen|mit der Nase,mit Lungen,mit der Haut|Kiemen holen den Sauerstoff aus dem Wasser.
Wer klopft Löcher in Bäume?|Specht|Storch,Ente,Schwan|Dort sucht er Insekten und baut seine Höhle.
Welcher Vogel legt Eier in fremde Nester?|Kuckuck|Meise,Amsel,Storch|Andere Vögel ziehen seine Küken groß.`,
    `Zu welcher Gruppe gehört der Wal?|Säugetiere|Fische,Vögel,Reptilien|Wale atmen Luft und säugen ihre Jungen.
Welches Säugetier kann richtig fliegen?|Fledermaus|Eichhörnchen,Pinguin,Maulwurf|Sie findet ihren Weg mit Echos.
Welches Tier ist ein Reptil?|Schlange|Frosch,Hai,Maus|Reptilien haben eine trockene Haut mit Schuppen.
Welches Landtier läuft am schnellsten?|Gepard|Pferd,Löwe,Hase|Er schafft über 90 Kilometer in der Stunde.
Wie nennt man Tiere, die nur Pflanzen fressen?|Pflanzenfresser|Fleischfresser,Allesfresser,Raubtiere|Kühe, Rehe und Hasen gehören dazu.
Wohin ziehen viele Zugvögel im Herbst?|in den Süden|in den Norden,ins Gebirge,unter die Erde|Dort ist es wärmer und sie finden Futter.
Wie viele Arme hat ein Krake?|8|6,10,12|Ein Krake hat außerdem drei Herzen.
Wo leben Eisbären?|in der Arktis|in der Antarktis,in Afrika,in Australien|Pinguine leben dagegen im Süden der Erde.
Was ist ein Amphibium?|Frosch|Schlange,Fisch,Vogel|Amphibien leben im Wasser und an Land.
Womit riecht eine Schlange vor allem?|mit der Zunge|mit den Augen,mit dem Schwanz,mit den Zähnen|Deshalb züngelt sie so oft.
Welche Tiere haben eine Wirbelsäule?|Vögel|Schnecken,Würmer,Käfer|Tiere mit Wirbelsäule heißen Wirbeltiere.`);

export const natur = facts(
    `Was brauchen Pflanzen zum Wachsen?|Wasser und Licht|Saft und Brot,nur Steine,Musik|Auch Luft und Nährstoffe helfen beim Wachsen.
Wann fallen die Blätter vom Baum?|im Herbst|im Frühling,im Sommer,im Mai|So spart der Baum im Winter Wasser.
Wann schneit es am ehesten?|im Winter|im Sommer,im Juli,im August|Schnee braucht kalte Luft.
Was wächst an einem Apfelbaum?|Äpfel|Birnen,Nüsse,Kirschen|Vorher hatte der Baum weiße Blüten.
Welche Farbe hat eine reife Banane?|gelb|blau,rot,schwarz|Unreife Bananen sind grün.
Was scheint am Tag vom Himmel?|die Sonne|der Regen,die Lampe,der Schnee|Die Sonne ist ein Stern.
Was sieht man manchmal bei Regen und Sonne?|einen Regenbogen|den Nordpol,einen Schneemann,Sterne|Das Licht teilt sich in den Tropfen in Farben.
Wo wächst die Karotte?|unter der Erde|am Baum,im Wasser,auf dem Dach|Wir essen die Wurzel der Pflanze.
Was steckt in einer Kirsche?|ein Kern|ein Ei,eine Nuss,ein Stein aus Gold|Aus dem Kern kann ein neuer Baum wachsen.
Wohin gehört eine Bananenschale?|in den Biomüll|ins Altpapier,ins Altglas,auf den Weg|Aus Biomüll kann Erde werden.`,
    `Was wird aus Wasser, wenn es sehr kalt ist?|Eis|Dampf,Sand,Öl|Wasser gefriert bei null Grad.
Was wird aus Wasser, wenn es kocht?|Dampf|Eis,Schnee,Salz|Wasser kocht bei etwa 100 Grad.
Welcher Teil der Pflanze saugt Wasser auf?|die Wurzel|die Blüte,das Blatt,die Frucht|Wurzeln halten die Pflanze auch fest.
Welcher Baum ist ein Nadelbaum?|Fichte|Eiche,Buche,Birke|Fichten bleiben auch im Winter grün.
Wo wachsen Eicheln?|an der Eiche|an der Tanne,an der Birke,an der Kastanie|Eichhörnchen und Wildschweine fressen sie gern.
In welche Tonne gehört eine Zeitung?|Altpapier|Biomüll,Altglas,Restmüll|Aus Altpapier entsteht neues Papier.
Warum blühen Blumen so bunt?|um Insekten anzulocken|um Regen zu machen,um zu schlafen,um warm zu bleiben|Bienen tragen dann den Blütenstaub weiter.
Woraus macht man Mehl?|aus Getreide|aus Kartoffeln mit Käse,aus Sand,aus Milch|Weizen und Roggen sind Getreide.
Was misst ein Thermometer?|die Temperatur|den Wind,die Zeit,das Gewicht|Wir messen in Grad Celsius.
Was folgt auf den Blitz?|der Donner|der Nebel,der Schnee,der Mond|Licht ist viel schneller als der Schall.
Wo entspringt ein Fluss?|an der Quelle|im Meer,am Strand,in der Wolke|Am Ende fließt er in einen See oder ins Meer.`,
    `Welches Gas brauchen wir zum Atmen?|Sauerstoff|Helium,Kohlenstoffdioxid,Wasserdampf|Pflanzen stellen Sauerstoff her.
Was ist Fotosynthese?|Pflanzen machen Nahrung mit Licht|Fotos von Pflanzen,Regen im Wald,Winterschlaf der Bäume|Dabei entsteht auch Sauerstoff.
Was geschieht mit Wasser in der Sonne?|es verdunstet|es brennt,es wird zu Sand,es wird schwerer|Der Dampf steigt auf und bildet Wolken.
Warum schwimmt Eis auf Wasser?|Eis ist leichter als gleich viel Wasser|Eis ist warm,Eis hat Luftpumpen,Wasser ist süß|Deshalb friert ein See von oben zu.
Welcher Stoff leitet Strom gut?|Kupfer|Holz,Gummi,Glas|Darum sind Kabel innen aus Kupfer.
Was zieht ein Magnet an?|Eisen|Holz,Papier,Plastik|Auch Nickel und Kobalt sind magnetisch.
Wie nennt man den Kreislauf aus Regen, Fluss und Wolken?|Wasserkreislauf|Blutkreislauf,Jahreskreis,Kreisverkehr|Das Wasser der Erde geht nie verloren.
Wie erkennt man das Alter eines gefällten Baumes?|an den Jahresringen|an den Blättern,an der Farbe,an den Wurzeln|Jedes Jahr kommt ein Ring dazu.
Welche Energie kommt vom Wind?|Windkraft|Kohle,Erdöl,Atomkraft|Windräder machen daraus Strom.
Was zeigt ein Kompass?|die Himmelsrichtung|die Uhrzeit,das Wetter,die Höhe|Die Nadel zeigt nach Norden.`);

export const koerper = facts(
    `Womit hörst du?|mit den Ohren|mit der Nase,mit den Knien,mit den Augen|Zwei Ohren zeigen dir, woher ein Geräusch kommt.
Womit riechst du?|mit der Nase|mit den Ohren,mit den Händen,mit den Haaren|Die Nase wärmt auch die Luft.
Wie viele Finger hat eine Hand?|5|4,6,10|Der Daumen zählt mit.
Wann putzt du die Zähne?|morgens und abends|nur sonntags,nie,nur im Sommer|So bleiben die Zähne gesund.
Was ist gesund für die Pause?|Apfel|Bonbons,Lutscher,Limonade|Obst gibt dir Kraft und Vitamine.
Was machst du vor dem Essen?|Hände waschen|Schuhe putzen,Haare kämmen,schlafen|So wäschst du Keime ab.
Was hilft, wenn du müde bist?|schlafen|laut schreien,viel naschen,fernsehen|Im Schlaf lernt dein Gehirn weiter.
Was ziehst du an, wenn es kalt ist?|eine Jacke|eine Badehose,Sandalen,eine Sonnenbrille|Warme Kleidung hält deine Wärme fest.
Womit schmeckst du?|mit der Zunge|mit den Zehen,mit den Ohren,mit dem Bauch|Süß, sauer, salzig und bitter schmeckst du dort.
Was schützt den Kopf beim Radfahren?|ein Helm|eine Mütze,ein Schal,ein Hut|Der Helm muss gut passen.`,
    `Welches Organ pumpt das Blut?|das Herz|der Magen,die Lunge,die Leber|Es schlägt etwa hunderttausend Mal am Tag.
Womit atmest du?|mit der Lunge|mit dem Magen,mit dem Herzen,mit der Leber|Du hast zwei Lungenflügel.
Womit denkst du?|mit dem Gehirn|mit dem Herzen,mit dem Bauch,mit der Lunge|Es arbeitet auch, wenn du schläfst.
Wohin kommt das Essen nach dem Schlucken?|in den Magen|in die Lunge,ins Herz,ins Gehirn|Dort wird es zu Brei verarbeitet.
Wie viele Milchzähne hat ein Kind?|20|10,28,40|Später wachsen die bleibenden Zähne.
Was hält deinen Körper aufrecht?|die Knochen|die Haare,die Haut,das Blut|Alle Knochen zusammen heißen Skelett.
Welches Vitamin steckt viel in Orangen?|Vitamin C|Vitamin X,Vitamin Y,Vitamin Z|Es hilft deinem Körper, gesund zu bleiben.
Welche Nummer rufst du bei Feuer?|112|110,115,911|Diese Notrufnummer gilt in ganz Europa.
Wie viele Sinne nennt man meistens?|5|2,3,10|Sehen, hören, riechen, schmecken und fühlen.
Was ist das größte Organ?|die Haut|das Herz,die Nase,das Auge|Sie schützt dich vor Schmutz und Keimen.`,
    `Wie viele Knochen hat ein Erwachsener ungefähr?|206|20,60,1000|Babys haben sogar mehr, einige wachsen zusammen.
Was bewegt deine Knochen?|die Muskeln|die Nägel,die Haare,das Blut|Muskeln ziehen sich zusammen.
Was transportiert den Sauerstoff im Körper?|das Blut|die Haut,der Schweiß,die Tränen|Rote Blutkörperchen tragen ihn.
Warum schwitzt du?|um dich abzukühlen|um zu wachsen,um zu schlafen,um zu sehen|Der Schweiß verdunstet und kühlt die Haut.
Wie viele bleibende Zähne hat ein Erwachsener mit Weisheitszähnen?|32|20,24,40|Vorne sind Schneidezähne, hinten Backenzähne.
Was regelt im Auge, wie viel Licht hineinkommt?|die Pupille|die Wimper,die Träne,die Braue|Im Dunkeln wird sie größer.
Wo ist der kleinste Knochen im Körper?|im Ohr|im Zeh,in der Nase,im Finger|Er heißt Steigbügel.
Wobei hilft eine Impfung?|Krankheiten vorzubeugen|schneller zu rennen,besser zu hören,größer zu werden|Dein Körper lernt, sich zu wehren.
Was macht das Zwerchfell?|es hilft beim Atmen|es hilft beim Sehen,es macht Haare,es verdaut Essen|Beim Schluckauf zuckt es.
Warum gähnt man manchmal?|weil man müde ist|weil man wächst,weil man satt ist,weil man rennt|Gähnen ist sogar ansteckend.`);

export const verkehr = facts(
    `Was machst du bei Rot?|stehen bleiben|losgehen,rennen,hüpfen|Bei Rot wartest du immer.
Was machst du bei Grün?|schauen und dann gehen|die Augen schließen,sitzen bleiben,sofort losrennen|Schau auch bei Grün nach links und rechts.
Wo gehst du zu Fuß?|auf dem Gehweg|auf der Straße,auf den Schienen,auf der Autobahn|Dort bist du vor Autos sicher.
Wohin schaust du zuerst an der Straße?|nach links|nach oben,nach unten,nach hinten|Links, rechts und noch einmal links.
Wo gehst du am besten über die Straße?|am Zebrastreifen|zwischen parkenden Autos,in der Kurve,auf der Brücke|Warte, bis die Autos wirklich halten.
Was machst du im Auto immer?|anschnallen|aufstehen,die Tür öffnen,turnen|Der Gurt schützt dich.
Welche Kleidung sieht man im Dunkeln gut?|helle Kleidung|schwarze Kleidung,dunkelblaue Kleidung,dunkelbraune Kleidung|Reflektoren leuchten zusätzlich.
Wo spielst du sicher?|auf dem Spielplatz|auf der Straße,am Gleis,auf dem Parkplatz|Autofahrer sehen Kinder oft spät.
Wer hilft dir sicher über die Straße?|Schülerlotsen|Tauben,Schaufensterpuppen,parkende Autos|Sie tragen leuchtende Westen.
Was tust du, wenn dein Ball auf die Straße rollt?|anhalten und schauen|hinterherrennen,die Augen zumachen,auf die Straße sitzen|Ein Ball ist nie so wichtig wie du.
Wie steigst du aus dem Auto?|zur Gehwegseite|zur Straßenseite,durch den Kofferraum,durchs Fenster|Auf der Straßenseite kommen andere Autos.
Welche Farbe hat ein Feuerwehrauto meistens?|rot|lila,braun,rosa|So sehen es alle schnell.`,
    `Welche Form hat das Stoppschild?|Achteck|Kreis,Dreieck,Rechteck|So erkennt man es sogar von hinten.
Was braucht ein sicheres Fahrrad?|Licht und Bremsen|einen Fernseher,ein Dach,ein Radio|Auch eine Klingel gehört dazu.
Was tust du, bevor du mit dem Rad abbiegst?|umschauen und Handzeichen geben|die Augen schließen,klingeln und losfahren,absteigen und rennen|So wissen andere, wohin du fährst.
Was bedeutet Gelb nach Grün?|gleich wird es Rot|gleich wird es Blau,schnell losfahren,Pause für immer|Bei Gelb hält man an, wenn es geht.
Wer hat Vorfahrt mit Blaulicht und Sirene?|der Krankenwagen|der Traktor,das Müllauto,der Radfahrer|Alle machen sofort Platz.
Wie wartest du an der Haltestelle?|mit Abstand zur Straße|auf der Straße,schubsend,auf dem Gleis|Der Bus schwenkt beim Halten aus.
Wo dürfen Kinder bis acht Jahre mit dem Rad fahren?|auf dem Gehweg|auf der Autobahn,auf der Landstraße,auf den Schienen|In Deutschland müssen sie das sogar, wenn kein geschützter Radweg da ist.
Was bedeutet ein rotes Dreieck mit Kindern darauf?|Achtung, Kinder|Spielverbot,Schulfest,Kinderkino|Autofahrer sollen hier besonders aufpassen.
Was bedeutet das blaue Schild mit weißem Fahrrad?|Radweg|Fahrradladen,Fahrrad verboten,Parkplatz|Hier fahren Fahrräder.
Welche Farbe hat das Licht hinten am Fahrrad?|rot|weiß,grün,blau|Vorne ist es weiß, hinten rot.
Wohin gehören Kinder unter zwölf im Auto?|auf einen Kindersitz|auf Mamas Schoß,in den Kofferraum,auf das Lenkrad|Ab 150 Zentimetern Größe geht es auch ohne.`,
    `Was gilt an Kreuzungen ohne Schilder?|rechts vor links|links vor rechts,groß vor klein,schnell vor langsam|Wer von rechts kommt, fährt zuerst.
Was ist der tote Winkel?|ein Bereich, den der Fahrer nicht sieht|eine leere Straße,ein kaputtes Schild,ein Parkplatz|Bleib nie direkt neben einem Lkw stehen.
Warum ist der Bremsweg bei Regen länger?|die Straße ist rutschig|das Auto ist leichter,die Bremse schläft,der Motor ist kalt|Nasse Reifen haften schlechter.
Auf welcher Straßenseite fahren wir in Deutschland?|rechts|links,in der Mitte,egal|In England fährt man links.
Was bedeutet ein rundes Schild mit rotem Rand?|ein Verbot|eine Empfehlung,ein Parkplatz,ein Spielplatz|Blaue runde Schilder sagen, was man tun muss.
Was bedeutet das gelbe Schild auf der Spitze (Raute)?|du hast Vorfahrt|Stopp,Parken verboten,Baustelle|Die anderen müssen warten.
Welches Verkehrsmittel ist am besten für die Umwelt?|Fahrrad|Flugzeug,Auto,Motorrad|Es braucht keinen Treibstoff.
Was musst du an einem Stoppschild tun?|ganz anhalten|nur langsamer fahren,hupen,schneller fahren|Erst wenn alles frei ist, geht es weiter.
Was ist ein Kreisverkehr?|eine runde Kreuzung|ein Karussell,ein Radrennen,ein Parkhaus|Meist haben die Autos im Kreis Vorfahrt.
Welchen Abstand halten Autos beim Überholen von Rädern in der Stadt?|mindestens 1,5 Meter|10 Zentimeter;gar keinen;genau 30 Meter|Außerhalb der Stadt sind es sogar zwei Meter.`);

export const weltall = facts(
    `Was ist die Sonne?|ein Stern|ein Mond,eine Wolke,eine Lampe|Sie ist der Stern, der uns am nächsten ist.
Auf welchem Planeten leben wir?|Erde|Mars,Venus,Jupiter|Von oben sieht sie blau aus.
Was siehst du nachts am Himmel?|Sterne|Regenwürmer,die Sonne,Fische|Tagsüber sind sie auch da, aber zu schwach.
Was trägt ein Astronaut?|einen Raumanzug|einen Bademantel,ein Fell,eine Badehose|Der Anzug gibt ihm Luft und schützt ihn.
Womit fliegt man ins Weltall?|mit einer Rakete|mit dem Fahrrad,mit dem Ballon,mit dem Schiff|Raketen sind schneller als jedes Flugzeug.
Was umkreist die Erde?|der Mond|die Sonne,der Mars,der Jupiter|Eine Runde dauert etwa vier Wochen.
Welche Form hat die Erde?|fast eine Kugel|ein Würfel,eine Scheibe,ein Dreieck|An den Polen ist sie ein wenig flacher.
Wann siehst du die Sonne?|am Tag|um Mitternacht,nur im Winter,nie|Nachts scheint sie auf die andere Seite der Erde.
Wie sieht der Mond manchmal aus?|wie eine Sichel|wie ein Viereck,wie ein Stern,wie ein Baum|Wir sehen immer nur den beleuchteten Teil.
Schau nie direkt in …|die Sonne|den Mond,die Sterne,die Wolken|Das Licht kann deine Augen verletzen.
Womit sieht man Sterne größer?|mit dem Fernrohr|mit der Lupe,mit dem Spiegel,mit der Taschenlampe|In einer Sternwarte steht ein besonders großes.`,
    `Wie viele Planeten hat unser Sonnensystem?|8|5,10,12|Der kleinste ist Merkur, der größte Jupiter.
Welcher Planet hat auffällige Ringe?|Saturn|Mars,Erde,Venus|Die Ringe bestehen aus Eis und Gestein.
Welcher Planet heißt der Rote Planet?|Mars|Saturn,Neptun,Erde|Rostiger Staub färbt ihn rot.
Wie lange braucht die Erde einmal um die Sonne?|ein Jahr|einen Tag,eine Woche,einen Monat|Dadurch entstehen auch die Jahreszeiten.
Warum wird es Nacht?|die Erde dreht sich|die Sonne geht aus,der Mond deckt sie zu,Wolken kommen|Auf der anderen Seite ist dann Tag.
Warum leuchtet der Mond?|die Sonne strahlt ihn an|er brennt,er hat Lampen,er ist ein Stern|Er hat kein eigenes Licht.
Welches ist der größte Planet?|Jupiter|Erde,Mars,Merkur|Über tausend Erden würden hineinpassen.
Wer betrat zuerst den Mond?|Neil Armstrong|Albert Einstein,Christoph Kolumbus,Pippi Langstrumpf|Das war im Jahr 1969.
Wie nennt man den ganz runden Mond?|Vollmond|Neumond,Halbmond,Blaumond|Bei Neumond sieht man ihn gar nicht.
Welcher Planet ist unser Zuhause?|der dritte von der Sonne aus|der erste,der fünfte,der achte|Vor der Erde kommen Merkur und Venus.
Was gibt es auf dem Mond nicht?|Luft zum Atmen|Steine,Krater,Staub|Darum brauchen Astronauten einen Anzug.`,
    `Welcher Planet ist der Sonne am nächsten?|Merkur|Venus,Erde,Neptun|Ein Jahr dauert dort nur 88 Tage.
Wie heißt unsere Galaxie?|Milchstraße|Andromeda,Großer Wagen,Polarstern|Sie hat über hundert Milliarden Sterne.
Wie lange braucht das Sonnenlicht bis zur Erde?|etwa 8 Minuten|1 Sekunde,1 Tag,1 Jahr|Das Licht reist 300 000 Kilometer in der Sekunde.
Was passiert bei einer Sonnenfinsternis?|der Mond verdeckt die Sonne|die Sonne erlischt,die Erde bleibt stehen,der Mars leuchtet|Man braucht dafür eine besondere Schutzbrille.
Warum schweben Astronauten in der Raumstation?|sie fallen ständig um die Erde herum|sie haben Flügel,es weht Wind,sie sind aus Luft|Deshalb fühlen sie sich schwerelos.
Wie heißt der Stern, der im Norden steht?|Polarstern|Morgenstern,Sirius,Wega|Seefahrer fanden mit ihm den Weg.
Was ist eine Sternschnuppe?|ein verglühendes Staubkorn|ein fallender Stern,ein Flugzeug,ein Stück Sonne|Es verglüht hoch oben in der Luft.
Welcher Planet ist der heißeste?|Venus|Merkur,Mars,Neptun|Ihre dichte Lufthülle hält die Wärme fest.
Was hält die Planeten auf ihrer Bahn?|die Anziehungskraft der Sonne|unsichtbare Seile,der Wind,der Mond|Sie heißt auch Schwerkraft.
Woraus besteht ein Komet vor allem?|Eis und Staub|Feuer,Holz,Gold|In Sonnennähe bekommt er einen Schweif.`);

export const deutschland = facts(
    `Wie heißt die Hauptstadt von Deutschland?|Berlin|Hamburg,München,Köln|Berlin ist auch die größte Stadt des Landes.
Welche Farben hat die deutsche Flagge?|Schwarz, Rot, Gold|Blau und Weiß;Grün und Gelb;Rot und Weiß|Schwarz ist oben, Gold ist unten.
Welche Sprache spricht man in Deutschland?|Deutsch|Spanisch,Chinesisch,Finnisch|Auch in Österreich und in Teilen der Schweiz spricht man Deutsch.
Was feiern viele am 24. Dezember?|Heiligabend|Ostern,Karneval,Halloween|Viele Familien feiern Weihnachten zusammen.
Was sucht man an Ostern?|bunte Eier|Kürbisse,Sterne,Muscheln|In Deutschland versteckt sie der Osterhase.
Womit bezahlt man in Deutschland?|mit Euro|mit Dollar,mit Pfund,mit Muscheln|Ein Euro sind 100 Cent.
Was tragen Kinder am Martinstag?|Laternen|Badehosen,Skier,Fahnen|Sankt Martin teilte seinen Mantel.
Wer füllt am 6. Dezember die Stiefel?|der Nikolaus|der Osterhase,die Zahnfee,Sankt Martin|Die Stiefel stellt man am Abend vorher vor die Tür.
Was bekommt ein Schulkind am ersten Schultag?|eine Schultüte|einen Führerschein,ein Pferd,eine Laterne|Darin sind Süßes und kleine Geschenke.
Was ist eine Brezel?|ein Gebäck|ein Hut,ein Tier,ein Auto|Oft streut man grobes Salz darauf.`,
    `Wie viele Bundesländer hat Deutschland?|16|10,12,20|Das kleinste Bundesland ist Bremen.
Welche Stadt hat einen großen Hafen an der Elbe?|Hamburg|München,Stuttgart,Frankfurt|Dort kommen riesige Containerschiffe an.
Welcher ist der höchste Berg Deutschlands?|Zugspitze|Brocken,Feldberg,Watzmann|Sie ist 2962 Meter hoch.
Welcher Fluss fließt durch Köln?|Rhein|Donau,Elbe,Spree|Der Rhein mündet in den Niederlanden ins Meer.
Welches Meer liegt an Deutschland?|Nordsee|Mittelmeer,Pazifik,Schwarzes Meer|Auch die Ostsee liegt an Deutschland.
In welcher Stadt steht das Brandenburger Tor?|Berlin|Leipzig,Bremen,Dresden|Oben fährt ein Wagen mit vier Pferden.
Welches Land liegt neben Deutschland?|Österreich|Spanien,Griechenland,Norwegen|Deutschland hat neun Nachbarländer.
Welche Tiere sind die Bremer Stadtmusikanten?|Esel, Hund, Katze und Hahn|Kuh und Schwein;Fuchs und Hase;Löwe und Bär|Das Märchen erzählten die Brüder Grimm.
Womit fahren Schiffe über Berge und Täler im Kanal?|mit einer Schleuse|mit einer Rutsche,mit einem Kran,mit einer Rolltreppe|Das Wasser hebt oder senkt das Schiff.
In welcher Stadt steht ein sehr berühmter gotischer Dom am Rhein?|Köln|Berlin,Hamburg,Rostock|Er hat zwei hohe Türme.
Welche Stadt ist auch ein Bundesland?|Hamburg|München,Köln,Leipzig|Auch Berlin und Bremen sind Stadtstaaten.`,
    `Auf welchem Kontinent liegt Deutschland?|Europa|Asien,Afrika,Amerika|Europa hat über 40 Länder.
Wie viele Nachbarländer hat Deutschland?|9|5,7,12|Polen und Frankreich gehören dazu.
Wie heißt die Hauptstadt von Bayern?|München|Nürnberg,Augsburg,Berlin|Bayern ist das größte Bundesland.
Welcher lange Fluss beginnt im Schwarzwald?|Donau|Elbe,Spree,Weser|Sie fließt durch zehn Länder bis ins Schwarze Meer.
Was wird am 3. Oktober gefeiert?|Tag der Deutschen Einheit|Muttertag,Neujahr,Nikolaus|Seit 1990 ist Deutschland wieder ein Land.
Wer erfand in Mainz den Buchdruck mit beweglichen Buchstaben?|Johannes Gutenberg|Goethe,Beethoven,Einstein|So konnten viel mehr Menschen Bücher lesen.
Welcher ist der größte See ganz oder teilweise in Deutschland?|Bodensee|Chiemsee,Müritz,Wannsee|Er liegt auch in der Schweiz und in Österreich.
Wo arbeitet der Bundestag?|in Berlin|in Bonn,in München,in Hamburg|Er tagt im Reichstagsgebäude mit der Glaskuppel.
Welches ist das Bundesland mit den meisten Einwohnern?|Nordrhein-Westfalen|Bremen,Saarland,Thüringen|Dort leben etwa 18 Millionen Menschen.
Wer schrieb die Neunte Sinfonie?|Ludwig van Beethoven|Johannes Gutenberg,Albert Einstein,Jacob Grimm|Er wurde in Bonn geboren und war später fast taub.`);

/* ---------- Englisch ---------- */
const EN = [
    `dog|Hund|🐶
cat|Katze|🐱
bird|Vogel|🐦
fish|Fisch|🐟
apple|Apfel|🍎
ball|Ball|⚽
sun|Sonne|☀️
house|Haus|🏠
car|Auto|🚗
tree|Baum|🌳
book|Buch|📖
star|Stern|⭐
milk|Milch|🥛
egg|Ei|🥚
red|rot|🔴
blue|blau|🔵
green|grün|🟢
yellow|gelb|🟡
one|eins|1️⃣
two|zwei|2️⃣
three|drei|3️⃣`,
    `horse|Pferd|🐴
rabbit|Hase|🐰
flower|Blume|🌸
bread|Brot|🍞
water|Wasser|💧
shoe|Schuh|👟
hand|Hand|✋
nose|Nase|👃
eye|Auge|👁️
bed|Bett|🛏️
door|Tür|🚪
chair|Stuhl|🪑
moon|Mond|🌙
rain|Regen|🌧️
snow|Schnee|❄️
school|Schule|🏫
pencil|Bleistift|✏️
cheese|Käse|🧀
seven|sieben|7️⃣
nine|neun|9️⃣
mother|Mutter|👩
bike|Fahrrad|🚲`,
    `butterfly|Schmetterling|🦋
squirrel|Eichhörnchen|🐿️
strawberry|Erdbeere|🍓
umbrella|Regenschirm|☂️
rainbow|Regenbogen|🌈
kitchen|Küche|🍳
window|Fenster|🪟
birthday|Geburtstag|🎂
teacher|Lehrerin|👩‍🏫
train|Zug|🚂
plane|Flugzeug|✈️
mountain|Berg|⛰️
key|Schlüssel|🔑
clock|Uhr|⏰
turtle|Schildkröte|🐢
scissors|Schere|✂️
potato|Kartoffel|🥔
glasses|Brille|👓
twelve|zwölf|🕛
snowman|Schneemann|⛄`].map(t => lines(t).map(l => l.split('|')));
export const englisch: Generator = level => {
    const list = EN[level - 1];
    const [en, de, emoji] = pick(list);
    if (Math.random() < 0.5) return { key: `>${en}`, q: 'Was heißt das auf Deutsch?', big: en, answer: de, options: withWrong(de, list.map(x => x[1])), explain: `${en} = ${de} ${emoji}`, say: en, lang: 'en-GB' };
    return { key: `<${en}`, q: 'Wie heißt das auf Englisch?', big: de, emoji, answer: en, options: withWrong(en, list.map(x => x[0])), explain: `${de} = ${en}` };
};
const EN_TALK = facts(
    `Was sagst du auf Englisch am Morgen?|Good morning!|Good night!,Goodbye!,Thank you!|Good morning heißt Guten Morgen.
Was heißt „Danke“?|Thank you|Please,Sorry,Hello|Antworte darauf mit: You’re welcome.
Was heißt „Tschüss“?|Bye-bye|Hello,Please,Yes|Auch Goodbye ist richtig.
Was heißt „ja“?|yes|no,me,he|Das Gegenteil ist no.
Was heißt „bitte“, wenn du etwas möchtest?|please|sorry,bye,yes|Zum Beispiel: A juice, please.
Was heißt „nein“?|no|yes,go,on|Das Gegenteil ist yes.
Was sagst du vor dem Schlafen?|Good night!|Good morning!,Hello!,Happy birthday!|Good night heißt Gute Nacht.
Was heißt „Hallo“?|Hello|Bye,Thanks,Please|Man kann auch Hi sagen.
Was heißt „Entschuldigung“, wenn dir etwas leidtut?|Sorry|Hello;Please;Yes|Sorry heißt: Es tut mir leid.
Was heißt „Alles Gute zum Geburtstag“?|Happy birthday|Good night,Goodbye,Thank you|Dazu gibt es auch ein Lied.`,
    `What’s your name? Was antwortest du?|My name is Mia.|I’m fine.,I’m eight.,Goodbye.|What’s your name heißt: Wie heißt du?
How are you? Was antwortest du?|I’m fine.|I’m eight.,It’s blue.,My name is Ben.|How are you heißt: Wie geht es dir?
How old are you? Was antwortest du?|I’m eight.|I’m fine.,It’s a dog.,Good night.|How old are you heißt: Wie alt bist du?
What colour is the sun?|yellow|green,black,purple|Die Sonne malt man gelb.
What does the cat say?|meow|woof,moo,quack|Die Kuh sagt auf Englisch moo.
Do you like ice cream? Was passt?|Yes, I do.|Yes, I am.;I'm eight.;It's a cat.|Auf Do you antwortet man mit do.
What's this? 🍎|It's an apple.|It's a dog.;It's a ball.;I'm an apple.|Vor a, e, i, o, u sagt man an statt a.
Where is the cat? 🐱📦|in the box|in the car,in the tree,on the moon|In heißt in, on heißt auf.
What day comes after Monday?|Tuesday|Sunday,Friday,Saturday|Monday, Tuesday, Wednesday …
How many legs does a dog have?|four|two,six,eight|Four heißt vier.`,
    `Was heißt „I can swim“?|Ich kann schwimmen.|Ich mag Fische.,Ich gehe heim.,Ich bin müde.|Can heißt können.
Was heißt „There are two birds“?|Da sind zwei Vögel.|Ich habe zwei Hunde.,Zwei Vögel schlafen.,Das ist ein Vogel.|There are heißt: Da sind.
Was heißt „I don’t like milk“?|Ich mag keine Milch.|Ich mag Milch.,Ich trinke Milch.,Ich habe Milch.|Don’t macht den Satz verneint.
Welches Wort fehlt? She ___ a dog.|has|have,am,are|I have, you have, she has.
Welches Wort fehlt? They ___ happy.|are|is,am,be|I am, she is, they are.
Was ist die Mehrzahl von „mouse“?|mice|mouses,mouse,mices|Mice ist eine besondere Form.
Welches Wort fehlt? I ___ like spiders.|don’t|isn’t,aren’t,am|Don’t verneint den Satz.
Was heißt „yesterday“?|gestern|heute,morgen,immer|Today heißt heute, tomorrow heißt morgen.
Was heißt „The book is under the table“?|Das Buch ist unter dem Tisch.|Das Buch ist auf dem Tisch.;Der Tisch ist im Buch.;Das Buch ist neben dem Tisch.|Under heißt unter.
Welches Wort ist ein Gegenteil von „big“?|small|tall,fast,long|Big heißt groß, small heißt klein.`);
export const englischReden: Generator = level => ({ ...EN_TALK(level), say: undefined });

/* ---------- Logik ---------- */
const PAIRS = [
    `Vogel : Nest|Hund : ?|Hundehütte|Wasser,Baum,Blume
Tag : hell|Nacht : ?|dunkel|warm,laut,rund
Fuß : Schuh|Hand : ?|Handschuh|Hose,Mütze,Schal
Auge : sehen|Ohr : ?|hören|riechen,laufen,essen
Biene : Honig|Kuh : ?|Milch|Ei,Wolle,Brot
Sommer : heiß|Winter : ?|kalt|grün,süß,laut`,
    `Bäcker : Brot|Schneider : ?|Kleid|Fisch,Haus,Auto
Fisch : Flosse|Vogel : ?|Flügel|Kieme,Rüssel,Huf
Buch : lesen|Lied : ?|singen|kochen,malen,laufen
Auto : Garage|Pferd : ?|Stall|Nest,Teich,Höhle
Finger : Hand|Zeh : ?|Fuß|Kopf,Arm,Ohr
Messer : schneiden|Hammer : ?|klopfen|trinken,messen,kleben`,
    `Stunde : Minuten|Jahr : ?|Monate|Sekunden,Uhren,Kerzen
Arzt : Krankenhaus|Lehrer : ?|Schule|Bäckerei,Zoo,Küche
Wasser : trinken|Luft : ?|atmen|kauen,schneiden,sehen
Kapitän : Schiff|Pilot : ?|Flugzeug|Zug,Pferd,Bus
Raupe : Schmetterling|Kaulquappe : ?|Frosch|Fisch,Vogel,Käfer
Seite : Buch|Blatt : ?|Baum|Stein,Fenster,Tisch`].map(t => lines(t).map(l => l.split('|')));
const HEIGHT = ['Mia', 'Ben', 'Lina', 'Emil', 'Zoe', 'Paul', 'Ella', 'Noah'];
export const logik: Generator = level => {
    if (Math.random() < 0.45) {
        const [a, b, c] = sample(HEIGHT, 3);
        const [word, best, worst] = pick([['größer', 'Wer ist am größten?', 'Wer ist am kleinsten?'], ['älter', 'Wer ist am ältesten?', 'Wer ist am jüngsten?'], ['schneller', 'Wer ist am schnellsten?', 'Wer ist am langsamsten?']]);
        const top = Math.random() < 0.5;
        const text = level === 1 ? `${a} ist ${word} als ${b}.` : shuffle([`${a} ist ${word} als ${b}.`, `${b} ist ${word} als ${c}.`]).join(' ');
        if (level === 1) return { key: text + top, q: `Wer ist ${top ? word : { größer: 'kleiner', älter: 'jünger', schneller: 'langsamer' }[word]}?`, text, answer: top ? a : b, options: shuffle([a, b]) };
        if (level === 3 && Math.random() < 0.5) return { key: `${text}m`, q: 'Wer steht in der Mitte?', text, answer: b, options: shuffle([a, b, c]), hint: 'Male dir die drei Kinder der Reihe nach auf.' };
        return { key: text + top, q: top ? best : worst, text, answer: top ? a : c, options: shuffle([a, b, c]), hint: 'Male dir die drei Kinder der Reihe nach auf.' };
    }
    const [first, second, answer, wrong] = pick(PAIRS[level - 1]);
    return { key: second, q: 'Was passt genauso zusammen?', text: `${first}\n${second}`, answer, options: withWrong(answer, wrong.split(',')), hint: 'Überlege zuerst, wie die beiden oberen Wörter zusammengehören.' };
};
