import { useRef } from 'react';
import { FxLayer, Stage, TargetDisc } from '../components/Stage';
import { useElementSize, useForceUpdate, useFrame, useFx } from '../lib/hooks';
import { localPoint, pickTarget, placeApart } from '../lib/geometry';
import { ms, num, pct, secs } from '../lib/format';
import { sfx } from '../lib/sound';

// Smaller targets are worth more.
const SIZES = {
    large: { r: 40, pts: 10 },
    medium: { r: 31, pts: 15 },
    small: { r: 23, pts: 25 },
    tiny: { r: 15, pts: 40 },
};
const PACE = {
    relaxed: { every: 950, life: 2600 },
    normal: { every: 700, life: 2000 },
    intense: { every: 470, life: 1500 },
};
const GROW = 0.16; // fraction of lifetime spent popping in
const MISS_PENALTY = 5;

/** Pops in fast, then shrinks steadily to nothing. */
const scaleAt = (p) => (p < GROW ? 1 - (1 - p / GROW) ** 2 : Math.max(0, 1 - (p - GROW) / (1 - GROW)));
const comboMultiplier = (c) => (c >= 25 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);

export default function Precision({ config, onFinish }) {
    const arenaRef = useRef(null);
    const size = useElementSize(arenaRef);
    const force = useForceUpdate();
    const [fx, addFx] = useFx();
    const { r: baseR, pts } = SIZES[config.size];
    const pace = PACE[config.pace];
    const duration = config.duration * 1000;

    const s = useRef(null);
    if (!s.current) {
        s.current = {
            targets: [], nextId: 1, start: null, nextSpawn: 0, now: 0, done: false,
            hits: 0, misses: 0, expired: 0, points: 0, combo: 0, bestCombo: 0, reaction: 0,
        };
    }
    const radiusOf = (t, now) => baseR * scaleAt((now - t.born) / pace.life);

    function finish() {
        const g = s.current;
        g.done = true;
        const clicks = g.hits + g.misses;
        const acc = clicks ? g.hits / clicks : 0;
        const bonus = Math.round(g.points * acc * 0.5);
        onFinish({
            value: g.points + bonus,
            stats: [
                { label: 'Hits', value: g.hits },
                { label: 'Misses', value: g.misses },
                { label: 'Expired', value: g.expired },
                { label: 'Accuracy', value: clicks ? pct(acc) : '—' },
                { label: 'Best combo', value: g.bestCombo },
                { label: 'Avg. reaction', value: g.hits ? ms(g.reaction / g.hits) : '—' },
                { label: 'Base points', value: num(g.points) },
                { label: 'Accuracy bonus', value: `+${num(bonus)}` },
            ],
        });
    }

    useFrame((now) => {
        const g = s.current;
        if (g.done || !size.w) return;
        if (g.start == null) {
            g.start = now;
            g.nextSpawn = now;
        }
        g.now = now;
        if (now - g.start >= duration) return finish();

        while (now >= g.nextSpawn) {
            const p = placeApart(size.w, size.h, baseR, g.targets, 6);
            g.targets.push({ id: g.nextId++, x: p.x, y: p.y, born: g.nextSpawn });
            g.nextSpawn += pace.every;
        }
        const alive = g.targets.filter((t) => now - t.born < pace.life);
        if (alive.length !== g.targets.length) {
            g.expired += g.targets.length - alive.length;
            g.combo = 0;
            g.targets = alive;
        }
        force();
    });

    function onPointerDown(e) {
        const g = s.current;
        if (e.button !== 0 || g.done || g.start == null) return;
        const p = localPoint(e, arenaRef.current);
        const now = performance.now();
        const hit = pickTarget(g.targets, p, (t) => radiusOf(t, now));
        if (hit) {
            g.targets = g.targets.filter((t) => t !== hit);
            g.hits++;
            g.combo++;
            g.bestCombo = Math.max(g.bestCombo, g.combo);
            g.points += Math.round(pts * comboMultiplier(g.combo));
            g.reaction += now - hit.born;
            sfx.hit();
            addFx(hit.x, hit.y, 'hit');
        } else {
            g.misses++;
            g.combo = 0;
            g.points = Math.max(0, g.points - MISS_PENALTY);
            sfx.miss();
            addFx(p.x, p.y, 'miss');
        }
    }

    const g = s.current;
    const clicks = g.hits + g.misses;
    const mult = comboMultiplier(g.combo);
    const hud = [
        { label: 'Time', value: secs(g.start == null ? duration : duration - (g.now - g.start)) },
        { label: 'Score', value: num(g.points) },
        { label: 'Combo', value: `${g.combo}  ×${mult}`, tone: mult > 1 ? 'accent' : undefined },
        { label: 'Accuracy', value: clicks ? pct(g.hits / clicks) : '—' },
    ];

    return (
        <Stage hud={hud} arenaRef={arenaRef} onPointerDown={onPointerDown}>
            {g.targets.map((t) => (
                <TargetDisc key={t.id} x={t.x} y={t.y} r={radiusOf(t, g.now)} />
            ))}
            <FxLayer items={fx} />
        </Stage>
    );
}
