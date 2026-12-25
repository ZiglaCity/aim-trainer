export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const rand = (min, max) => min + Math.random() * (max - min);

/** Pointer position relative to an element. */
export function localPoint(e, el) {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
}

/** Random point where a circle of radius r fits fully inside w×h. */
export function randomPoint(w, h, r, pad = 8) {
    const m = r + pad;
    return {
        x: m + Math.random() * Math.max(0, w - 2 * m),
        y: m + Math.random() * Math.max(0, h - 2 * m),
    };
}

/** Random point that keeps at least `gap` px of space from `others` (each {x, y, r?}). */
export function placeApart(w, h, r, others, gap = 10, tries = 40) {
    let best = null;
    let bestSpace = -Infinity;
    for (let i = 0; i < tries; i++) {
        const p = randomPoint(w, h, r);
        let space = Infinity;
        for (const o of others) space = Math.min(space, dist(o, p) - (o.r ?? r) - r);
        if (space >= gap) return p;
        if (space > bestSpace) {
            bestSpace = space;
            best = p;
        }
    }
    return best;
}

/** Closest item whose hit radius contains point p. */
export function pickTarget(items, p, radiusOf) {
    let best = null;
    let bestD = Infinity;
    for (const it of items) {
        const d = dist(it, p);
        if (d <= radiusOf(it) && d < bestD) {
            best = it;
            bestD = d;
        }
    }
    return best;
}
