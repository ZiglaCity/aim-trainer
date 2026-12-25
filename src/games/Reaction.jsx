import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Stage } from '../components/Stage';
import Icon from '../components/Icon';
import { ms } from '../lib/format';
import { rand } from '../lib/geometry';
import { sfx } from '../lib/sound';

const RANKS = [
    { max: 180, label: 'Lightning' },
    { max: 220, label: 'Excellent' },
    { max: 270, label: 'Great' },
    { max: 330, label: 'Average' },
    { max: Infinity, label: 'Keep practicing' },
];
const rankFor = (avg) => RANKS.find((r) => avg < r.max).label;

function RoundBars({ times }) {
    const max = Math.max(...times);
    const best = Math.min(...times);
    return (
        <div className="chart">
            <div className="chart-title">Each round</div>
            <div className="bars" style={{ '--n': times.length }}>
                {times.map((t, i) => (
                    <div key={i} className="bar" title={`Round ${i + 1}: ${ms(t)}`}>
                        <span className={`bar-fill ${t === best ? 'is-best' : ''}`} style={{ height: `${(t / max) * 100}%` }} />
                        <span className="bar-value">{Math.round(t)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

const COPY = {
    wait: { icon: 'reaction', title: 'Wait for green…', sub: 'Click as soon as the screen turns green.' },
    go: { icon: 'reaction', title: 'Click!', sub: '' },
    early: { icon: 'close', title: 'Too soon', sub: 'You clicked before it turned green. Click to try this round again.' },
};

export default function Reaction({ config, onFinish }) {
    const [phase, setPhase] = useState('wait'); // wait | go | shown | early
    const [times, setTimes] = useState([]);
    const [falseStarts, setFalseStarts] = useState(0);
    const goAt = useRef(0);
    const timer = useRef(0);

    // Arm the next "go" after a random delay.
    useEffect(() => {
        if (phase !== 'wait') return;
        timer.current = setTimeout(() => setPhase('go'), rand(1300, 3800));
        return () => clearTimeout(timer.current);
    }, [phase]);

    // Timestamp right after the green screen is committed to the DOM.
    useLayoutEffect(() => {
        if (phase === 'go') goAt.current = performance.now();
    }, [phase]);

    function onPointerDown(e) {
        if (e.button !== 0) return;
        if (phase === 'wait') {
            clearTimeout(timer.current);
            setFalseStarts((n) => n + 1);
            setPhase('early');
            sfx.bad();
        } else if (phase === 'go') {
            const rt = performance.now() - goAt.current;
            const next = [...times, rt];
            sfx.hit();
            if (next.length >= config.rounds) {
                const avg = next.reduce((a, b) => a + b, 0) / next.length;
                const sorted = [...next].sort((a, b) => a - b);
                onFinish({
                    value: Math.round(avg),
                    rank: rankFor(avg),
                    stats: [
                        { label: 'Average', value: ms(avg) },
                        { label: 'Fastest', value: ms(sorted[0]) },
                        { label: 'Slowest', value: ms(sorted[sorted.length - 1]) },
                        { label: 'Median', value: ms(sorted[Math.floor(sorted.length / 2)]) },
                        { label: 'False starts', value: falseStarts },
                    ],
                    extra: <RoundBars times={next} />,
                });
                return;
            }
            setTimes(next);
            setPhase('shown');
        } else {
            setPhase('wait');
        }
    }

    const last = times[times.length - 1];
    const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
    const copy =
        phase === 'shown'
            ? { icon: 'replay', title: ms(last), sub: 'Click to start the next round.' }
            : COPY[phase];
    const hud = [
        { label: 'Round', value: `${Math.min(times.length + 1, config.rounds)} / ${config.rounds}` },
        { label: 'Last', value: last ? ms(last) : '—' },
        { label: 'Average', value: avg ? ms(avg) : '—' },
        { label: 'False starts', value: falseStarts, tone: falseStarts ? 'warn' : undefined },
    ];

    return (
        <Stage hud={hud} className={`reaction reaction-${phase}`} crosshair={false} onPointerDown={onPointerDown}>
            <div className="reaction-center">
                <Icon name={copy.icon} size={44} strokeWidth={1.6} />
                <div className="reaction-title">{copy.title}</div>
                {copy.sub && <div className="reaction-sub">{copy.sub}</div>}
            </div>
        </Stage>
    );
}
