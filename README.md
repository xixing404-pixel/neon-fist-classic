# Neon Fist Classic
[简体中文](README.zh-CN.md) · [Controls](docs/CONTROLS.md) · [Architecture](docs/ARCHITECTURE.md)

**A lightweight retro-inspired 2D fighting game built with vanilla JavaScript and HTML5 Canvas.**

Choose your fighter, learn a three-hit combo, then battle through a neon-lit city. Challenge a friend on the same keyboard, attempt a survival record, or practice in the training arena.

![Actual gameplay: a rooftop local versus fight](showcase/gameplay.gif)

**v1.0.0 · No installation · No account · Offline play**

## Play
**[Play in English](https://xixing404-pixel.github.io/neon-fist-classic/?lang=en) · [中文试玩](https://xixing404-pixel.github.io/neon-fist-classic/?lang=zh)**

To play offline, open [index.html](index.html) in desktop Chrome or Edge. To serve locally, use any static HTTP server; the relative paths support a repository subdirectory. Add `?lang=en` or `?lang=zh` to choose a language. Preferences and survival records stay in local storage when available.

### Highlights
- Six selectable fighters and one final rival, three distinct procedural arenas.
- Real-time two-player local combat, guarding, parry, energy-powered supers and hit-confirm combos.
- Procedural pixel artwork and short synthesized Web Audio effects. No external assets, fonts, APIs, account or telemetry needed to play.
- English and Simplified Chinese, fullscreen fallback, settings pause, and reduced motion.

![Neon rooftop title screen](showcase/home-en.png)
![Fighter selection](showcase/roster.png)
![Three procedural arenas](showcase/arenas.png)

## Four modes
| Mode | What to do |
|---|---|
| Arcade | Face five rivals and the final boss in best-of-three matches. Choose a difficulty. |
| Local versus | Two players share one keyboard, best of three. |
| Survival | Win fights, choose health, energy or attack rewards, and attempt a local record. |
| Training | Practice with unlimited energy, partner options, input history and combo feedback. |

![Training lab](showcase/training.png)
![Survival reward](showcase/survival.png)

[Actual K.O. view](showcase/versus-ko.png)

## Controls
| Action | Player 1 | Player 2 |
|---|---|---|
| Move | A / D | ← / → |
| Jump / crouch | W / S | ↑ / ↓ |
| Jab / kick | J / K | 1 / 2 |
| Bolt / rising strike / spin | L / W+L / S+L | 3 / ↑+3 / ↓+3 |
| Super (full energy) | I | 0 |

Move away from the opponent to guard; a well-timed guard parries. Close-range hit-confirm J → K → L can chain into three hits. H opens the move list, Esc/P pauses, P/Enter resumes, M toggles audio and F requests fullscreen. U changes training partner/eligible arena; R resets training. Settings block combat until closed. Escape closes settings; resume explicitly once the canvas is focused. [Full controls](docs/CONTROLS.md).

## Build and test
The game is self-contained. Node.js is needed only to rebuild and test.
```sh
node build.cjs
```
The deterministic build combines preferred source files and both locale dictionaries, validating keys and interpolation placeholders. No runtime dependency.

Tests use an existing Playwright Core 1.66.0 and installed Chrome or Edge. Set optional `PW` to the module directory if using an existing installation. Use distinct output directories for each run:
```sh
node tests/run.cjs chrome test-results/chrome
node tests/extra.cjs chrome test-results/extra-chrome.json
node tests/d2.cjs chrome test-results/d2-chrome
node tests/d3.cjs chrome test-results/d3-chrome
node tests/actual-match.cjs chrome test-results/actual-chrome
node tests/stability.cjs test-results/stability.json
```
Replace `chrome` with `msedge` and change output paths for Edge. Actual-match tests are adaptive real keyboard play; other tests label controlled fixtures and device simulations separately. Headless rAF is not physical display FPS.

### Technology and compatibility
Canvas 2D, fixed-step simulation, bounded input queues, distance-based CPU intent, swept projectiles, Classic move tuning, procedural sprite art and synthesized sound. [Architecture](docs/ARCHITECTURE.md).

Desktop Chrome and Edge are the primary tested browsers. Touch menus are supported in emulation, not full touch fighting. Real phones, physical gamepads, keyboard rollover, speaker output, other browser engines, screen readers and long-term balance are not certified. Canvas menus have limited screen-reader access.

## Contribute and license
[Contributing](CONTRIBUTING.md) · [Asset inventory](ASSETS.md) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [License scope](LICENSE-SCOPE.md) · [Branding](BRANDING.md) · [Changelog](CHANGELOG.md)

Copyright © 2026 **xixing404-pixel**. Program source: [GPL-3.0-only](LICENSE). Identified exported artwork: [CC BY-SA 4.0](LICENSE-ART.md). AI-assisted coding, procedural art and documentation; no claim of third-party rights.
