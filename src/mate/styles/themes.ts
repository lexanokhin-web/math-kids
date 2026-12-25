/* ============ Grade & Age Group Helpers ============ */

export type AgeGroup = 'kids' | 'teen' | 'senior';

export function getAgeGroup(grade: number): AgeGroup {
    if (grade <= 4) return 'kids';
    if (grade <= 8) return 'teen';
    return 'senior';
}

/** Every age group has its own sky above the same meadow */
export const SKY: Record<AgeGroup, 'day' | 'evening' | 'night'> = { kids: 'day', teen: 'evening', senior: 'night' };
