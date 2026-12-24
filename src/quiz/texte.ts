import { lines, pick, shuffle, type Generator, type Question } from './core';

export interface ReadingText { id: string; level: number; emoji: string; title: string; paragraphs: string[]; questions: Question[] }

/* # level|emoji|title, then the paragraphs, then "? question|right answer|wrong;wrong" */
const RAW = `
# 1|🐭|Mika findet Käse
Mika ist eine kleine Maus. Sie hat Hunger. Da riecht sie Käse! Der Käse liegt auf dem Tisch. Mika klettert hinauf. Mmh, lecker!
? Wer ist Mika?|eine Maus|eine Katze;ein Hund
? Was riecht Mika?|Käse|Brot;Kuchen
? Wo liegt der Käse?|auf dem Tisch|unter dem Bett;im Garten
# 1|⚽|Der rote Ball
Ben hat einen roten Ball. Er spielt mit Lina im Park. Der Ball rollt in den Teich. Ein Hund springt ins Wasser. Er bringt den Ball zurück.
? Welche Farbe hat der Ball?|rot|blau;gelb
? Wohin rollt der Ball?|in den Teich|auf die Straße;in ein Loch
? Wer holt den Ball?|ein Hund|Lina;Ben
# 1|🌧️|Es regnet
Es regnet. Tom zieht seine Stiefel an. Er springt in eine Pfütze. Platsch! Seine Hose ist nass. Tom lacht laut.
? Was zieht Tom an?|Stiefel|Sandalen;Handschuhe
? Was macht Tom?|Er springt in eine Pfütze.|Er schläft.;Er liest ein Buch.
? Was ist nass?|seine Hose|sein Bett;sein Buch
# 1|🎂|Mama hat Geburtstag
Heute hat Mama Geburtstag. Papa und Ella backen einen Kuchen. Ella malt ein Bild. Auf dem Bild ist ein Herz. Mama freut sich sehr.
? Wer hat Geburtstag?|Mama|Papa;Ella
? Was backen Papa und Ella?|einen Kuchen|ein Brot;eine Pizza
? Was ist auf dem Bild?|ein Herz|ein Haus;eine Sonne
# 1|🐱|Wo ist Mimi?
Die Katze Mimi ist weg. Leo sucht im Schrank. Er sucht unter dem Bett. Da hört er ein Miau. Mimi sitzt im Korb mit der Wäsche.
? Wie heißt die Katze?|Mimi|Leo;Lola
? Wo sucht Leo zuerst?|im Schrank|im Garten;im Keller
? Wo ist die Katze?|im Wäschekorb|unter dem Bett;auf dem Baum
# 1|⛄|Ein Mann aus Schnee
Es hat geschneit. Zoe und Paul bauen einen Schneemann. Er hat eine Nase aus einer Karotte. Paul gibt ihm seinen Schal. Am Abend winken sie ihm zu.
? Was bauen die Kinder?|einen Schneemann|ein Haus;einen Turm
? Woraus ist die Nase?|aus einer Karotte|aus einem Stein;aus einem Apfel
? Was gibt Paul dem Schneemann?|seinen Schal|seine Schuhe;sein Brot
# 1|🐸|Fritz kann hüpfen
Fritz ist ein Frosch. Er sitzt auf einem Blatt. Eine Fliege summt vorbei. Fritz hüpft hoch. Er fällt ins Wasser. Die Fliege lacht.
? Wo sitzt Fritz?|auf einem Blatt|auf einem Stein;im Haus
? Wer summt vorbei?|eine Fliege|eine Biene;ein Vogel
? Wohin fällt Fritz?|ins Wasser|ins Gras;in den Sand
# 1|🍓|Im Garten
Oma hat einen Garten. Dort wachsen rote Erdbeeren. Mila darf pflücken. Eine kommt in den Korb und eine in den Mund. Bald ist Mila satt.
? Wem gehört der Garten?|Oma|Mila;Papa
? Was wächst im Garten?|Erdbeeren|Kirschen;Tomaten
? Warum ist Mila satt?|Sie hat Erdbeeren gegessen.|Sie hat Suppe gekocht.;Sie hat geschlafen.
# 1|🚌|Der Bus ist weg
Emil steht spät auf. Er rennt zum Bus. Der Bus fährt gerade los. Oh nein! Da kommt Papa mit dem Rad. Emil fährt mit Papa zur Schule.
? Warum ist der Bus weg?|Emil ist spät dran.|Der Bus ist kaputt.;Es ist Sonntag.
? Wer kommt mit dem Rad?|Papa|Oma;Tom
? Wohin fährt Emil?|zur Schule|zum Zoo;nach Hause
# 1|🌙|Gute Nacht
Es ist dunkel. Der Mond scheint ins Zimmer. Aylin hat ihren Teddy im Arm. Papa liest eine Geschichte vor. Nach drei Seiten schläft Aylin ein.
? Was scheint ins Zimmer?|der Mond|die Sonne;eine Lampe
? Wer liest vor?|Papa|Aylin;der Teddy
? Nach wie vielen Seiten schläft Aylin?|nach drei|nach zehn;nach einer
# 2|🐿️|Die vergessene Nuss
Im Herbst sammelt das Eichhörnchen Nüsse. Es vergräbt sie im ganzen Wald, denn im Winter findet es kaum Futter.
Als der Schnee kommt, gräbt es seine Vorräte wieder aus. Nur eine Nuss findet es nicht mehr. Es sucht und sucht, dann gibt es auf.
Im Frühling wächst genau dort eine kleine Pflanze. Viele Jahre später ist sie ein großer Nussbaum. Das Eichhörnchen hat, ohne es zu wissen, einen Baum gepflanzt.
? Warum vergräbt das Eichhörnchen Nüsse?|als Vorrat für den Winter|weil sie bitter sind;um andere zu ärgern
? Was passiert mit der vergessenen Nuss?|Ein Baum wächst daraus.|Ein Vogel frisst sie.;Sie wird zu Stein.
? In welcher Jahreszeit wächst die Pflanze?|im Frühling|im Herbst;im Winter
# 2|🐝|Das Leben der Biene
Eine Honigbiene lebt mit vielen tausend anderen Bienen in einem Stock. Es gibt nur eine Königin. Sie legt alle Eier.
Die Arbeiterinnen haben viele Aufgaben. Sie putzen, bauen Waben und füttern die Jungen. Später fliegen sie aus und sammeln Nektar.
Findet eine Biene viele Blüten, tanzt sie im Stock. So zeigt sie den anderen den Weg.
? Wer legt die Eier?|die Königin|die Arbeiterinnen;alle Bienen
? Was sammeln die Bienen?|Nektar|Nüsse;Steine
? Warum tanzt die Biene?|Sie zeigt den Weg zu Blüten.|Ihr ist kalt.;Sie hat Geburtstag.
# 2|🔦|Die Nacht im Zelt
Noah und Ella dürfen im Garten zelten. Sie nehmen Decken, Kekse und eine Taschenlampe mit.
Mitten in der Nacht raschelt etwas vor dem Zelt. Ella hält die Luft an. „Ist das ein Bär?“, flüstert sie.
Noah leuchtet mit der Lampe hinaus. Vor dem Zelt sitzt ein kleiner Igel und frisst die Kekskrümel. Die beiden müssen so lachen, dass der Igel sich zusammenrollt.
? Wo zelten die Kinder?|im Garten|im Wald;am Meer
? Was denkt Ella zuerst?|Da ist ein Bär.|Da ist ein Igel.;Da ist Papa.
? Was frisst der Igel?|Kekskrümel|Äpfel;einen Käfer
? Warum rollt sich der Igel zusammen?|Das Lachen erschreckt ihn.|Er ist satt.;Er friert.
# 2|🥖|Brunos erstes Brot
Bär Bruno möchte Bäcker werden. Er mischt Mehl, Wasser und Salz. Dann schiebt er den Teig in den Ofen.
Nach einer Stunde ist das Brot fertig. Aber es ist flach und hart wie ein Stein! „Du hast die Hefe vergessen“, sagt Maus Mika. „Hefe macht den Teig locker.“
Bruno versucht es noch einmal. Diesmal wird das Brot hoch und weich. Das harte Brot schenkt er den Enten nicht. Er benutzt es als Türstopper.
? Was hat Bruno vergessen?|die Hefe|das Mehl;das Salz
? Wie war das erste Brot?|flach und hart|hoch und weich;süß und bunt
? Wozu dient das harte Brot?|als Türstopper|als Kopfkissen;als Entenfutter
# 2|🦔|Igel im Winter
Wenn es im Herbst kalt wird, frisst der Igel besonders viel. Er braucht eine dicke Schicht Fett.
Dann sucht er sich einen Haufen aus Laub und Zweigen. Dort rollt er sich ein und schläft bis zum Frühling. Sein Herz schlägt im Schlaf nur ganz langsam. So spart er Kraft.
Willst du Igeln helfen? Dann lass im Garten einen Laubhaufen liegen. Milch darf man Igeln nicht geben, davon werden sie krank.
? Wo schläft der Igel im Winter?|in einem Laubhaufen|in einem Baum;im Wasser
? Wie schlägt sein Herz im Winterschlaf?|langsam|schnell;gar nicht
? Was macht Igel krank?|Milch|Wasser;Laub
# 2|🎒|Die falsche Tasche
In der Pause öffnet Lina ihre Schultasche. Darin liegen ein Fußball, eine Banane und ein Heft mit dem Namen Tom.
Lina erschrickt. Das ist gar nicht ihre Tasche! Beide Taschen sind blau und haben einen gelben Stern.
Auf dem Schulhof trifft sie Tom. Er hält Linas Flöte in der Hand und schaut ganz verwirrt. Sie tauschen die Taschen. Am nächsten Tag klebt Lina einen Fuchs auf ihre Tasche.
? Woran merkt Lina, dass es Toms Tasche ist?|am Namen auf dem Heft|an der Farbe;am Geruch
? Was lag in Linas Tasche?|eine Flöte|ein Fußball;eine Banane
? Warum klebt sie einen Fuchs darauf?|damit sie ihre Tasche erkennt|weil Tom es will;weil die Tasche ein Loch hat
# 2|🚒|Bei der Feuerwehr
Die Klasse 2b besucht die Feuerwehr. Frau Berg zeigt den Kindern das große rote Auto. Darin sind Schläuche, Leitern und Äxte.
„Wie schnell müsst ihr sein?“, fragt Emil. „In etwa einer Minute sind wir angezogen“, sagt Frau Berg. Die Hosen stecken schon in den Stiefeln. Das spart Zeit.
Zum Schluss dürfen alle mit dem Schlauch auf einen Eimer zielen. Emil trifft ihn sofort. Leider trifft er auch seine Lehrerin.
? Wer zeigt das Auto?|Frau Berg|Emil;die Lehrerin
? Warum stecken die Hosen in den Stiefeln?|Das spart Zeit.|Das ist wärmer.;Das sieht schön aus.
? Was passiert am Ende?|Die Lehrerin wird nass.|Der Eimer brennt.;Das Auto fährt weg.
# 2|🐧|Pepe friert nicht
Pinguine leben auf der südlichen Hälfte der Erde. Viele wohnen dort, wo es Eis und Schnee gibt.
Ihre Federn liegen dicht wie Dachziegel übereinander. Darunter haben sie eine Schicht aus Fett. So bleibt die Kälte draußen.
Wenn ein Sturm kommt, stellen sich Kaiserpinguine eng zusammen. Sie wechseln sich ab: Mal steht einer außen im Wind, mal innen im Warmen.
? Was hält Pinguine warm?|Federn und Fett|eine Jacke;die Sonne
? Was tun Kaiserpinguine im Sturm?|Sie stehen eng zusammen.|Sie fliegen weg.;Sie graben Löcher.
? Warum wechseln sie die Plätze?|Damit jeder mal warm steht.|Weil sie streiten.;Weil sie Fische suchen.
# 2|🎨|Der blaue Baum
In der Schule malen alle einen Baum. Mila malt ihren Baum blau. „Bäume sind doch grün!“, ruft Paul.
Mila wird rot und möchte das Blatt zerreißen. Da kommt Herr Klein. „Erzähl mal von deinem Baum“, sagt er.
„Es ist Nacht“, sagt Mila leise. „Und der Mond scheint darauf.“ Paul schaut noch einmal hin. „Stimmt“, sagt er. „Malst du mir auch einen Nachtbaum?“
? Warum ist der Baum blau?|Es ist Nacht im Bild.|Mila hat kein Grün.;Der Baum ist krank.
? Was möchte Mila zuerst tun?|das Blatt zerreißen|ein Haus malen;nach Hause gehen
? Was denkt Paul am Ende?|Das Bild gefällt ihm.|Das Bild ist falsch.;Das Bild ist langweilig.
# 2|🌋|Der schlafende Berg
Tief unter der Erde ist es sehr heiß. Dort ist sogar Gestein flüssig. Man nennt es Magma.
Manchmal steigt das Magma auf und bricht aus einem Berg heraus. Dann heißt es Lava. Ein solcher Berg ist ein Vulkan.
Lava kann ganze Wälder verbrennen. Aber nach vielen Jahren wird aus ihr guter Boden. Darum leben Menschen trotz der Gefahr in der Nähe von Vulkanen.
? Wie heißt flüssiges Gestein unter der Erde?|Magma|Lava;Asche
? Was wird aus alter Lava?|guter Boden|Wasser;Schnee
? Warum wohnen Menschen dort?|weil der Boden gut ist|weil es kalt ist;weil es dort kein Wetter gibt
# 3|🔍|Das Geheimnis der Bücherei
Jeden Montag fehlte in der Bücherei von Eule Olga ein Buch, und jeden Freitag stand es wieder im Regal. Niemand hatte es ausgeliehen.
Olga beschloss, dem Rätsel auf den Grund zu gehen. Sie streute Mehl auf den Boden und wartete. Am Montagmorgen entdeckte sie winzige Spuren. Sie führten hinter das Regal zu einem Loch in der Wand.
Dort saß Maus Mika mit vier Geschwistern auf einem aufgeschlagenen Buch. „Ich lese ihnen abends vor“, sagte Mika verlegen. „Ich hatte Angst, dass Mäuse keinen Ausweis bekommen.“
Olga lächelte. Noch am selben Tag bastelte sie fünf Ausweise, jeder so klein wie eine Briefmarke.
? Wozu streut Olga Mehl?|um Spuren zu finden|um zu backen;um den Boden zu putzen
? Warum lieh Mika die Bücher heimlich aus?|Sie dachte, Mäuse bekommen keinen Ausweis.|Sie wollte die Bücher verkaufen.;Sie mochte Olga nicht.
? Wie viele Mäuse wohnen im Loch?|fünf|vier;sechs
? Wie reagiert Olga?|freundlich|wütend;ängstlich
# 3|🚀|Leben in der Raumstation
Etwa 400 Kilometer über der Erde fliegt die Internationale Raumstation. In nur 90 Minuten umrundet sie einmal die Erde. Die Menschen an Bord sehen deshalb ungefähr sechzehn Sonnenaufgänge am Tag.
Alles schwebt: Zahnbürsten, Löffel und auch die Astronauten. Zum Schlafen binden sie ihren Schlafsack an der Wand fest. Krümel sind gefährlich, weil sie in Geräte fliegen können. Darum gibt es Fladenbrot statt Brötchen.
Ohne Schwerkraft werden Muskeln und Knochen schwach. Deshalb müssen alle jeden Tag etwa zwei Stunden Sport machen.
? Wie lange braucht die Station für eine Runde?|90 Minuten|16 Stunden;einen Tag
? Warum gibt es keine Brötchen?|wegen der Krümel|weil sie zu teuer sind;weil sie hart werden
? Warum machen Astronauten so viel Sport?|damit Muskeln und Knochen stark bleiben|weil ihnen langweilig ist;damit sie nicht frieren
? Warum ist der Schlafsack festgebunden?|sonst schwebt er davon|sonst wird er schmutzig;sonst ist er zu warm
# 3|🎻|Das Konzert ohne Geige
Morgen sollte Aylin beim Schulfest Geige spielen. Seit Wochen hatte sie geübt. Doch am Abend riss eine Saite, und alle Geschäfte waren schon geschlossen.
Aylin war den Tränen nahe. Ihr Bruder Can stellte Gläser auf den Küchentisch und füllte sie verschieden hoch mit Wasser. Als er mit einem Löffel daran klopfte, erklang jedes Glas anders. „Probier dein Lied“, sagte er.
Am nächsten Tag standen acht Gläser auf der Bühne. Zuerst tuschelten einige Zuschauer. Doch als Aylin zu spielen begann, wurde es ganz still. Am Ende klatschten alle, und drei Kinder fragten, ob sie es auch einmal versuchen dürften.
? Warum kann Aylin nicht Geige spielen?|Eine Saite ist gerissen.|Sie hat nicht geübt.;Sie ist krank.
? Warum klingen die Gläser verschieden?|Sie sind verschieden hoch gefüllt.|Sie sind verschieden bunt.;Can klopft unterschiedlich laut.
? Wie viele Gläser stehen auf der Bühne?|acht|drei;zehn
? Welches Wort passt zu Can?|erfinderisch|gemein;faul
# 3|🐋|Riesen im Meer
Der Blauwal ist das größte Tier, das jemals gelebt hat. Er wird bis zu 30 Meter lang. Das ist so lang wie zwei Busse hintereinander. Allein sein Herz ist so schwer wie ein kleines Klavier.
Trotzdem frisst er fast nur winzige Krebse, den Krill. Davon verschlingt er im Sommer mehrere Tonnen am Tag. Statt Zähnen hat er Barten. Sie funktionieren wie ein Sieb: Das Wasser fließt hinaus, der Krill bleibt hängen.
Früher wurden Blauwale stark gejagt. Heute sind sie geschützt, aber es gibt noch immer nur wenige.
? Was frisst der Blauwal?|kleine Krebse|große Haie;Wasserpflanzen
? Was arbeitet wie ein Sieb?|die Barten|das Herz;die Flossen
? Warum gibt es nur wenige Blauwale?|Sie wurden stark gejagt.|Sie finden kein Wasser.;Sie leben nur im Sommer.
? Wie lang kann ein Blauwal werden?|30 Meter|3 Meter;300 Meter
# 3|🤝|Der längste Umweg
Paul und Noah redeten nicht mehr miteinander. Paul hatte gesagt, Noahs Drachen sehe aus wie ein alter Lappen. Seitdem ging Noah einen Umweg zur Schule, nur um nicht an Pauls Haus vorbeizukommen.
Am Donnerstag regnete es in Strömen. An der Brücke sah Noah jemanden stehen, der den gleichen Umweg genommen hatte: Paul. Er war klitschnass, denn er hatte keinen Schirm.
Lange sagte keiner etwas. Dann hielt Noah seinen Schirm ein Stück weiter nach rechts. „Dein Drachen fliegt höher als meiner“, murmelte Paul. „Ich war neidisch.“ „Morgen bauen wir einen zusammen“, sagte Noah. Von da an war der Weg zur Schule wieder kurz.
? Warum geht Noah einen Umweg?|Er will Paul nicht treffen.|Die Brücke ist gesperrt.;Er sucht seinen Drachen.
? Warum hat Paul den Drachen schlechtgemacht?|Er war neidisch.|Der Drachen war kaputt.;Er mag keine Drachen.
? Was bedeutet es, dass Noah den Schirm nach rechts hält?|Er teilt ihn mit Paul.|Er friert.;Er will gehen.
? Warum ist der Weg am Ende wieder kurz?|Sie machen keinen Umweg mehr.|Sie fahren mit dem Bus.;Die Schule ist umgezogen.
# 3|🏰|Wie Ritter lebten
Wer im Mittelalter Ritter werden wollte, begann früh. Mit etwa sieben Jahren kam ein Junge als Page auf eine fremde Burg. Dort lernte er reiten und gutes Benehmen.
Mit vierzehn wurde er Knappe. Nun half er einem Ritter beim Anziehen der Rüstung und pflegte die Pferde. Erst mit ungefähr 21 Jahren schlug man ihn zum Ritter.
Gemütlich war es auf der Burg nicht. Die meisten Räume waren dunkel und kalt, denn Glasfenster waren sehr teuer. Oft gab es nur ein beheiztes Zimmer, die Kemenate.
? In welcher Reihenfolge wurde man Ritter?|Page, Knappe, Ritter|Knappe, Page, Ritter;Ritter, Page, Knappe
? Warum waren die Räume dunkel?|Glasfenster waren teuer.|Ritter mochten kein Licht.;Es war immer Nacht.
? Was ist eine Kemenate?|ein beheiztes Zimmer|ein Pferd;eine Rüstung
? Wie alt war ein Page am Anfang?|etwa sieben Jahre|etwa vierzehn Jahre;etwa 21 Jahre
# 3|🌱|Die Bohne auf dem Balkon
Emil steckt am 1. April eine Bohne in einen Topf mit Erde. Er gießt sie und stellt den Topf auf den Balkon. In sein Heft schreibt er: „Tag 1: nichts zu sehen.“
Am achten Tag schiebt sich ein weißer Bogen aus der Erde. Zwei Tage später öffnen sich die ersten Blätter. Emil misst jeden Abend. In der dritten Woche wächst die Bohne sogar drei Zentimeter an einem einzigen Tag.
Als sie umzukippen droht, steckt Emil einen Stab daneben. Die Ranke wickelt sich ganz von allein darum. Im Juli zählt er vierzehn Schoten. In sein Heft schreibt er: „Aus einer Bohne sind über fünfzig geworden.“
? Wann sieht Emil zuerst etwas?|am achten Tag|am ersten Tag;in der dritten Woche
? Wozu braucht die Bohne den Stab?|um Halt zu finden|um Wasser zu trinken;um Vögel zu verjagen
? Was tut Emil jeden Abend?|Er misst die Pflanze.|Er erntet Bohnen.;Er pflanzt eine Bohne.
? In welchem Monat zählt er die Schoten?|im Juli|im April;im Mai
# 3|🗺️|Die Karte in der Flasche
Am Strand fand Zoe eine Flasche mit einem Zettel darin. Darauf stand: „Zwanzig Schritte vom krummen Baum nach Norden. Dann zehn Schritte zum Meer.“
Zoe holte ihren Kompass und ihren Opa. Beim ersten Versuch gruben sie ein tiefes Loch und fanden nur eine rostige Dose. „Wessen Schritte sind wohl gemeint?“, überlegte Opa. „Deine sind viel kürzer als meine.“
Also ging diesmal Opa. Seine zehn letzten Schritte endeten vor einer Holzkiste, halb im Sand versunken. Darin lagen Muscheln, ein Foto und ein Brief: „Lege etwas dazu und vergrabe alles wieder.“ Zoe legte ihr Freundschaftsband hinein. Den Kompass brauchte sie noch.
? Warum klappt der erste Versuch nicht?|Zoes Schritte sind zu kurz.|Der Kompass ist kaputt.;Der Baum ist weg.
? Was liegt in der Kiste?|Muscheln, ein Foto und ein Brief|Gold und Silber;eine rostige Dose
? Was legt Zoe hinein?|ihr Freundschaftsband|ihren Kompass;eine Muschel
? Was sollen die Finder tun?|etwas dazulegen und alles vergraben|alles mitnehmen;die Polizei rufen
# 3|🍫|Vom Baum zur Schokolade
Schokolade wächst fast auf Bäumen. Der Kakaobaum braucht viel Wärme und Regen. Darum steht er in Ländern nahe am Äquator, zum Beispiel in der Elfenbeinküste oder in Ecuador.
Seine Früchte wachsen direkt am Stamm. In jeder stecken ungefähr dreißig bis fünfzig Bohnen. Nach der Ernte liegen sie einige Tage unter Blättern. Dabei entsteht der typische Geschmack. Dann werden sie getrocknet und verschifft.
In der Fabrik röstet und mahlt man die Bohnen. Mit Zucker und Milchpulver wird daraus Milchschokolade. Weiße Schokolade enthält nur das Fett der Bohne, die Kakaobutter. Deshalb ist sie nicht braun.
? Wo wachsen Kakaobäume?|in warmen, feuchten Ländern|im hohen Norden;in der Wüste
? Was passiert nach dem Trocknen?|Die Bohnen werden verschifft.|Die Bohnen werden gepflanzt.;Die Bohnen werden gegessen.
? Warum ist weiße Schokolade nicht braun?|Sie enthält nur Kakaobutter.|Sie wird bemalt.;Sie ist alt.
# 3|🕯️|Der Abend ohne Strom
Plötzlich war alles dunkel. Der Fernseher schwieg, und sogar der Kühlschrank hörte auf zu brummen. „Stromausfall“, sagte Mama und suchte Kerzen.
Ella wusste nicht, was sie tun sollte. Das Tablet war leer. Da holte Opa ein altes Kartenspiel aus der Schublade. Sie spielten vier Runden, und Ella gewann drei davon. Danach machte Papa mit den Händen Schattentiere an der Wand. Sein Hase sah aus wie ein Kamel.
Als das Licht wieder anging, blinzelten alle. Ella stand auf, ging zum Schalter und machte es wieder aus. „Nur noch eine Runde“, sagte sie.
? Was fiel aus?|der Strom|das Wasser;der Unterricht
? Wie oft hat Ella verloren?|einmal|dreimal;viermal
? Warum macht Ella das Licht wieder aus?|Der Abend hat ihr gefallen.|Sie will schlafen.;Das Licht ist kaputt.
`;

