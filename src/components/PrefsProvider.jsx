import { useEffect, useMemo, useState } from 'react';
import { CURSORS, PrefsContext, TARGET_COLORS, loadPrefs, savePrefs } from '../lib/prefs';
import { setSoundEnabled } from '../lib/sound';

export default function PrefsProvider({ children }) {
    const [prefs, setPrefs] = useState(loadPrefs);

    useEffect(() => {
        savePrefs(prefs);
        const root = document.documentElement;
        root.dataset.theme = prefs.theme;
        root.style.setProperty('--target', (TARGET_COLORS[prefs.targetColor] ?? TARGET_COLORS.red).value);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', prefs.theme === 'light' ? '#f6f7fb' : '#0b0e14');
        setSoundEnabled(prefs.sound);
    }, [prefs]);

    const value = useMemo(
        () => ({
            prefs,
            update: (patch) => setPrefs((p) => ({ ...p, ...patch })),
            cursor: (CURSORS[prefs.cursor] ?? CURSORS.crosshair).css,
        }),
        [prefs]
    );

    return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
