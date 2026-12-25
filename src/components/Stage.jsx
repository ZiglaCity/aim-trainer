import { usePrefs } from '../lib/prefs';

/** Heads-up stats row shown above the arena. */
export function Hud({ items = [] }) {
    return (
        <div className="hud" role="status" aria-live="off">
            {items.map((it) => (
                <div key={it.label} className={`hud-item ${it.tone ? `tone-${it.tone}` : ''}`}>
                    <span className="hud-label">{it.label}</span>
                    <span className="hud-value">{it.value}</span>
                </div>
            ))}
        </div>
    );
}

/** Layout for an active game: HUD on top, arena filling the rest. */
export function Stage({ hud, arenaRef, children, className = '', crosshair = true, ...handlers }) {
    const { cursor } = usePrefs();
    return (
        <div className="stage">
            <Hud items={hud} />
            <div
                ref={arenaRef}
                className={`arena ${className}`}
                style={crosshair ? { cursor } : undefined}
                onContextMenu={(e) => e.preventDefault()}
                {...handlers}
            >
                {children}
            </div>
        </div>
    );
}

/** Concentric-ring target. Purely visual — games do their own hit testing. */
export function TargetDisc({ x, y, r, className = '' }) {
    const d = Math.max(0, r * 2);
    return (
        <div
            className={`target ${className}`}
            style={{ width: d, height: d, transform: `translate(${x - r}px, ${y - r}px)` }}
        />
    );
}

export function FxLayer({ items }) {
    return items.map((f) => <span key={f.id} className={`fx fx-${f.kind}`} style={{ left: f.x, top: f.y }} />);
}
