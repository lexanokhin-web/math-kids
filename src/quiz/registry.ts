import type { Generator } from './core';
import * as m from './math';
import * as d from './deutsch';

/** Games whose tasks are made up by chance, address /quiz/<id>. The ones with questions from a list are in sets.ts, titles and pictures of both in data/catalog.ts. */
export const QUIZZES: Record<string, Generator> = {
    zehnerfreunde: m.zehnerfreunde, 'fehlende-zahl': m.fehlendeZahl, rechenkette: m.rechenkette, rechenzeichen: m.rechenzeichen, verdoppeln: m.doppelt, teilen: m.division, sachaufgaben: m.sachaufgaben,
    blitzblick: m.blitzblick, nachbarzahlen: m.nachbarzahlen, zahlenstrahl: m.zahlenstrahl, stellenwert: m.stellenwert, zahlwoerter: m.zahlwoerter, 'zahlen-ordnen': m.zahlenOrdnen, gerade: m.geradeUngerade,
    geld: m.geld, masse: m.masse, formen: m.formen, muster: m.muster, kalender: m.kalender,
    mehrzahl: d.mehrzahl, 'wort-baumeister': d.wortBaumeister, satzbau: d.satzbau, satzzeichen: d.satzzeichen, 'gross-klein': d.grossKlein, rechtschreiben: d.richtigSchreiben, 'fehlende-laute': d.fehlendeLaute,
    verben: d.verben, vergangenheit: d.vergangenheit, steigern: d.steigern, abc: d.abc, 'passt-nicht': d.wasPasstNicht, anlaute: d.anlaute,
};
