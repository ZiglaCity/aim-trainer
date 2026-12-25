import { useCallback, useEffect, useState } from 'react';
import { describeConfig } from '../games/registry';
import { getBest, getLastConfig, recordResult, saveLastConfig } from '../lib/storage';
import { sfx } from '../lib/sound';
import { IconButton, Segmented } from './Controls';
import { Hud } from './Stage';
import Icon from './Icon';

function SetupPanel({ game, config, setConfig, onStart }) {
    const best = getBest(game.id, config);
    return (
        <div className="panel setup">
            <div className="panel-head">
                <span className="panel-icon">
                    <Icon name={game.icon} size={26} />
                </span>
                <div>
                    <h1>{game.title}</h1>
                    <p>{game.tagline}</p>
                </div>
            </div>

            <ol className="how">
                {game.how.map((line) => (
                    <li key={line}>{line}</li>
                ))}
            </ol>

            <div className="options">
                {game.options.map((opt) => (
                    <div key={opt.key} className="option">
                        <span className="option-label">{opt.label}</span>
                        <Segmented
                            label={opt.label}
                            value={config[opt.key]}
                            choices={opt.choices}
                            onChange={(v) => setConfig((c) => ({ ...c, [opt.key]: v }))}
                        />
                    </div>
                ))}
            </div>

            <div className="panel-foot">
                <div className="best-line">
                    <Icon name="trophy" size={16} />
                    {best ? (
                        <>
                            Personal best <strong>{game.format(best.value)}</strong>
                        </>
                    ) : (
                        'No personal best for these settings yet'
                    )}
                </div>
                <button type="button" className="btn btn-primary btn-lg" onClick={onStart} autoFocus>
                    <Icon name="play" size={16} strokeWidth={2.2} /> Start
                </button>
            </div>
            <p className="kbd-hint">
                <kbd>Enter</kbd> to start · <kbd>Esc</kbd> to go back
            </p>
        </div>
    );
}

function ResultsPanel({ game, result, onAgain, onSetup, onExit }) {
    let badge;
    if (result.isFirst) badge = <span className="badge badge-neutral">First result recorded</span>;
    else if (result.isBest)
        badge = (
            <span className="badge badge-best">
                <Icon name="trophy" size={14} /> New personal best (previous {game.format(result.prev)})
            </span>
        );
    else badge = <span className="badge badge-neutral">Personal best {game.format(result.prev)}</span>;

    return (
        <div className="panel results">
            <div className="result-hero">
                <div className="result-label">{game.metric}</div>
                <div className="result-value">{game.format(result.value)}</div>
                <div className="result-badges">
                    {result.rank && <span className="badge badge-accent">{result.rank}</span>}
                    {badge}
                </div>
            </div>
            <dl className="stat-grid">
                {result.stats.map((st) => (
                    <div key={st.label} className="stat">
                        <dt>{st.label}</dt>
                        <dd>{st.value}</dd>
                    </div>
                ))}
            </dl>
            {result.extra}
            <div className="panel-actions">
                <button type="button" className="btn btn-ghost" onClick={onExit}>
                    All drills
                </button>
                <button type="button" className="btn btn-secondary" onClick={onSetup}>
                    Change settings
                </button>
                <button type="button" className="btn btn-primary" onClick={onAgain} autoFocus>
                    <Icon name="replay" size={16} strokeWidth={2.2} /> Play again
                </button>
            </div>
            <p className="kbd-hint">
                <kbd>Enter</kbd> or <kbd>R</kbd> to play again · <kbd>Esc</kbd> for settings
            </p>
        </div>
    );
}

export default function GameScreen({ game, onExit, onOpenSettings, settingsOpen }) {
    const [config, setConfig] = useState(() => getLastConfig(game));
    const [phase, setPhase] = useState('setup'); // setup | countdown | playing | results
    const [run, setRun] = useState(0);
    const [count, setCount] = useState(3);
    const [result, setResult] = useState(null);

    const start = useCallback(() => {
        saveLastConfig(game.id, config);
        setRun((r) => r + 1);
        if (game.countdown) {
            setCount(3);
            setPhase('countdown');
        } else {
            setPhase('playing');
        }
    }, [game, config]);

    const finish = useCallback(
        (res) => {
            const record = recordResult(game, config, res.value);
            if (record.isBest && !record.isFirst) sfx.best();
            else sfx.finish();
            setResult({ ...res, ...record });
            setPhase('results');
        },
        [game, config]
    );

    useEffect(() => {
        if (phase !== 'countdown') return;
        if (count === 0) {
            sfx.go();
            setPhase('playing');
            return;
        }
        sfx.tick();
        const t = setTimeout(() => setCount((c) => c - 1), 650);
        return () => clearTimeout(t);
    }, [phase, count]);

    useEffect(() => {
        const onKey = (e) => {
            if (settingsOpen || e.repeat) return;
            const key = e.key.toLowerCase();
            if (key === 'escape') {
                if (phase === 'setup') onExit();
                else setPhase('setup');
            } else if ((key === 'enter' || (key === 'r' && phase === 'results')) && (phase === 'setup' || phase === 'results')) {
                e.preventDefault();
                start();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [phase, start, onExit, settingsOpen]);

    const Game = game.component;
    const active = phase === 'countdown' || phase === 'playing';

    return (
        <div className={`screen ${active ? 'is-active' : ''}`}>
            <header className="topbar">
                <button type="button" className="btn btn-ghost btn-back" onClick={active ? () => setPhase('setup') : onExit}>
                    <Icon name="back" size={18} />
                    <span>{active ? 'Quit' : 'All drills'}</span>
                </button>
                <div className="topbar-title">
                    <Icon name={game.icon} size={18} />
                    <span>{game.title}</span>
                    {phase !== 'setup' && <span className="topbar-config">{describeConfig(game, config)}</span>}
                </div>
                <div className="topbar-actions">
                    {active ? (
                        <span className="kbd-hint inline">
                            <kbd>Esc</kbd> to quit
                        </span>
                    ) : (
                        <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
                    )}
                </div>
            </header>

            <main className="screen-main">
                {phase === 'setup' && <SetupPanel game={game} config={config} setConfig={setConfig} onStart={start} />}
                {phase === 'countdown' && (
                    <div className="stage">
                        <Hud items={[{ label: 'Get ready', value: '…' }]} />
                        <div className="arena">
                            <div key={count} className="countdown">
                                {count || 'Go'}
                            </div>
                        </div>
                    </div>
                )}
                {phase === 'playing' && <Game key={run} config={config} onFinish={finish} />}
                {phase === 'results' && result && (
                    <ResultsPanel
                        game={game}
                        result={result}
                        onAgain={start}
                        onSetup={() => setPhase('setup')}
                        onExit={onExit}
                    />
                )}
            </main>
        </div>
    );
}
