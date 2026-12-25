# Zigla's Aim Trainer

Browser drills for mouse accuracy, clicking speed and reaction time.

**Live:** https://ZiglaCity.github.io/aim-trainer/

## Drills

| Drill | Goal | Scored by |
| --- | --- | --- |
| Precision | Hit targets before they shrink away | Points (size, combo, accuracy bonus) |
| Flick | Hit targets that respawn after every hit | Hits |
| Tracking | Keep the cursor on a moving target | % time on target |
| Click Speed | Click as fast as possible | Clicks per second |
| Reaction Time | Click when the screen turns green | Average ms |
| Skeet | Shoot flying discs, avoid mines | Points |
| Number Rush | Click numbers in order | Time |

Each drill has its own settings. Personal bests are saved separately for each combination of settings.

## Features

- Personal bests and recent sessions, saved in your browser
- Light and dark themes
- Sound effects you can turn off
- Crosshair and target colour options
- Keyboard shortcuts: `Enter` start, `R` replay, `Esc` back
- A link for each drill, e.g. `#/play/skeet`

## Getting started

```sh
git clone https://github.com/ZiglaCity/aim-trainer.git
cd aim-trainer
npm install
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production |
| `npm run lint` | Lint the code |
| `npm run deploy` | Build and publish to GitHub Pages |

## Project structure

```
src/
  components/   UI: hub, game screen, HUD, settings
  games/        One file per drill, plus registry.js
  lib/          Hooks, storage, sound, geometry, preferences
  styles/       CSS
```

To add a drill, create a component in `src/games/` and register it in `src/games/registry.js`.

## Tech

React 19, Vite, plain CSS.

## License

MIT
