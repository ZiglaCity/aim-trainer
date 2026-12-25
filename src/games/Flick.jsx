import { useRef } from 'react';
import { FxLayer, Stage, TargetDisc } from '../components/Stage';
import { useElementSize, useForceUpdate, useFrame, useFx } from '../lib/hooks';
import { localPoint, pickTarget, placeApart } from '../lib/geometry';
import { ms, pct, secs } from '../lib/format';
import { sfx } from '../lib/sound';

const SIZES = { large: 36, medium: 27, small: 19 };

export default function Flick({ config, onFinish }) {
    const arenaRef = useRef(null);
    const size = useElementSize(arenaRef);
    const force = useForceUpdate();
    const [fx, addFx] = useFx();
    const r = SIZES[config.size];
    const duration = config.duration * 1000;

    const s = useRef(null);
    if (!s.current) s.current = { targets: [], nextId: 1, start: null, now: 0, done: false, hits: 0, misses: 0, lastHit: 0, gaps: 0 };

    const place = (others) => {
        const p = placeApart(size.w, size.h, r, others, r * 1.5);
        return { id: s.current.nextId++, x: p.x, y: p.y, r };
    };

    function finish() {
        const g = s.current;
        g.done = true;
        const clicks = g.hits + g.misses;
        onFinish({
            value: g.hits,
            stats: [
                { label: 'Hits', value: g.hits },
                { label: 'Misses', value: g.misses },
                { label: 'Accuracy', value: clicks ? pct(g.hits / clicks) : '—' },
                { label: 'Hits / second', value: (g.hits / config.duration).toFixed(2) },
                { label: 'Avg. time per hit', value: g.hits ? ms(g.gaps / g.hits) : '—' },
            ],
        });
    }

    useFrame((now) => {
        const g = s.current;
        if (g.done || !size.w) return;
        if (g.start == null) {
            g.start = now;
            g.lastHit = now;
            for (let i = 0; i < config.targets; i++) g.targets.push(place(g.targets));
        }
        g.now = now;
        if (now - g.start >= duration) return finish();
        force();
    });

    function onPointerDown(e) {
        const g = s.current;
        if (e.button !== 0 || g.done || g.start == null) return;
        const p = localPoint(e, arenaRef.current);
        const hit = pickTarget(g.targets, p, (t) => t.r);
        if (hit) {
            const now = performance.now();
            g.hits++;
            g.gaps += now - g.lastHit;
            g.lastHit = now;
            // Keep the new target away from both the others and the one just hit.
            const others = g.targets.filter((t) => t !== hit);
            g.targets = others.concat(place([...others, { ...hit, r: r * 2 }]));
            sfx.hit();
            addFx(hit.x, hit.y, 'hit');
        } else {
            g.misses++;
            sfx.miss();
            addFx(p.x, p.y, 'miss');
        }
    }

    const g = s.current;
    const clicks = g.hits + g.misses;
    const hud = [
        { label: 'Time', value: secs(g.start == null ? duration : duration - (g.now - g.start)) },
        { label: 'Hits', value: g.hits },
        { label: 'Misses', value: g.misses },
        { label: 'Accuracy', value: clicks ? pct(g.hits / clicks) : '—' },
    ];

    return (
        <Stage hud={hud} arenaRef={arenaRef} onPointerDown={onPointerDown}>
            {g.targets.map((t) => (
                <TargetDisc key={t.id} x={t.x} y={t.y} r={t.r} className="pop-in" />
            ))}
            <FxLayer items={fx} />
        </Stage>
    );
}
