import { createContext, useContext } from 'react';

const KEY = 'zat:prefs:v1';

export const TARGET_COLORS = {
    red: { label: 'Red', value: '#ff4d4d' },
    cyan: { label: 'Cyan', value: '#22c3ee' },
    lime: { label: 'Lime', value: '#7ccf1c' },
    amber: { label: 'Amber', value: '#f5a30b' },
    violet: { label: 'Violet', value: '#8b6cf6' },
};

const svg = (inner) =>
    `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>${inner}</svg>`;
const toCursor = (inner) => `url("data:image/svg+xml,${encodeURIComponent(svg(inner))}") 16 16, crosshair`;
const cross = (stroke, width, opacity = 1) =>
    `<path d='M16 5v7M16 20v7M5 16h7M20 16h7' stroke='${stroke}' stroke-width='${width}' stroke-opacity='${opacity}' stroke-linecap='round'/>`;

export const CURSORS = {
    crosshair: {
        label: 'Crosshair',
        css: toCursor(
            cross('black', 4, 0.5) +
                cross('white', 2) +
                `<circle cx='16' cy='16' r='1.8' fill='white' stroke='black' stroke-opacity='.5'/>`
        ),
    },
    dot: {
        label: 'Dot',
        css: toCursor(`<circle cx='16' cy='16' r='3.5' fill='white' stroke='black' stroke-opacity='.55' stroke-width='2'/>`),
    },
    system: { label: 'System', css: 'default' },
};

const prefersLight = () => window.matchMedia?.('(prefers-color-scheme: light)').matches;

export const DEFAULT_PREFS = {
    theme: prefersLight() ? 'light' : 'dark',
    sound: true,
    cursor: 'crosshair',
    targetColor: 'red',
};

export function loadPrefs() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY)) || {};
        return { ...DEFAULT_PREFS, ...saved };
    } catch {
        return DEFAULT_PREFS;
    }
}

export function savePrefs(prefs) {
    try {
        localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
        // ignore
    }
}

export const PrefsContext = createContext(null);
export const usePrefs = () => useContext(PrefsContext);
