import { useRef } from 'react';
import { FxLayer, Stage } from '../components/Stage';
import { useElementSize, useForceUpdate, useFrame, useFx } from '../lib/hooks';
import { localPoint, pickTarget, rand } from '../lib/geometry';
import { num, pct } from '../lib/format';
import { sfx } from '../lib/sound';

const LIVES = 3;
const DIFFICULTY = {
    casual: { speed: 0.82, every: 1500, min: 720, mine: 0.1 },
    standard: { speed: 1, every: 1250, min: 540, mine: 0.16 },
    expert: { speed: 1.2, every: 1020, min: 400, mine: 0.22 },
};
const KINDS = {
    disc: { r: 27, pts: 10 },
    gold: { r: 18, pts: 30 },
    mine: { r: 23, pts: 0 },
};
const streakMultiplier = (streak) => Math.min(4, 1 + Math.floor(streak / 5));

export default function Skeet({ config, onFinish }) {
    const arenaRef = useRef(null);
    const size = useElementSize(arenaRef);
    const force = useForceUpdate();
    const [fx, addFx] = useFx();
    const diff = DIFFICULTY[config.difficulty];

    const s = useRef(null);
    if (!s.current) {
        s.current = {
            items: [], nextId: 1, start: null, now: 0, nextLaunch: 0, done: false, lives: LIVES,
            score: 0, hits: 0, gold: 0, misses: 0, escaped: 0, mines: 0, streak: 0, bestStreak: 0, hurtUntil: 0,
        };
    }

    function finish() {
        const g = s.current;
        g.done = true;
        const shots = g.hits + g.misses + g.mines;
        const survived = (g.now - g.start) / 1000;
        onFinish({
            value: g.score,
            stats: [
                { label: 'Discs hit', value: g.hits },
                { label: 'Gold discs', value: g.gold },
                { label: 'Escaped', value: g.escaped },
                { label: 'Mines hit', value: g.mines },
                { label: 'Accuracy', value: shots ? pct(g.hits / shots) : '—' },
                { label: 'Best streak', value: g.bestStreak },
                { label: 'Survived', value: `${Math.floor(survived / 60)}:${String(Math.floor(survived % 60)).padStart(2, '0')}` },
            ],
        });
    }

    function loseLife(now) {
        const g = s.current;
        g.lives--;
        g.streak = 0;
        g.hurtUntil = now + 350;
        if (g.lives <= 0) finish();
    }

    function launch(now) {
        const g = s.current;
        const { w, h } = size;
        const roll = Math.random();
        const kind = roll < diff.mine ? 'mine' : roll < diff.mine + 0.1 ? 'gold' : 'disc';
        const { r } = KINDS[kind];
        const gravity = 1.6 * h;
        const x0 = w * rand(0.1, 0.9);
        const y0 = h + r;
        const apex = h * rand(0.12, 0.5);
        const vy = -Math.sqrt(2 * gravity * (y0 - apex));
        const flight = (2 * -vy) / gravity;
        const vx = (w * rand(0.1, 0.9) - x0) / flight;
        g.items.push({ id: g.nextId++, kind, r, x: x0, y: y0, vx, vy, gravity, spin: rand(-360, 360), rot: 0, born: now });
    }

    useFrame((now, dt) => {
        const g = s.current;
        if (g.done || !size.w) return;
        if (g.start == null) {
            g.start = now;
            g.nextLaunch = now + 300;
        }
        g.now = now;
        const t = (now - g.start) / 1000;

        if (now >= g.nextLaunch) {
            let volley = 1;
            if (t > 20 && Math.random() < 0.35) volley++;
            if (t > 45 && Math.random() < 0.25) volley++;
            for (let i = 0; i < volley; i++) launch(now);
            const interval = Math.max(diff.min, diff.every - t * 12);
            g.nextLaunch = now + interval * rand(0.75, 1.25);
        }

        const step = dt * diff.speed;
        const kept = [];
        for (const it of g.items) {
            it.vy += it.gravity * step;
            it.x += it.vx * step;
            it.y += it.vy * step;
            it.rot += it.spin * step;
            if (it.vy > 0 && it.y > size.h + it.r + 4) {
                if (it.kind !== 'mine') {
                    g.escaped++;
                    sfx.bad();
                    loseLife(now);
                    if (g.done) return;
                }
            } else {
                kept.push(it);
            }
        }
        g.items = kept;
        force();
    });

    function onPointerDown(e) {
        const g = s.current;
        if (e.button !== 0 || g.done || g.start == null) return;
        const p = localPoint(e, arenaRef.current);
        const now = performance.now();
        // Moving targets get a little extra hitbox; mines don't.
        const hit = pickTarget(g.items, p, (it) => (it.kind === 'mine' ? it.r : it.r * 1.12));
        if (!hit) {
            g.misses++;
            g.streak = 0;
            sfx.miss();
            addFx(p.x, p.y, 'miss');
            return;
        }
        g.items = g.items.filter((it) => it !== hit);
        if (hit.kind === 'mine') {
            g.mines++;
            sfx.bad();
            addFx(hit.x, hit.y, 'boom');
            loseLife(now);
            return;
        }
        g.hits++;
        if (hit.kind === 'gold') g.gold++;
        g.streak++;
        g.bestStreak = Math.max(g.bestStreak, g.streak);
        g.score += KINDS[hit.kind].pts * streakMultiplier(g.streak);
        hit.kind === 'gold' ? sfx.bonus() : sfx.hit();
        addFx(hit.x, hit.y, hit.kind === 'gold' ? 'gold' : 'shatter');
    }

    const g = s.current;
    const mult = streakMultiplier(g.streak);
    const hud = [
        { label: 'Score', value: num(g.score) },
        {
            label: 'Lives',
            value: (
                <span className="lives" aria-label={`${g.lives} of ${LIVES} lives`}>
                    {Array.from({ length: LIVES }, (_, i) => (
                        <span key={i} className={`life ${i < g.lives ? 'on' : ''}`} />
                    ))}
                </span>
            ),
            tone: g.lives === 1 ? 'bad' : undefined,
        },
        { label: 'Streak', value: `${g.streak}  ×${mult}`, tone: mult > 1 ? 'accent' : undefined },
    ];

    return (
        <Stage
            hud={hud}
            arenaRef={arenaRef}
            className={`skeet-arena ${g.now < g.hurtUntil ? 'hurt' : ''}`}
            onPointerDown={onPointerDown}
        >
            {g.items.map((it) => (
                <div
                    key={it.id}
                    className={`skeet skeet-${it.kind}`}
                    style={{
                        width: it.r * 2,
                        height: it.r * 2,
                        transform: `translate(${it.x - it.r}px, ${it.y - it.r}px) rotate(${it.rot}deg)`,
                    }}
                />
            ))}
            <FxLayer items={fx} />
        </Stage>
    );
}
