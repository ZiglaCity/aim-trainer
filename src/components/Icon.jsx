const PATHS = {
    back: <path d="M19 12H5M11 6l-6 6 6 6" />,
    settings: (
        <>
            <path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11M21 18h-1" />
            <circle cx="16" cy="6" r="2.2" />
            <circle cx="10" cy="12" r="2.2" />
            <circle cx="18" cy="18" r="2.2" />
        </>
    ),
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </>
    ),
    moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
    volume: (
        <>
            <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4z" />
            <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
        </>
    ),
    mute: (
        <>
            <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4z" />
            <path d="M16 9.5l5 5M21 9.5l-5 5" />
        </>
    ),
    play: <path d="M8 5.5l11 6.5-11 6.5z" />,
    replay: (
        <>
            <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
            <path d="M4 4.5V9h4.5" />
        </>
    ),
    trophy: (
        <>
            <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" />
            <path d="M8 6H5.5a2.5 2.5 0 0 0 2.6 4M16 6h2.5a2.5 2.5 0 0 1-2.6 4M12 13v4M8.5 20h7M10 17h4" />
        </>
    ),
    close: <path d="M6 6l12 12M18 6L6 18" />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    // Game icons
    precision: (
        <>
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="5" />
            <circle cx="12" cy="12" r="1" fill="currentColor" />
        </>
    ),
    flick: (
        <>
            <circle cx="12" cy="12" r="6.5" />
            <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" />
        </>
    ),
    tracking: (
        <>
            <circle cx="15" cy="12" r="5" />
            <circle cx="15" cy="12" r="1" fill="currentColor" />
            <path d="M2.5 9h4.5M2 12h5M2.5 15h4.5" />
        </>
    ),
    clicks: (
        <>
            <rect x="6.5" y="3" width="11" height="18" rx="5.5" />
            <path d="M12 3v6.5M6.5 9.5h11" />
        </>
    ),
    reaction: <path d="M13 2.5L5 13.5h6l-1 8 8-11h-6l1-8z" />,
    skeet: (
        <>
            <ellipse cx="12" cy="14.5" rx="9" ry="4" />
            <ellipse cx="12" cy="13.8" rx="3.2" ry="1.3" />
            <path d="M12 3.5v3.5M6.5 5l1.6 2.6M17.5 5l-1.6 2.6" />
        </>
    ),
    sequence: (
        <>
            <circle cx="6" cy="7" r="3" />
            <circle cx="18" cy="7" r="3" />
            <circle cx="12" cy="17.5" r="3" />
            <path d="M9 7h6M16.3 9.6l-2.7 5.3" />
        </>
    ),
};

export default function Icon({ name, size = 20, strokeWidth = 1.8, className = '' }) {
    return (
        <svg
            className={`icon ${className}`}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {PATHS[name]}
        </svg>
    );
}
