import { CATEGORIES, GAMES, GAMES_BY_ID, describeConfig } from '../games/registry';
import { getBest, getHistory, getLastConfig, getSummary } from '../lib/storage';
import { timeAgo } from '../lib/format';
import { usePrefs } from '../lib/prefs';
import getGreetings from '../utils/getGreetings';
import { BrandMark, IconButton } from './Controls';
import Icon from './Icon';

function GameCard({ game, onPlay }) {
    const config = getLastConfig(game);
    const best = getBest(game.id, config);
    return (
        <button type="button" className="card" onClick={() => onPlay(game.id)}>
            <div className="card-top">
                <span className="card-icon">
                    <Icon name={game.icon} size={22} />
                </span>
                <span className="card-play" aria-hidden="true">
                    <Icon name="play" size={14} strokeWidth={2.2} />
                </span>
            </div>
            <h3 className="card-title">{game.title}</h3>
            <p className="card-desc">{game.tagline}</p>
            <div className="card-foot">
                <span className="card-config">{describeConfig(game, config)}</span>
                <span className={`card-best ${best ? '' : 'empty'}`}>
                    <Icon name="trophy" size={14} />
                    {best ? game.format(best.value) : 'No best yet'}
                </span>
            </div>
        </button>
    );
}

export default function Hub({ onPlay, onOpenSettings }) {
    const { prefs, update } = usePrefs();
    const summary = getSummary();
    const recent = getHistory()
        .filter((h) => GAMES_BY_ID[h.id])
        .slice(0, 6);

    return (
        <div className="hub">
            <header className="app-header">
                <div className="brand">
                    <BrandMark />
                    <span className="brand-name">Zigla’s Aim Trainer</span>
                </div>
                <div className="header-actions">
                    <IconButton
                        icon={prefs.sound ? 'volume' : 'mute'}
                        label={prefs.sound ? 'Mute sound' : 'Unmute sound'}
                        onClick={() => update({ sound: !prefs.sound })}
                    />
                    <IconButton
                        icon={prefs.theme === 'dark' ? 'sun' : 'moon'}
                        label={prefs.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                        onClick={() => update({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
                    />
                    <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
                </div>
            </header>

            <main className="hub-main">
                <section className="hero">
                    <p className="hero-eyebrow">{getGreetings()} 👋</p>
                    <h1>Train your aim, speed and reflexes.</h1>
                    <p className="hero-sub">
                        Seven focused drills for mouse accuracy, clicking speed and reaction time. Pick one, set it
                        up your way, and beat your personal best.
                    </p>
                    <dl className="summary">
                        <div>
                            <dt>Sessions played</dt>
                            <dd>{summary.sessions}</dd>
                        </div>
                        <div>
                            <dt>Drills tried</dt>
                            <dd>
                                {summary.drills}
                                <span className="summary-of"> / {GAMES.length}</span>
                            </dd>
                        </div>
                        <div>
                            <dt>Personal bests</dt>
                            <dd>{summary.bests}</dd>
                        </div>
                    </dl>
                </section>

                {CATEGORIES.map((cat) => (
                    <section key={cat.id} className="category">
                        <div className="category-head">
                            <h2>{cat.title}</h2>
                            <p>{cat.blurb}</p>
                        </div>
                        <div className="grid">
                            {GAMES.filter((g) => g.category === cat.id).map((g) => (
                                <GameCard key={g.id} game={g} onPlay={onPlay} />
                            ))}
                        </div>
                    </section>
                ))}

                {recent.length > 0 && (
                    <section className="category">
                        <div className="category-head">
                            <h2>Recent sessions</h2>
                        </div>
                        <ul className="recent">
                            {recent.map((h) => {
                                const game = GAMES_BY_ID[h.id];
                                return (
                                    <li key={h.at}>
                                        <button type="button" onClick={() => onPlay(h.id)}>
                                            <span className="recent-icon">
                                                <Icon name={game.icon} size={18} />
                                            </span>
                                            <span className="recent-name">
                                                {game.title}
                                                <span className="recent-config">{describeConfig(game, h.config)}</span>
                                            </span>
                                            <span className="recent-value">{game.format(h.value)}</span>
                                            <span className="recent-time">{timeAgo(h.at)}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}
            </main>

            <footer className="hub-footer">
                Built by <a href="https://github.com/ZiglaCity" target="_blank" rel="noreferrer">ZiglaCity</a>. Your stats stay in this browser.
            </footer>
        </div>
    );
}
