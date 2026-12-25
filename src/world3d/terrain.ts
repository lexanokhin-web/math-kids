import type { IUniform, Mesh, Vector3 } from 'three';
import type { Plot } from '../world/plots';
import type { Kit } from './kit';

export type DayTime = 'day' | 'evening' | 'night';
export interface Light { sun: string; power: number; sky: string; soil: string; fill: number; top: string; low: string; shallow: string; deep: string; far: string; foam: string; night: number }

/** Everything that makes one island different from the other */
export interface Terrain {
    places: Plot[];
    /** Height at a place on the map, below 0 where nothing can stand */
    ground: (x: number, y: number) => number;
    foxHome: readonly [number, number];
    friendAt: (p: Plot) => readonly [number, number];
    /** Where the balloon waits, and how high */
    dock: readonly [number, number, number];
    light: Record<DayTime, Light>;
    /** Points that have to fit into the picture */
    frame: () => Vector3[];
    /** Ground and sea, `size` = width of the painted ground in pixels */
    build: (size: number, sea: Record<string, IUniform>) => Mesh[];
    /** Trees, stones, everything that never changes */
    scenery: (fine: number) => Kit;
    /** Clouds in the sky: x, y, z, size, shape */
    sky: readonly (readonly [number, number, number, number, number])[];
    /** Hides the plots of a chapter that is still closed */
    mist: (fine: number, chapter: number) => Kit;
    /** What appears when a chapter opens */
    bridges?: (fine: number, chapter: number) => Kit;
}
