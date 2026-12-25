import { useRef } from 'react';
import { Stage, TargetDisc } from '../components/Stage';
import { useElementSize, useForceUpdate, useFrame } from '../lib/hooks';
import { dist, localPoint, rand } from '../lib/geometry';
import { pct, secs } from '../lib/format';

const SPEEDS = { slow: 170, normal: 270, fast: 390 }; // px per second
const SIZES = { large: 44, medium: 33, small: 24 };

export default function Tracking({ config, onFinish }) {
    const arenaRef = useRef(null);
    const size = useElementSize(arenaRef);
    const force = useForceUpdate();
    const r = SIZES[config.size];
    const speed = SPEEDS[config.speed];
    const duration = config.duration * 1000;

    const s = useRef(null);
    if (!s.current) {
        s.current = {
            start: null, now: 0, done: false, x: 0, y: 0, angle: 0, turn: 0, nextTurn: 0,
            cursor: null, locked: false, onTime: 0, streak: 0, bestStreak: 0, locks: 0,
        };
    }

    function finish() {
        const g = s.current;
        g.done = true;
        const ratio = g.onTime / config.duration;
        onFinish({
            value: Math.round(ratio * 1000) / 10,
            stats: [
                { label: 'On target', value: pct(ratio) },
                { label: 'Time on target', value: `${g.onTime.toFixed(1)}s` },
                { label: 'Longest lock', value: `${g.bestStreak.toFixed(2)}s` },
                { label: 'Re-acquired', value: `${Math.max(0, g.locks - 1)}×` },
            ],
        });
    }

    useFrame((now, dt) => {
        const g = s.current;
        if (g.done || !size.w) return;
        const { w, h } = size;
        if (g.start == null) {
            g.start = now;
            g.x = w / 2;
            g.y = h / 2;
            g.angle = rand(0, Math.PI * 2);
            g.nextTurn = now + 500;
        }
        g.now = now;
        if (now - g.start >= duration) return finish();

        // Wander: smooth curving with occasional sharp direction changes.
        if (now >= g.nextTurn) {
            g.turn = rand(-3.2, 3.2);
            if (Math.random() < 0.18) g.angle += (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 1.2) * Math.PI;
            g.nextTurn = now + rand(350, 1200);
        }
        g.angle += g.turn * dt;
        const v = speed * (0.85 + 0.3 * Math.sin(now / 650));
        g.x += Math.cos(g.angle) * v * dt;
        g.y += Math.sin(g.angle) * v * dt;
        // Bounce off the walls.
        if (g.x < r) { g.x = r; g.angle = Math.PI - g.angle; }
        if (g.x > w - r) { g.x = w - r; g.angle = Math.PI - g.angle; }
        if (g.y < r) { g.y = r; g.angle = -g.angle; }
        if (g.y > h - r) { g.y = h - r; g.angle = -g.angle; }

        const locked = !!g.cursor && dist(g.cursor, g) <= r;
        if (locked && !g.locked) g.locks++;
        g.locked = locked;
        if (locked) {
            g.onTime += dt;
            g.streak += dt;
            g.bestStreak = Math.max(g.bestStreak, g.streak);
        } else {
            g.streak = 0;
        }
        force();
    });

    const track = (e) => {
        s.current.cursor = localPoint(e, arenaRef.current);
    };

    const g = s.current;
    const elapsed = g.start == null ? 0 : (g.now - g.start) / 1000;
    const hud = [
        { label: 'Time', value: secs(g.start == null ? duration : duration - (g.now - g.start)) },
        { label: 'On target', value: elapsed > 0 ? pct(g.onTime / elapsed) : '—' },
        { label: 'Lock', value: `${g.streak.toFixed(1)}s`, tone: g.locked ? 'good' : undefined },
        { label: 'Longest', value: `${g.bestStreak.toFixed(1)}s` },
    ];

    return (
        <Stage
            hud={hud}
            arenaRef={arenaRef}
            onPointerMove={track}
            onPointerDown={track}
            onPointerLeave={() => (s.current.cursor = null)}
        >
            {g.start != null && <TargetDisc x={g.x} y={g.y} r={r} className={g.locked ? 'locked' : 'unlocked'} />}
            {!g.cursor && g.start != null && <div className="arena-hint">Move your cursor onto the target</div>}
        </Stage>
    );
}
