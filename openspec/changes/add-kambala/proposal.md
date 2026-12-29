# Proposal

## Why

Kautuka needs a second 3D title to prove the `three-d-foundation` capability
built by `add-nidra` is genuinely reusable, and to add an authentically
Indian game that fits the portal's cultural identity alongside Gulli Danda.
Kambala (ಕಂಬಳ) — the traditional buffalo race of coastal Karnataka — is a
spectacular, visually distinctive sport that translates naturally to a
side-scrolling/third-person runner in 3D.

## What Changes

- Add **Kambala (ಕಂಬಳ)**, a 3D buffalo-race game: the player sprints
  alongside a pair of buffaloes down a slushy village lane in Kambala-runner
  style — managing pace, jumping obstacles, and jostling rival pairs —
  through a festival village environment with spectators, pennants, and
  dust/slush particles.
- Race format: point-to-point or short multi-lane circuits vs AI buffalo
  pairs; results feed a best-time/best-position record.
- Reuses the shared 3D foundation from `add-nidra` (renderer, controller,
  assets, HUD, pause/exit parity). Game-specific code lives in
  `src/games/kambala/` as a fully independent module.
- All characters/animals are **original designs** — no licensed or copied IP.
- Register Kambala in the portal at route `#/kambala`.

## Capabilities

### New Capabilities

- `kambala-gameplay`: the buffalo-race game — lane-running mechanics, pace
  management, obstacles, AI rival pairs, race structure, village
  presentation, scoring/best records.

### Modified Capabilities

<!-- The three-d-foundation spec (created by add-nidra) may gain extension
     requirements only if Kambala reveals genuine gaps; otherwise this
     change adds no foundation deltas. -->

## Impact

- **Depends on**: `add-nidra` being applied first (foundation + portal 3D
  route conventions). If applied independently it must include a minimal
  foundation bootstrap, which is why Nidra goes first.
- **New code**: `src/games/kambala/` module, portal registry entry.
- **Assets**: buffalo pair, runner, carts/village props — same CC0-first
  sourcing policy as Nidra.
- **Specs**: one new capability spec.
