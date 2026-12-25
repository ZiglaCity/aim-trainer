import { useEffect, useState } from 'react';
import { CURSORS, TARGET_COLORS, usePrefs } from '../lib/prefs';
import { resetAll } from '../lib/storage';
import { Segmented } from './Controls';
import Icon from './Icon';

export default function SettingsPanel({ open, onClose, onReset }) {
    const { prefs, update } = usePrefs();
    const [confirming, setConfirming] = useState(false);

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    useEffect(() => {
        if (!open) setConfirming(false);
    }, [open]);

    function reset() {
        if (!confirming) return setConfirming(true);
        resetAll();
        setConfirming(false);
        onReset?.();
    }

    return (
        <div className={`drawer-root ${open ? 'open' : ''}`} aria-hidden={!open}>
            <div className="drawer-scrim" onClick={onClose} />
            <aside className="drawer" role="dialog" aria-modal="true" aria-label="Settings">
                <header className="drawer-head">
                    <h2>Settings</h2>
                    <button type="button" className="btn-icon" onClick={onClose} aria-label="Close settings">
                        <Icon name="close" />
                    </button>
                </header>

                <section className="setting">
                    <div className="setting-label">Theme</div>
                    <Segmented
                        label="Theme"
                        value={prefs.theme}
                        onChange={(theme) => update({ theme })}
                        choices={[
                            { value: 'dark', label: 'Dark' },
                            { value: 'light', label: 'Light' },
                        ]}
                    />
                </section>

                <section className="setting">
                    <div className="setting-label">Sound effects</div>
                    <Segmented
                        label="Sound effects"
                        value={prefs.sound}
                        onChange={(sound) => update({ sound })}
                        choices={[
                            { value: true, label: 'On' },
                            { value: false, label: 'Off' },
                        ]}
                    />
                </section>

                <section className="setting">
                    <div className="setting-label">Cursor in arena</div>
                    <Segmented
                        label="Cursor"
                        value={prefs.cursor}
                        onChange={(cursor) => update({ cursor })}
                        choices={Object.entries(CURSORS).map(([value, c]) => ({ value, label: c.label }))}
                    />
                </section>

                <section className="setting">
                    <div className="setting-label">Target colour</div>
                    <div className="swatches" role="radiogroup" aria-label="Target colour">
                        {Object.entries(TARGET_COLORS).map(([key, c]) => (
                            <button
                                key={key}
                                type="button"
                                role="radio"
                                aria-checked={prefs.targetColor === key}
                                aria-label={c.label}
                                title={c.label}
                                className={`swatch ${prefs.targetColor === key ? 'active' : ''}`}
                                style={{ '--swatch': c.value }}
                                onClick={() => update({ targetColor: key })}
                            />
                        ))}
                    </div>
                    <div className="target-preview" aria-hidden="true">
                        <div className="target" style={{ width: 56, height: 56, position: 'static' }} />
                    </div>
                </section>

                <section className="setting setting-danger">
                    <div className="setting-label">Your data</div>
                    <p className="setting-help">Personal bests and history are stored only in this browser.</p>
                    <button type="button" className={`btn ${confirming ? 'btn-danger' : 'btn-secondary'}`} onClick={reset}>
                        {confirming ? 'Click again to erase all stats' : 'Reset stats'}
                    </button>
                </section>
            </aside>
        </div>
    );
}