export const TEXTS: ReadingText[] = RAW.trim().split(/^# /m).filter(Boolean).map(block => {
    const [head, ...rest] = lines(block);
    const [level, emoji, title] = head.split('|');
    return {
        id: title.toLowerCase().replace(/[^a-zäöüß]+/g, '-'), level: Number(level), emoji, title,
        paragraphs: rest.filter(l => !l.startsWith('? ')),
        questions: rest.filter(l => l.startsWith('? ')).map(l => {
            const [q, answer, wrong] = l.slice(2).split('|');
            return { key: q, q, answer, options: shuffle([answer, ...wrong.split(';')]) };
        }),
    };
});

/* ---------- Wer bin ich? ---------- */
const RIDDLES = [
    `Ich bin rund und rolle. Kinder schießen mich ins Tor.|der Ball|der Tisch;die Lampe|⚽
Ich habe ein langes Ohr und hoppele über die Wiese.|der Hase|der Fisch;die Kuh|🐰
Ich scheine am Tag und bin warm und gelb.|die Sonne|der Mond;der Regen|☀️
Du ziehst mich an den Fuß, bevor du rausgehst.|der Schuh|der Hut;der Schal|👟
Ich habe vier Räder und einen Motor.|das Auto|das Bett;der Ball|🚗
Ich bin gelb und krumm. Affen mögen mich.|die Banane|der Apfel;die Birne|🍌
In mir liegst du, wenn du schläfst.|das Bett|der Schrank;die Badewanne|🛏️
Ich mache Muh und gebe Milch.|die Kuh|das Schaf;das Huhn|🐮
Ich falle im Winter leise vom Himmel.|der Schnee|das Blatt;der Stern|❄️
Mit mir putzt du jeden Morgen deine Zähne.|die Zahnbürste|der Kamm;die Gabel|🪥`,
    `Ich habe Zeiger, aber keine Hände. Ich ticke Tag und Nacht.|die Uhr|die Waage;das Radio|⏰
Ich habe viele Blätter, aber ich bin kein Baum.|das Buch|der Tisch;der Stein|📖
Ich habe Zähne, aber ich beiße nicht. Ich ordne dein Haar.|der Kamm|die Schere;der Hund|💇
Je mehr es regnet, desto öfter werde ich aufgespannt.|der Regenschirm|die Sonnenbrille;der Drachen|☂️
Ich klettere auf Bäume und verstecke Nüsse.|das Eichhörnchen|der Igel;der Hase|🐿️
Ich habe einen Hals, aber keinen Kopf. In mir ist oft Saft.|die Flasche|die Giraffe;der Teller|🍾
Ich stehe im Feld und verjage Vögel, bin aber kein Mensch.|die Vogelscheuche|der Bauer;die Katze|🌾
Ich trage dich in den zehnten Stock und bewege keine Beine.|der Aufzug|die Treppe;der Bus|🛗
Ich habe acht Beine und webe ein Netz.|die Spinne|die Biene;die Ameise|🕷️
Ich werde beim Abtrocknen selbst nass.|das Handtuch|die Seife;der Föhn|🧖
Nach dem Gewitter male ich sieben Farben an den Himmel.|der Regenbogen|der Blitz;die Wolke|🌈`,
    `Ich werde kleiner, je länger ich lebe, und weine heiße Tropfen.|die Kerze|der Schneemann;die Zwiebel|🕯️
Ich folge dir bei Sonne überallhin, doch fangen kannst du mich nie.|der Schatten|der Hund;der Wind|👤
Ich habe Städte ohne Häuser und Flüsse ohne Wasser.|die Landkarte|das Fotoalbum;das Lexikon|🗺️
Wer mich hat, sagt mich nicht. Wer mich sagt, hat mich nicht mehr.|das Geheimnis|der Hunger;der Schlüssel|🤫
Ich gehe durch die Scheibe und zerbreche sie nicht.|das Licht|der Ball;der Stein|💡
Ich antworte in jeder Sprache, aber ich spreche nie zuerst.|das Echo|der Lehrer;das Radio|🏔️
Ich komme einmal in der Minute, zweimal im Moment, aber nie im Jahr.|der Buchstabe M|die Sekunde;der Zeiger|🔤
Ich habe Schlüssel, aber kein einziges Schloss. Ich mache Musik.|das Klavier|die Tür;die Trommel|🎹
Ich bin leicht wie eine Feder, doch niemand hält mich lange an.|der Atem|der Stein;das Blatt|🌬️
Ich habe ein Bett, schlafe aber nie. Ich laufe, habe aber keine Beine.|der Fluss|das Kind;die Schnecke|🏞️`].map(t => lines(t).map(l => l.split('|')));
export const werBinIch: Generator = level => {
    const [text, answer, wrong, emoji] = pick(RIDDLES[level - 1]);
    return { key: text, q: 'Wer oder was bin ich?', text, answer, options: shuffle([answer, ...wrong.split(';')]), explain: `Ich bin ${answer} ${emoji}`, say: text };
};

