import { isCalm } from './comfort';
import { soundManager } from './soundManager';

const MS = 900, STRIPS = 10, STEPS = 16;
const TIMES = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
/** Slow at the start and at the end */
const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;
/** How far a strip (or, with a half, the edge between two of them) has turned at a time from 0 to 1. The free edge goes ahead and the paper at the spine follows, so the page bends. */
const turned = (strip: number, t: number) => (strip < 0 ? 0 : 180 * ease(t * 1.4 - 0.4 * (1 - strip / (STRIPS - 1))));

const box = (className: string, style: Partial<CSSStyleDeclaration>, ...children: Node[]) => {
    const element = document.createElement('div');
    element.className = className;
    Object.assign(element.style, style);
    element.append(...children);
    return element;
};

/**
 * The page on the screen turns over like in a book. Call it right before the next one is shown: a copy of the old page turns in front of it,
 * so nobody has to wait for the end. The copy is cut into narrow strips, and each of them hangs on the one before.
 */
export const turnPage = (page: HTMLElement | null) => {
    if (!page?.parentElement || isCalm()) return;
    soundManager.playPage();
    const { left, top, bottom, width, height } = page.getBoundingClientRect(), part = width / STRIPS;
    const place = { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` };
    const play = (element: HTMLElement, frame: (t: number) => Keyframe) => element.animate(TIMES.map(frame), { duration: MS, fill: 'both' });

    let leaf: HTMLElement | undefined;
    for (let i = STRIPS - 1; i >= 0; i--) {
        // Paper that stands upright gets the least light. Every strip goes over into the next one, so that nobody sees where it was cut.
        const shadow = (side: 'left' | 'right', edge: number) => {
            const dark = box('leaf-shadow', { background: `linear-gradient(to ${side}, #1b265400, #1b2654)` });
            play(dark, t => ({ opacity: 0.22 * Math.sin((turned(edge, t) * Math.PI) / 180) }));
            return dark;
        };
        const copy = page.cloneNode(true) as HTMLElement;
        Object.assign(copy.style, { ...place, position: 'absolute', left: `${-i * part}px`, top: '0', margin: '0' });
        const front = box('leaf-front', {}, copy, shadow('left', i - 0.5), shadow('right', i + 0.5));
        const back = box('leaf-back', {}, shadow('right', i - 0.5), shadow('left', i + 0.5));
        leaf = box('leaf', { left: i ? '100%' : '0', width: i ? '100%' : `${part}px` }, front, back, ...(leaf ? [leaf] : []));
        play(leaf, t => ({ transform: `rotateY(${turned(i - 1, t) - turned(i, t)}deg)` }));
        // One side or the other, never both half visible
        play(front, t => ({ opacity: turned(i, t) < 90 ? 1 : 0, easing: 'step-end' }));
        play(back, t => ({ opacity: turned(i, t) < 90 ? 0 : 1, easing: 'step-end' }));
    }
    const shade = box('leaf-shade', place), book = box('leaf-book', place, leaf!);
    play(shade, t => ({ opacity: 1 - ease(t), transform: `scaleX(${1 - 0.7 * ease(t)})` }));
    const scene = box('leaf-scene', { perspective: `${width * 2.4}px`, perspectiveOrigin: `${left}px ${(Math.max(0, top) + Math.min(window.innerHeight, bottom)) / 2}px` }, shade, book);
    scene.inert = true;
    page.parentElement.append(scene);
    // Behind the spine it is gone
    play(scene, t => ({ opacity: Math.min(1, (1 - t) * 6) }));
    setTimeout(() => scene.remove(), MS);
};
