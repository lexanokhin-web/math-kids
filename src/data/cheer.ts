/** What Foxi says after an answer */
export const PRAISE = ['Super!', 'Genau!', 'Klasse!', 'Richtig!', 'Toll gemacht!', 'Du kannst das!'];
export const TRY = ['Fast! Probier es noch einmal.', 'Schau noch mal genau hin.', 'Nicht schlimm. Noch ein Versuch!'];
export const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
