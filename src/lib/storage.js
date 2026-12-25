// Local persistence for personal bests, recent sessions and last-used settings.
const KEY = 'zat:data:v1';

function read() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
        return {};
    }
}

function write(data) {
    try {
        localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
        // Storage can be full or disabled (private mode); the app still works without it.
    }
}

export function configKey(config) {
    return Object.keys(config)
        .sort()
        .map((k) => `${k}=${config[k]}`)
        .join('&');
}

const bestKey = (gameId, config) => `${gameId}|${configKey(config)}`;

export function getBest(gameId, config) {
    return read().bests?.[bestKey(gameId, config)] ?? null;
}

export function recordResult(game, config, value) {
    const data = read();
    data.bests ||= {};
    data.history ||= [];

    const key = bestKey(game.id, config);
    const prev = data.bests[key] ?? null;
    const improved =
        prev == null || (game.better === 'lower' ? value < prev.value : value > prev.value);

    if (improved) data.bests[key] = { value, at: Date.now() };
    data.history.unshift({ id: game.id, config, value, at: Date.now() });
    data.history = data.history.slice(0, 100);
    write(data);

    return { isBest: improved, isFirst: prev == null, prev: prev?.value ?? null };
}

export function getHistory() {
    return read().history ?? [];
}

export function getSummary() {
    const data = read();
    const history = data.history ?? [];
    return {
        sessions: history.length,
        drills: new Set(history.map((h) => h.id)).size,
        bests: Object.keys(data.bests ?? {}).length,
    };
}

export function getLastConfig(game) {
    const defaults = Object.fromEntries(game.options.map((o) => [o.key, o.default]));
    const saved = read().lastConfig?.[game.id] ?? {};
    // Only keep saved values that are still valid choices.
    for (const opt of game.options) {
        if (opt.choices.some((c) => c.value === saved[opt.key])) defaults[opt.key] = saved[opt.key];
    }
    return defaults;
}

export function saveLastConfig(gameId, config) {
    const data = read();
    data.lastConfig ||= {};
    data.lastConfig[gameId] = config;
    write(data);
}

export function resetAll() {
    const data = read();
    write({ lastConfig: data.lastConfig });
}
