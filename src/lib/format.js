export const pct = (x) => `${Math.round(x * 100)}%`;
export const ms = (x) => `${Math.round(x)} ms`;
export const secs = (msValue, digits = 1) => `${(Math.max(0, msValue) / 1000).toFixed(digits)}s`;
export const num = (x) => Math.round(x).toLocaleString();

export function timeAgo(at) {
    const s = Math.round((Date.now() - at) / 1000);
    if (s < 45) return 'just now';
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} h ago`;
    const d = Math.round(h / 24);
    return d === 1 ? 'yesterday' : `${d} days ago`;
}
