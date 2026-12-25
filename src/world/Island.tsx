import { lazy, Suspense, useState } from 'react';
import IslandScene, { type IslandProps } from './IslandScene';
import { islandPicture } from './plots';

/** The page appears first, then the large 3D file is read */
const Island3D = lazy(async () => { await new Promise(r => requestAnimationFrame(() => setTimeout(r))); return import('./Island3D'); });
const FLAT = 'mathkids_island_flat';

/** Calm mode, weak devices and browsers without WebGL keep the drawn island. `?insel=2d` and `?insel=3d` choose by hand. */
const can3D = () => {
    const wish = new URLSearchParams(window.location.search).get('insel');
    if (wish) return wish === '3d';
    try {
        if (sessionStorage.getItem(FLAT) || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        if (((navigator as { deviceMemory?: number }).deviceMemory ?? 4) < 2 || (navigator.hardwareConcurrency ?? 4) < 3) return false;
        const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        return Boolean(gl);
    } catch {
        return false;
    }
};

const Island = (props: IslandProps) => {
    const [deep, setDeep] = useState(can3D);
    if (!deep) return <IslandScene key={props.world.isle} {...props} />;
    return (
        <Suspense fallback={<div className="isle3d"><img className="isle-wait" src={islandPicture(props.world)} alt="" /></div>}>
            <Island3D key={props.world.isle} {...props} onFail={() => { try { sessionStorage.setItem(FLAT, '1'); } catch { /* only for this visit */ } setDeep(false); }} />
        </Suspense>
    );
};
export default Island;
