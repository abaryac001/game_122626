# Tasks

## 1. Project setup

- [x] 1.1 Scaffold a Vite + React + TypeScript project in the repo root and verify `npm install` succeeds
- [x] 1.2 Configure a dark-themed app shell (`src/App.tsx`, `src/App.css`, `src/index.css`) and verify `npm run dev` serves the page

## 2. Core game loop

- [x] 2.1 Implement the canvas board, tick-based movement, and snake body following in `src/components/SnakeGame.tsx`; verify the snake advances one cell per tick in the dev server
- [x] 2.2 Implement food spawning on free cells, growth on eat, and score increment; verify eating grows the snake and raises the score
- [x] 2.3 Implement wrap-around edge movement via modular position math; verify the snake re-enters on the opposite edge and edges never end the game
- [x] 2.4 Implement self-collision (excluding a vacating tail) and game-over state with restart; verify collision ends the game and Enter restarts it

## 3. Controls, modes, and feedback

- [x] 3.1 Implement arrow-key/WASD direction changes with a capped input queue rejecting reversals; verify quick successive turns are honored
- [x] 3.2 Implement idle/running/paused/game-over states with Space pause and Enter/arrow start; verify pause freezes movement and resume continues it
- [x] 3.3 Implement speed ramp (tick interval shrinks per food down to a floor); verify late-game ticks are visibly faster
- [x] 3.4 Add the mode selector with Classic and Obstacles modes, obstacle spawning/collision, and restart-on-switch; verify obstacles kill on contact and accumulate with score
- [x] 3.5 Add Web Audio sound effects (eat, game over, start, mode switch) with a mute toggle and `M` key; verify sounds play after a user gesture and mute silences them
- [x] 3.6 Persist best score in localStorage and display it in the HUD; verify the best score survives a page reload

## 4. Presentation and verification

- [x] 4.1 Apply visual polish: gradient background, grid, rounded tapering snake, directional eyes, pulsing food, obstacle blocks, HUD, overlays, and responsive canvas sizing; verify the board renders correctly at desktop and mobile widths
- [x] 4.2 Run `npm run build` (tsc + vite) and verify it completes with no type errors

## Workflow follow-up

- Push the project to `github.com/abaryac001/game_122626` (not yet done).
- Archive this change after review, which will promote `snake-gameplay` into `openspec/specs/`.
