# Architecture / 技术结构

- `src/shell.html`: HTML, canvas, toolbar, responsive and safe-area CSS.
- `src/i18n.js` and `src/locales/{zh-CN,en}.json`: semantic keys, explicit dynamic placeholders, guarded preferences. Build validates parity and placeholder sets; render guard records unlocalized Chinese in English mode.
- `src/game.js`: page/mode menu, keyboard routing, input focus, Canvas layout, fixed-step render loop, gamepad support (hardware unverified).
- `src/combat.js`: Classic-specific tuning and move table; per-player edge event and command queue; separate intent, movement, body constraints, melee contact collection, swept projectile update, contact application and round settlement. CPU uses scheduled distance/telegraph intent and recover intervals. Reward handlers preserve classic choices. No dependency on other projects.
- `src/art.js`: original programmatic pixel designs; cached static background by arena, lightweight train/core animation, articulated fighters with distinct silhouettes and proportions.
- `src/audio.js`: short synthesised sound envelopes, cap on active oscillators, no recorded audio.
- `src/settings.js`: full screen with known-state / busy protection, settings input gate, explicit paused-close behavior, consistent focus return, sound/reduced-motion settings and confirmed record reset.
- `build.cjs`: validates locale dictionary keys and placeholders, then creates standalone HTML deterministically.
- `tests/`: primary and extra regression, focus/input/locale and settings-modal tests, actual keyboard matches, five-minute stability sampling.

The fixed 60 Hz simulation is separate from the rendering refresh rate. Input edges survive keyup and short hit stop; queued commands expire and are cleared on pause, focus loss, reset and new round. CPU decisions and matches vary with random choices; deterministic build is not deterministic game play. Source is readable. No server/API, bundled third-party runtime or private data.

