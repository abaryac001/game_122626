# Proposal

## Why

Kautuka is a portal for small browser games. Gulli Danda — India's classic
street game, often called "desi cricket" — is a culturally resonant second
title that is mechanically distinct from Ahi (timing + power + fielding
rather than continuous movement) and should live in its own module.

## What Changes

- Add a new, self-contained game module for Gulli Danda under `src/games/`,
  completely independent of the Ahi/Snake implementation (no shared game
  code).
- Introduce a lightweight portal shell: a home view listing games and a
  routing mechanism so each game gets its own view/URL.
- Implement the Gulli Danda game loop in a top-down village setting:
  - The gulli is automatically lobbed into the air from the striking pit.
  - The player times the swing (hold-to-charge power, release to strike)
    and aims with left/right or pointer position.
  - A hit sends the gulli flying; AI fielders attempt catches based on how
    difficult the shot is, and may field it after landing ("run out").
  - Distance landed is scored in "danda lengths" like the real game.
  - Up to 3 hit attempts per turn; a caught or fully missed gulli ends the
    turn.
- Match format: race to a target score. The player and the AI alternate
  turns; first to the target wins.
- Presentation: drawn village backdrop (mud houses, trees, dirt ground,
  sky) with emoji characters and wooden-stick sprites for gulli/danda.
- Sound effects via Web Audio API and best-score persistence, matching the
  portal's conventions.

## Capabilities

### New Capabilities

- `gulli-danda`: The Gulli Danda game — turn structure, hitting mechanic,
  AI fielding, scoring, match flow, and village presentation.
- `game-portal`: The Kautuka shell that hosts multiple games — home listing,
  navigation/routing between portal and individual games.

### Modified Capabilities

(none — `snake-gameplay` requirements are unchanged; hosting Ahi inside the
portal shell is covered by the new `game-portal` capability)

## Impact

- **Code**: new `src/games/gulli-danda/` module, new `src/portal/` shell
  (or equivalent), updates to `src/App.tsx` to mount the portal.
- **Dependencies**: none new — canvas rendering, Web Audio, and a hash-based
  router implemented in-house (no router library).
- **Systems**: none external. Scores persist in localStorage.
- **Specs**: `snake-gameplay` unchanged; new `gulli-danda` and
  `game-portal` capabilities.
