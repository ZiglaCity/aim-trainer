import { useRef } from 'react';
import { FxLayer, Stage } from '../components/Stage';
import { useForceUpdate, useFrame, useFx } from '../lib/hooks';
import { localPoint } from '../lib/geometry';
import { secs } from '../lib/format';
import { sfx } from '../lib/sound';

const RANKS = [
    { min: 12, label: 'Inhuman' },
    { min: 10, label: 'Blazing' },
    { min: 8, label: 'Fast' },
    { min: 6, label: 'Quick' },
    { min: 4, label: 'Steady' },
    { min: 0, label: 'Warming up' },
];
const cpsRank = (cps) => RANKS.find((r) => cps >= r.min).label;

function PerSecondBars({ buckets }) {
    const max = Math.max(1, ...buckets);
    return (
        <div className="chart">
            <div className="chart-title">Clicks per second</div>
            <div className="bars" style={{ '--n': buckets.length }}>
                {buckets.map((b, i) => (
                    <div key={i} className="bar" title={`Second ${i + 1}: ${b} clicks`}>
                        <span className="bar-fill" style={{ height: `${(b / max) * 100}%` }} />
                        {buckets.length <= 12 && <span className="bar-value">{b}</span>}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function ClickSpeed({ config, onFinish }) {
    const arenaRef = useRef(null);
    const force = useForceUpdate();
    const [fx, addFx] = useFx(20);
    const duration = config.duration * 1000;
    const s = useRef(null);
    if (!s.current) s.current = { start: null, now: 0, clicks: [], done: false };

    function finish() {
        const g = s.current;
        g.done = true;
        const n = g.clicks.length;
        const cps = n / config.duration;
        const buckets = Array.from({ length: Math.ceil(config.duration) }, () => 0);
        for (const t of g.clicks) buckets[Math.min(buckets.length - 1, Math.floor(t / 1000))]++;
        const stats = [
            { label: 'Clicks', value: n },
            { label: 'Duration', value: `${config.duration}s` },
            { label: 'Rank', value: cpsRank(cps) },
        ];
        if (buckets.length > 1) stats.push({ label: 'Peak second', value: `${Math.max(...buckets)} clicks` });
        onFinish({
            value: Math.round(cps * 100) / 100,
            rank: cpsRank(cps),
            stats,
            extra: buckets.length >= 5 ? <PerSecondBars buckets={buckets} /> : null,
        });
    }

    useFrame((now) => {
        const g = s.current;
        if (g.done || g.start == null) return;
        g.now = now;
        if (now - g.start >= duration) return finish();
        force();
    });

    function onPointerDown(e) {
        const g = s.current;
        if (e.button !== 0 || g.done) return;
        const now = performance.now();
        if (g.start == null) {
            g.start = now;
            g.now = now;
        }
        if (now - g.start >= duration) return;
        g.clicks.push(now - g.start);
        const p = localPoint(e, arenaRef.current);
        addFx(p.x, p.y, 'ripple');
        sfx.click();
        force();
    }

    const g = s.current;
    const started = g.start != null;
    const elapsed = started ? Math.min(duration, g.now - g.start) : 0;
    const liveCps = elapsed > 150 ? g.clicks.length / (elapsed / 1000) : 0;
    const hud = [
        { label: 'Time', value: secs(duration - elapsed, config.duration < 10 ? 2 : 1) },
        { label: 'Clicks', value: g.clicks.length },
        { label: 'CPS', value: liveCps.toFixed(2), tone: started ? 'accent' : undefined },
    ];

    return (
        <Stage hud={hud} arenaRef={arenaRef} className="clickpad" crosshair={false} onPointerDown={onPointerDown}>
            <div className="clickpad-progress" style={{ transform: `scaleX(${elapsed / duration})` }} />
            <div className="clickpad-center">
                {started ? (
                    <>
                        <div className="clickpad-count">{g.clicks.length}</div>
                        <div className="clickpad-sub">{liveCps.toFixed(2)} clicks per second</div>
                    </>
                ) : (
                    <>
                        <div className="clickpad-title">Click here to start</div>
                        <div className="clickpad-sub">The {config.duration}-second timer starts on your first click — and it counts.</div>
                    </>
                )}
            </div>
            <FxLayer items={fx} />
        </Stage>
    );
}