/* ---------- Stimmt das? (+ true, - false) ---------- */
const CLAIMS = [
    `+Ein Hund kann bellen.
-Ein Fisch kann bellen.
+Im Winter ist es oft kalt.
-Die Kuh legt Eier.
+Mit der Schere kann man schneiden.
-Der Elefant ist kleiner als die Maus.
+Eine Banane ist gelb.
-Man isst Suppe mit der Gabel.
+Vögel haben Federn.
-Die Sonne scheint in der Nacht.
+Ein Auto hat Räder.
-Ein Baum kann laufen.
-Schnee ist heiß.
+Zitronen schmecken sauer.
-Eine Katze hat zwei Beine.
+Im Bett kann man schlafen.`,
    `+Eine Woche hat sieben Tage.
-Der Dienstag kommt nach dem Mittwoch.
+Aus Trauben kann man Saft machen.
-Im Kühlschrank ist es wärmer als im Backofen.
+Pinguine können nicht fliegen.
-Alle Vögel haben vier Beine.
+Wer Durst hat, möchte trinken.
-Zum Schwimmen zieht man eine Winterjacke an.
+Ein Dreieck hat drei Ecken.
-Der Opa ist jünger als sein Enkel.
+Der Bäcker steht früh auf, um Brot zu backen.
-Ein Schneemann mag den Sommer am liebsten.
+Eine Raupe kann ein Schmetterling werden.
-Ein leeres Glas ist voller als ein halb volles.
-Im Herbst blühen die ersten Schneeglöckchen.`,
    `+Wenn zwei Kinder je drei Äpfel haben, sind es sechs Äpfel.
-Wer als Letzter ankommt, hat das Rennen gewonnen.
+Ein Quadrat hat vier gleich lange Seiten.
-Wenn es in einer Stunde drei Uhr ist, ist es jetzt vier Uhr.
+Meine Tante ist die Schwester von Mama oder Papa.
-Ein Kilogramm Federn ist leichter als ein Kilogramm Steine.
+Wer gestern sieben wurde, ist heute sieben Jahre alt.
-Jedes Tier, das im Meer lebt, ist ein Fisch.
+Wenn heute Freitag ist, war gestern Donnerstag.
-Weil Lisa kleiner ist als Tom, ist Tom kleiner als Lisa.
+Nicht alle Bäume verlieren im Herbst ihre Blätter.
-Wenn niemand fehlt, ist die Klasse nicht vollständig.
+Ein halber Kuchen ist mehr als ein Viertel vom gleichen Kuchen.`].map(lines);
export const stimmtDas: Generator = level => {
    const claim = pick(CLAIMS[level - 1]), text = claim.slice(1);
    return { key: text, q: 'Stimmt das?', text, answer: claim[0] === '+' ? 'Ja' : 'Nein', options: ['Ja', 'Nein'], hint: 'Lies den Satz noch einmal ganz genau.' };
};

