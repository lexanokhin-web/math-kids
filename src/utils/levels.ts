export const LEVELS = [
    { id: 1, name: 'Einfach', desc: 'Zum Lernen und Üben', icon: '🌱' },
    { id: 2, name: 'Mittel', desc: 'Du kannst schon einiges', icon: '🚀' },
    { id: 3, name: 'Schwer', desc: 'Für echte Profis', icon: '👑' },
];

/** The levels of "Malrechnen" have names of their own */
export const TIMES_LEVELS = [
    { title: 'Kleine Zahlen', example: '3 × 4', desc: 'Aufgaben von 1 bis 5' },
    { title: 'Das Einmaleins', example: '7 × 8', desc: 'Alle Aufgaben von 1 bis 10' },
    { title: 'Zehner und Ketten', example: '20 × 4', desc: 'Auch 2 × 3 × 4' },
];

export const levelName = (level: number) => (LEVELS[level - 1] ?? LEVELS[0]).name;
