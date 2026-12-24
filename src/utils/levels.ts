export const LEVELS = [
    { id: 1, name: 'Einfach', desc: 'Zum Lernen und Üben', icon: '🌱' },
    { id: 2, name: 'Mittel', desc: 'Du kannst schon einiges', icon: '🚀' },
    { id: 3, name: 'Schwer', desc: 'Für echte Profis', icon: '👑' },
];

export const levelName = (level: number) => (LEVELS[level - 1] ?? LEVELS[0]).name;
