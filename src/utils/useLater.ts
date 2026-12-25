import { useCallback, useEffect, useRef } from 'react';

/**
 * setTimeout for a game screen: whatever still waits is dropped when the screen is left.
 * `stop` drops it earlier, so that the next task does not pop up in a level the child has just changed.
 */
export const useLater = () => {
    const waiting = useRef<number[]>([]);
    const later = useCallback((fn: () => void, ms: number) => {
        waiting.current.push(window.setTimeout(fn, ms));
    }, []);
    const stop = useCallback(() => {
        waiting.current.forEach(clearTimeout);
        waiting.current = [];
    }, []);
    useEffect(() => stop, [stop]);
    return { later, stop };
};
