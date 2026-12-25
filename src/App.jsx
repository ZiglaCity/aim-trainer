import { useCallback, useEffect, useState } from 'react';
import PrefsProvider from './components/PrefsProvider';
import Hub from './components/Hub';
import GameScreen from './components/GameScreen';
import SettingsPanel from './components/SettingsPanel';
import { GAMES_BY_ID } from './games/registry';

const readRoute = () => window.location.hash.replace(/^#/, '') || '/';

function useHashRoute() {
    const [route, setRoute] = useState(readRoute);
    useEffect(() => {
        const onChange = () => setRoute(readRoute());
        window.addEventListener('hashchange', onChange);
        return () => window.removeEventListener('hashchange', onChange);
    }, []);
    const navigate = useCallback((path) => {
        window.location.hash = path;
    }, []);
    return [route, navigate];
}

export default function App() {
    const [route, navigate] = useHashRoute();
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [dataVersion, setDataVersion] = useState(0); // bumps after a stats reset to refresh views

    const game = route.startsWith('/play/') ? GAMES_BY_ID[route.slice('/play/'.length)] : null;
    const openSettings = useCallback(() => setSettingsOpen(true), []);
    const closeSettings = useCallback(() => setSettingsOpen(false), []);
    const goHome = useCallback(() => navigate('/'), [navigate]);

    useEffect(() => {
        document.title = game ? `${game.title} · Zigla’s Aim Trainer` : 'Zigla’s Aim Trainer';
    }, [game]);

    return (
        <PrefsProvider>
            {game ? (
                <GameScreen
                    key={`${game.id}:${dataVersion}`}
                    game={game}
                    onExit={goHome}
                    onOpenSettings={openSettings}
                    settingsOpen={settingsOpen}
                />
            ) : (
                <Hub key={dataVersion} onPlay={(id) => navigate(`/play/${id}`)} onOpenSettings={openSettings} />
            )}
            <SettingsPanel open={settingsOpen} onClose={closeSettings} onReset={() => setDataVersion((v) => v + 1)} />
        </PrefsProvider>
    );
}
