# Color Clash

UNO-style single-player card battle prototype built with React, TypeScript, Phaser, Zustand, and Vite.

This rebuild follows the new Phaser UI design document in this repository. The current milestone focuses on the first phase: a static, animated table scene that establishes the visual structure before rule and AI logic are connected.

## Current Scope

- Dark game-room shell with a green oval card table
- Phaser-rendered table, seats, card piles, card backs, and fan-shaped player hand
- React-rendered toolbar, action buttons, game info, action log, and match status panel
- Separated TypeScript model layer for future rules and AI
- Demo game state for UI restoration and layout validation

## Tech Stack

- React
- TypeScript
- Phaser
- Zustand
- Vite
- CSS Modules
- Vitest

## Run Locally

```bash
pnpm install
pnpm dev --host 127.0.0.1 --port 4173
```

Open:

```text
http://127.0.0.1:4173
```

## Build

```bash
pnpm build
```

The first build may warn that the Phaser bundle is larger than 500 kB. That is expected for the current single-entry prototype and can be improved later with code splitting.

## Development Direction

1. Finish static UI polish and responsive validation.
2. Add card hover, selection, drag, draw, and play animations.
3. Connect the independent rule engine.
4. Add AI behavior and action sequencing.
5. Add audio, settings, persistence, results, and mobile landscape polish.
