/**
 * The stickers with words, 25 on a page.
 * The place in this list is the number of the sticker in the child's book: never add, remove or move
 * one in between, only at the end. Otherwise the stickers children already own turn into others.
 */
export const STICKER_WORDS = `
🍎 Apfel|🍌 Banane|🚗 Auto|🌳 Baum|🌸 Blume|📖 Buch|🐕 Hund|🐈 Katze|🏠 Haus|🪑 Tisch|☀️ Sonne|👶 Kind|🐦 Vogel|🐭 Maus|🍞 Brot|🥄 Löffel|🍴 Gabel|🔪 Messer|👩 Tante|🚲 Fahrrad|⛰️ Berg|☁️ Wolke|💧 Wasser|🔑 Schlüssel|👜 Tasche
📱 Handy|⚽ Ball|🪆 Puppe|🎮 Spiel|🍰 Kuchen|🥛 Milch|🍦 Eis|🚂 Zug|⌚ Uhr|🚢 Schiff|🍑 Aprikose|🐘 Elefant|🦒 Giraffe|🐊 Krokodil|🦁 Löwe|🐍 Schlange|🐴 Pony|🌲 Wald|🌱 Wiese|📒 Heft|✏️ Bleistift|✂️ Schere|📏 Lineal|☂️ Regenschirm|🧥 Jacke
👕 T-Shirt|👞 Schuh|👖 Hose|👗 Kleid|🎩 Hut|👓 Brille|👁️ Auge|👄 Mund|👃 Nase|👂 Ohr|☝️ Finger|✋ Hand|🦵 Bein|👤 Kopf|💪 Schulter|❤️ Herz|🌅 Tag|🌃 Nacht|📅 Jahr|🌙 Mond|⭐ Stern|🌍 Erde|🔥 Feuer|💨 Wind|🌬️ Luft
💡 Licht|🌑 Schatten|🪞 Spiegel|🚪 Tür|🪟 Fenster|🏡 Garten|🚧 Zaun|🛤️ Weg|🛣️ Straße|🏙️ Stadt|🏘️ Dorf|🗺️ Land|🌊 Fluss|🏞️ See|🏝️ Insel|🌌 Himmel|🌧️ Regen|❄️ Schnee|🐻‍❄️ Eisbär|🐧 Pinguin|🦓 Zebra|🦘 Känguru|🐒 Affe|🐅 Tiger|🐻 Bär
🐺 Wolf|🦊 Fuchs|🐰 Hase|🦔 Igel|🐿️ Eichhörnchen|🦌 Reh|🐷 Schwein|🐮 Kuh|🐑 Schaf|🐐 Ziege|🐔 Huhn|🦆 Ente|🪿 Gans|🐝 Biene|🐞 Käfer|🕷️ Spinne|🐟 Fisch|🦈 Haifisch|🐋 Wal|🦀 Krabbe|🐢 Schildkröte|🍋 Zitrone|🍍 Ananas|🍓 Erdbeere|🍒 Kirsche
🍇 Traube|🍐 Birne|🍈 Melone|🥭 Mango|🍅 Tomate|🥔 Kartoffel|🫑 Paprika|🥒 Gurke|🥕 Karotte|🧅 Zwiebel|🧄 Knoblauch|🥦 Brokkoli|🥬 Spinat|🥗 Salat|🫘 Bohne|🫛 Erbse|🌽 Mais|🍚 Reis|🍝 Nudel|🍕 Pizza|🍔 Burger|🍟 Pommes|🌭 Wurst|🧀 Käse|🧈 Butter
🍯 Honig|🍪 Kekse|🍫 Schokolade|🍬 Bonbon|🍭 Lollipop|🎂 Torte|⚡ Donner|🌩️ Blitz|🔴 Mars|🪐 Venus|🚀 Rakete|🛸 Ufo|🚛 Lkw|🚌 Bus|🚕 Taxi|🏍️ Motorrad|🛴 Roller|🚜 Traktor|🏗️ Bagger|🚇 U-Bahn|✈️ Flugzeug|🚁 Hubschrauber|🛥️ Boot|🛶 Kanu|⛵ Segelboot
⚓ Anker|🗼 Leuchtturm|🏖️ Strand|🐚 Muschel|🌴 Palme|⛲ Wasserfall|🏜️ Wüste|🌋 Vulkan|🏢 Wohnung|🛌 Zimmer|🍳 Küche|🛀 Bad|🪵 Balkon|🪜 Treppe|📦 Keller|🔒 Schloss|🧳 Koffer|💰 Geld|🃏 Karte|🎲 Würfel|🧸 Teddy|🛹 Skateboard|🪖 Helm|💍 Ring|⛓️ Kette
👑 Krone|🪄 Zepter|⚔️ Schwert|🛡️ Schild|🏹 Bogen|💘 Pfeil|🪓 Axt|🔨 Hammer|🪚 Säge|🔧 Zange|🔩 Nagel|🪛 Schraube|🖌️ Pinsel|🎨 Farbe|📄 Papier|📓 Heft|🧪 Kleber|📋 Tafel|🖍️ Kreide|🕯️ Kerze|🧼 Seife|🪮 Kamm|☕ Tasse|🍽️ Teller|🍲 Topf
🧹 Besen|🪣 Eimer|🪴 Gießkanne|⛈️ Donner|🌨️ Hagel|🧊 Eis|🦋 Schmetterling|🚒 Feuerwehr|👮‍♀️ Polizistin|🦜 Papagei|🦖 Dinosaurier|🌈 Regenbogen|🌻 Sonnenblume|🧭 Abenteuer|🪥 Zahnbürste|🏫 Kindergarten`.trim().split('\n').map(page => page.split('|').map(entry => entry.split(' ')));
