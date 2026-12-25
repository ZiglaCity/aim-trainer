import Icon from './Icon';

export function Segmented({ value, onChange, choices, label }) {
    return (
        <div className="segmented" role="radiogroup" aria-label={label}>
            {choices.map((c) => (
                <button
                    key={String(c.value)}
                    type="button"
                    role="radio"
                    aria-checked={c.value === value}
                    className={c.value === value ? 'active' : ''}
                    onClick={() => onChange(c.value)}
                >
                    {c.label}
                </button>
            ))}
        </div>
    );
}

export function IconButton({ icon, label, onClick, active = false }) {
    return (
        <button type="button" className={`btn-icon ${active ? 'active' : ''}`} onClick={onClick} aria-label={label} title={label}>
            <Icon name={icon} />
        </button>
    );
}

export function BrandMark({ size = 28 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="brand-mark">
            <circle cx="16" cy="16" r="14" fill="var(--accent)" />
            <circle cx="16" cy="16" r="9.5" fill="var(--bg)" />
            <circle cx="16" cy="16" r="5.5" fill="var(--accent)" />
            <circle cx="16" cy="16" r="2" fill="var(--bg)" />
        </svg>
    );
}
