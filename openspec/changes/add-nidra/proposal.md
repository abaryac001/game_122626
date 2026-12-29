# Proposal

## Why

Kautuka currently hosts only 2D canvas games (Ahi, Gulli Danda). The portal's
growth depends on a 3D capability — richer worlds, third-person gameplay, and
the visual quality that modern browser-game portals (CrazyGames, Poki)
expect. Nidra is the first 3D title and establishes the shared 3D foundation
every future game will reuse.

## What Changes

- Introduce a shared **3D game foundation** module (`src/games3d/`): Three.js +
  React Three Fiber renderer, scene/camera rig, third-person character
  controller (WASD + mouse look + jump, touch joystick), asset loading
  pipeline, lighting/environment setup, and HUD overlay conventions.
- Add **Nidra (निद्रा — "sleep")**, a third-person 3D survival game: an original
  village-cat protagonist collects batteries, powers consoles to stop a "smoke
  machine," avoids monster guards, collects animal pickups to morph into
  alternate forms, and competes against AI-controlled rival players.
- Register Nidra in the game portal registry at route `#/nidra`.
- All characters, monsters, and morphs are **original designs** — no licensed
  or copied IP (explicitly not Poppy Playtime / KatNap characters).
- New dependencies: `three`, `@react-three/fiber`, `@react-three/drei` (and
  possibly `@react-three/postprocessing` for visual polish).

## Capabilities

### New Capabilities

- `three-d-foundation`: shared 3D runtime for Kautuka games — renderer,
  camera/character controller, asset pipeline, lighting, HUD conventions,
  pause/exit controls parity with 2D games.
- `nidra-gameplay`: the Nidra survival game — battery collection, console
  powering objective, monster avoidance, morph system, AI rivals, win/lose
  conditions, scoring and best-score persistence.

### Modified Capabilities

<!-- None: the game-portal registry spec (pending in add-gulli-danda) is
     designed for extensibility; registering a new game is data, not a
     requirement change. -->

## Impact

- **New code**: `src/games3d/` (foundation), `src/games/nidra/` (game),
  portal registry entry, route handling for `#/nidra`.
- **Dependencies**: adds Three.js stack to `package.json` — increases bundle
  size (~150–400 KB gzipped); lazy-load the 3D route so 2D games stay fast.
- **Assets**: external 3D models/textures/HDRIs sourced from CC0 libraries
  (Poly Haven, ambientCG, Quaternius/KayKit where suitable). Realistic PBR
  environments; characters use the best-licensed models obtainable, with
  stylized fallbacks documented in design.md.
- **Performance**: must stay playable on mid-range mobile; quality scaling
  and asset budgets are design concerns.
- **Specs**: two new capability specs; no existing spec requirements change.