/* ---------- Geschichten-Puzzle ---------- */
const PUZZLES = [
    `Tom steht auf.|Er zieht sich an.|Er geht zur Schule.
Lina nimmt ein Ei.|Sie schlägt es auf.|Sie brät es in der Pfanne.
Es regnet.|Eine Pfütze entsteht.|Ben springt hinein.
Mia ist müde.|Sie legt sich ins Bett.|Bald schläft sie.
Papa kauft Mehl.|Er rührt den Teig.|Der Kuchen ist fertig.
Die Henne legt ein Ei.|Die Schale bekommt Risse.|Ein Küken schaut heraus.
Paul hat Durst.|Er füllt ein Glas mit Wasser.|Er trinkt es leer.
Zoe zieht die Socken an.|Sie steigt in die Schuhe.|Sie bindet die Schleifen.
Ein Ei fällt vom Tisch.|Es zerbricht.|Papa wischt den Boden.
Noah malt ein Bild.|Er schreibt seinen Namen darunter.|Er schenkt es Mama.
Die Ampel wird rot.|Das Auto hält an.|Die Kinder gehen über die Straße.`,
    `Oma steckt einen Samen in die Erde.|Sie gießt ihn jeden Tag.|Ein grüner Stängel wächst.|Die Blume öffnet ihre Blüte.
Leo schreibt einen Brief.|Er klebt eine Marke auf den Umschlag.|Er wirft ihn in den Briefkasten.|Die Postbotin bringt ihn zu Opa.
Es hat die ganze Nacht geschneit.|Die Kinder rollen drei Kugeln.|Sie stellen sie aufeinander.|Zuletzt setzen sie ihm einen Hut auf.
Der Bauer melkt die Kuh.|Ein Laster holt die Milch ab.|Die Molkerei füllt sie in Flaschen.|Wir kaufen sie im Laden.
Ella verliert ihren Handschuh.|Sie sucht ihn im Schnee.|Ein Hund bringt ihn angelaufen.|Ella krault ihn zum Dank.
Bruno knetet den Teig.|Er lässt ihn eine Stunde ruhen.|Er schiebt ihn in den Ofen.|Er nimmt das heiße Brot heraus.
Der Apfelbaum blüht.|Bienen besuchen die Blüten.|Kleine grüne Äpfel wachsen.|Im Herbst sind sie reif und rot.
Lina leiht sich ein Buch aus.|Sie liest es bis zur letzten Seite.|Sie bringt es zurück.|Nun leiht Ben es aus.
Das Telefon klingelt.|Opa geht ran.|Er spricht mit Tante Ida.|Dann legt er auf.
Am Himmel ziehen dunkle Wolken auf.|Es blitzt und donnert.|Der Regen hört auf.|Ein Regenbogen erscheint.`,
    `Der Schmetterling legt Eier auf ein Blatt.|Kleine Raupen schlüpfen.|Sie fressen sich dick und rund.|Jede verpuppt sich.|Aus der Puppe schlüpft ein Falter.
Die Sonne erwärmt das Meer.|Wasser verdunstet und steigt auf.|Oben bilden sich Wolken.|Es regnet auf die Berge.|Ein Fluss trägt das Wasser zurück.
Aylin hört ein leises Fiepen.|Sie folgt dem Geräusch bis zum Baum.|Dort sitzt ein Vogelkind im Gras.|Sie ruft die Tierärztin an.|Nach zwei Wochen fliegt der Vogel davon.
Der Detektiv entdeckt Krümel auf dem Teppich.|Er folgt der Spur in den Flur.|Sie endet vor Emils Zimmer.|Er klopft an die Tür.|Emil öffnet mit Schokolade am Mund.
Die Klasse plant ein Theaterstück.|Alle Rollen werden verteilt.|Wochenlang lernen sie ihre Texte.|Der Vorhang öffnet sich.|Das Publikum klatscht lange.
Ein Baum wird im Wald gefällt.|Das Sägewerk schneidet ihn in Stücke.|Daraus kocht die Fabrik einen Brei.|Der Brei wird gepresst und getrocknet.|Fertig ist das Papier.
Paul findet eine Geldbörse auf dem Weg.|Darin steckt ein Ausweis.|Er bringt sie zum Fundbüro.|Am nächsten Tag kommt ein Anruf.|Eine alte Dame bedankt sich mit einem Kuchen.
Opa steigt in den falschen Zug.|Er merkt es an der ersten Haltestelle.|Dort steigt er aus.|Er wartet auf den Gegenzug.|Mit einer Stunde Verspätung kommt er an.
Der Bach friert über Nacht zu.|Tagelang wird das Eis dicker.|Endlich darf man darauf laufen.|Im März bekommt es Risse.|Bald plätschert das Wasser wieder.
Mila hat eine Idee für eine Maschine.|Sie zeichnet einen Plan.|Aus Pappe baut sie ein Modell.|Beim ersten Test fällt es um.|Sie verbessert es, bis es hält.`].map(t => lines(t).map(l => l.split('|')));
export const geschichtenPuzzle: Generator = level => {
    const order = pick(PUZZLES[level - 1]);
    return { key: order[0], q: 'Was passiert zuerst? Tippe der Reihe nach!', order, hint: 'Überlege: Was muss vorher passiert sein?' };
};
