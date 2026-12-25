import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Gift, MessageCircleHeart, Star } from 'lucide-react';
import { Island, type DayTime } from '../world3d/island';
import type { IslandProps } from './IslandScene';
import { DECOR, PLACES, openChapter } from './places';
import { ISLAND_PIC, islandPicture, wishReady } from './state';

const phase = (): DayTime => { const h = import.meta.env.DEV && location.search.includes('hell') ? 12 : new Date().getHours(); return h >= 20 || h < 6 ? 'night' : h >= 18 ? 'evening' : 'day'; };

/** The island as a toy world. Real buttons lie above the picture for the keyboard and the screen reader. */
const Island3D = ({ world, stars = 0, onPlace, onFox, foxMood = 'idle', decorating = false, selected = null, onSelect, onMove, celebrate = null, focus = null, covered = 0, onFail }: IslandProps & { onFail: () => void }) => {
    const box = useRef<HTMLDivElement>(null), island = useRef<Island | null>(null);
    const calls = useRef({ onPlace, onFox, onSelect, onMove, onFail });
    const [day] = useState(phase);
    const [ready, setReady] = useState(false), [waiting] = useState(() => islandPicture(world));
    const open = openChapter(world);
    const wish = world.wish?.friend ? world.wish : null, done = wishReady(world);

    useEffect(() => { calls.current = { onPlace, onFox, onSelect, onMove, onFail }; });

    useEffect(() => {
        const host = box.current!, canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        host.prepend(canvas);
        let scene: Island;
        try {
            scene = new Island(canvas, day, {
                place: id => { const p = PLACES.find(x => x.id === id); if (p) calls.current.onPlace?.(p); },
                fox: () => calls.current.onFox?.(), pick: id => calls.current.onSelect?.(id), move: (id, x, y) => calls.current.onMove?.(id, x, y),
                tooSlow: () => calls.current.onFail(), ready: () => setReady(true),
            });
        } catch (e) {
            console.warn('No 3D here, the drawn island takes over:', e);
            canvas.remove();
            calls.current.onFail();
            return;
        }
        island.current = scene;
        if (import.meta.env.DEV) Object.assign(window, { island: scene });
        const size = new ResizeObserver(() => scene.resize(host.clientWidth, host.clientHeight));
        size.observe(host); scene.resize(host.clientWidth, host.clientHeight);
        // Draws only while the island can be seen
        let seen = true;
        const go = () => { if (seen && !document.hidden) scene.start(); else scene.stop(); };
        const eyes = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); });
        eyes.observe(host); document.addEventListener('visibilitychange', go); go();
        return () => { size.disconnect(); eyes.disconnect(); document.removeEventListener('visibilitychange', go); scene.dispose(); canvas.remove(); island.current = null; };
    }, [day]);

    useEffect(() => { island.current?.update(world, open, wish && { friend: wish.friend, ready: done }, celebrate); }, [world, open, wish, done, celebrate]);
    useEffect(() => { island.current?.setFox(foxMood); }, [foxMood]);
    useEffect(() => { island.current?.setDecorating(decorating, selected); }, [decorating, selected]);
    useEffect(() => { island.current?.lookAt(focus, covered); }, [focus, covered]);

    // The start page shows this picture
    useEffect(() => {
        if (!ready || focus || decorating) return;
        const t = window.setTimeout(() => {
            const url = island.current?.picture(1000, 620, 0.72);
            if (url) try { localStorage.setItem(ISLAND_PIC, url); } catch { /* full: the start page keeps the ready-made picture */ }
        }, 1400);
        return () => clearTimeout(t);
    }, [ready, world, focus, decorating]);

    const label = (id: string) => (el: HTMLElement | null) => { island.current?.label(id, el); };
    const nudge = (id: number, x: number, y: number) => (e: KeyboardEvent) => {
        const by = ({ ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] } as Record<string, number[]>)[e.key];
        if (!by) return;
        e.preventDefault(); onSelect?.(id); onMove?.(id, Math.min(385, Math.max(15, x + by[0])), Math.min(560, Math.max(60, y + by[1])));
    };

    return (
        <div ref={box} className={`isle3d is-${day} ${ready ? 'is-there' : ''} ${decorating ? 'is-decorating' : ''} ${focus ? 'is-near' : ''}`} role="group" aria-label="Foxis Sterneninsel">
            <img className="isle-wait" src={waiting} alt="" />
            {!decorating && <>
                {PLACES.filter(p => p.chapter <= open).map(p => {
                    const stage = world.built[p.id] ?? 0, wants = wish?.friend === p.id;
                    return stage
                        ? <button key={p.id} ref={label(p.id)} type="button" className="isle-spot" onClick={() => onPlace?.(p)} aria-label={`${p.name}, ${p.friend.name}${wants && done ? ' möchte Danke sagen' : wants ? ' hat einen Wunsch' : ''}`}>
                            {wants && <span className={`isle-wish ${done ? 'is-gift' : ''} ${p.x > 290 ? 'is-left' : ''}`} aria-hidden>{done ? <Gift /> : <MessageCircleHeart />}</span>}
                        </button>
                        : <button key={`${p.id}-plot`} ref={label(p.id)} type="button" className={`isle-sign ${stars >= p.cost ? 'is-ready' : ''}`} onClick={() => onPlace?.(p)} aria-label={`Bauplatz: ${p.name}, ${p.cost} Sterne`}><span><Star aria-hidden />{p.cost}</span></button>;
                })}
                <button ref={label('fox')} type="button" className="isle-spot is-fox" onClick={() => onFox?.()} aria-label="Foxi streicheln" />
            </>}
            {decorating && world.decor.map(d => <button key={d.id} ref={label(`d${d.id}`)} type="button" className="isle-spot is-thing" aria-pressed={selected === d.id} onClick={() => onSelect?.(d.id)} onKeyDown={nudge(d.id, d.x, d.y)} aria-label={`${DECOR.find(x => x.item === d.item)?.name ?? 'Geschenk'}, mit den Pfeiltasten verschieben`} />)}
        </div>
    );
};
export default Island3D;
