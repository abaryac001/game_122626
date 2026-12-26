# Proposal

## Why

This repository was created to host a browser-based game. A classic Snake game
was implemented as the first playable vertical slice: it establishes the project
toolchain (React + Vite + TypeScript), the rendering approach, and the core
game loop that future games or features will build on.

## What Changes

- Scaffold a React + TypeScript project with Vite.
- Implement a complete Snake game rendered on an HTML canvas:
  - 20x20 grid, player-controlled snake that grows by eating food.
  - Keyboard controls (arrow keys / WASD), Space to pause, Enter to restart.
  - Score tracking with a persistent best score (localStorage).
  - Game speed increases as the player scores.
- Wrap-around board edges: the snake exits one side and re-enters on the
  opposite side instead of dying.
- Two game modes selectable at runtime:
  - **Classic**: wrap-around edges only.
  - **Obstacles**: wrap-around edges plus static purple obstacle blocks that
    kill on contact; obstacles are added periodically as the score grows.
- Sound effects generated with the Web Audio API (no audio assets), with a
  mute toggle (button or `M` key).
- Visual polish: gradient background, grid lines, rounded snake segments with
  a tapering tail, directional eyes on the head, and a pulsing food item.
- Responsive canvas sizing for smaller viewports.

## Capabilities

### New Capabilities

- `snake-gameplay`: The core Snake game behavior — board rules, movement,
  food, scoring, collisions, game modes, controls, and presentation.

### Modified Capabilities

(none — this is the initial capability set for the project)

## Impact

- **Code**: `src/components/SnakeGame.tsx` (new), `src/App.tsx`,
  `src/App.css`, `src/index.css`, `index.html`.
- **Dependencies**: React, React DOM, Vite, TypeScript (dev). No runtime game
  libraries; rendering is plain Canvas 2D and audio is Web Audio API.
- **Systems**: None external. Best score persists in browser localStorage.
- **Tooling**: Node.js 22 (local install), `gh` CLI for GitHub access.
