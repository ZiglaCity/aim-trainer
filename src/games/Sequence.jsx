import { useRef } from 'react';
import { FxLayer, Stage } from '../components/Stage';
import { useElementSize, useForceUpdate, useFrame, useFx } from '../lib/hooks';
import { localPoint, pickTarget, placeApart } from '../lib/geometry';
import { ms, secs } from '../lib/format';
import { sfx } from '../lib/sound';

const SIZES = { large: 31, medium: 25, small: 19 };
const PENALTY = 1000; // ms added per wrong click

export default function Sequence({ config, onFinish }) {
    const arenaRef = useRef(null);
    const size = useElementSize(arenaRef);
    const force = useForceUpdate();
    const [fx, addFx] = useFx();
    const r = SIZES[config.size];
    const count = config.count;

    const s = useRef(null);
    if (!s.current) s.current = { nodes: null, next: 1, start: null, now: 0, done: false, mistakes: 0, wrong: null };

    useFrame((now) => {
        const g = s.current;
        if (g.done || !size.w) return;
        if (!g.nodes) {
            g.nodes = [];
            for (let n = 1; n <= count; n++) {
                const p = placeApart(size.w, size.h, r, g.nodes, 14, 200);
                g.nodes.push({ n, x: p.x, y: p.y, r });
            }
            g.start = now;
        }
        g.now = now;
        force();
    });

    function onPointerDown(e) {
        const g = s.current;
        if (e.button !== 0 || g.done || !g.nodes) return;
        const p = localPoint(e, arenaRef.current);
        const now = performance.now();
        const node = pickTarget(g.nodes, p, (it) => it.r);
        if (!node) return; // empty space is free
        if (node.n === g.next) {
            g.nodes = g.nodes.filter((it) => it !== node);
            g.next++;
            sfx.hit();
            addFx(node.x, node.y, 'hit');
            if (g.next > count) {
                g.done = true;
                const raw = now - g.start;
                const total = raw + g.mistakes * PENALTY;
                onFinish({
                    value: Math.round(total),
                    stats: [
                        { label: 'Final time', value: secs(total, 2) },
                        { label: 'Clean time', value: secs(raw, 2) },
                        { label: 'Wrong clicks', value: `${g.mistakes} (+${g.mistakes}s)` },
                        { label: 'Avg. per target', value: ms(raw / count) },
                    ],
                });
            }
        } else {
            g.mistakes++;
            g.wrong = { n: node.n, until: now + 400 };
            sfx.miss();
        }
    }

    const g = s.current;
    const elapsed = g.start == null ? 0 : g.now - g.start + g.mistakes * PENALTY;
    const hud = [
        { label: 'Time', value: secs(elapsed, 2) },
        { label: 'Next', value: Math.min(g.next, count), tone: 'accent' },
        { label: 'Left', value: count - g.next + 1 },
        { label: 'Penalties', value: g.mistakes ? `+${g.mistakes}s` : '0', tone: g.mistakes ? 'warn' : undefined },
    ];

    return (
        <Stage hud={hud} arenaRef={arenaRef} onPointerDown={onPointerDown}>
            {g.nodes?.map((it) => (
                <div
                    key={it.n}
                    className={`seq-node ${g.wrong?.n === it.n && g.now < g.wrong.until ? 'wrong' : ''}`}
                    style={{
                        width: r * 2,
                        height: r * 2,
                        fontSize: r * 0.78,
                        transform: `translate(${it.x - r}px, ${it.y - r}px)`,
                    }}
                >
                    {it.n}
                </div>
            ))}
            <FxLayer items={fx} />
        </Stage>
    );
}
