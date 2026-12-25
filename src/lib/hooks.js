import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';

/** Runs `callback(now, dt)` every animation frame while mounted. dt is in seconds, capped at 50ms. */
export function useFrame(callback) {
    const cb = useRef(callback);
    useLayoutEffect(() => {
        cb.current = callback;
    });
    useEffect(() => {
        let id = 0;
        let last = null;
        const loop = (t) => {
            const dt = last == null ? 0 : Math.min(0.05, (t - last) / 1000);
            last = t;
            cb.current(t, dt);
            id = requestAnimationFrame(loop);
        };
        id = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(id);
    }, []);
}

/** Tracks an element's content size. */
export function useElementSize(ref) {
    const [size, setSize] = useState({ w: 0, h: 0 });
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, [ref]);
    return size;
}

export function useForceUpdate() {
    const [, force] = useReducer((x) => x + 1, 0);
    return force;
}

/** Short-lived visual effects (hit rings, miss marks). CSS animations fade them out. */
export function useFx(max = 14) {
    const [fx, setFx] = useState([]);
    const nextId = useRef(0);
    const add = useCallback(
        (x, y, kind = 'hit') => {
            nextId.current += 1;
            const item = { id: nextId.current, x, y, kind };
            setFx((list) => [...list.slice(-(max - 1)), item]);
        },
        [max]
    );
    return [fx, add];
}
