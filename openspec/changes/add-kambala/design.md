# Design

## Context

`add-kambala` builds on the `three-d-foundation` capability delivered by
`add-nidra` (renderer, controller, asset pipeline, UI bar, quality tiers).
This change adds only the race game itself in `src/games/kambala/`, following
the same pattern as other games: framework-free sim + thin R3F scene layer.
See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- Kambala-runner fantasy: player sprints alongside buffaloes down a slushy
  lane — not driving a cart.
- Readable at speed: third-person chase camera, clear lane, big obstacles.
- Reuse ≥80% of foundation code; game module contains only race mechanics.

**Non-Goals:**

- Buffalo/cart *driving* mechanics — the fantasy is the runner, per the
  user's Kambala-runner choice.
- Real Kambala rules enforcement (categories, kolu scoring, etc.) —
  festival flavor, arcade rules.
- Multiple race tracks initially — one signature course, well-made.

## Decisions

### Camera and perspective

Chase camera behind-and-above the runner, slightly to the side so the
buffalo pair reads in frame. **Alternative**: side-scrolling 2.5D — rejected;
user asked for 3D quality and a chase cam shows off the village depth.

### Runner control scheme

The core tension in real Kambala is staying with the animals. Translated to
gameplay:

- **Hold/right input** = surge (build speed, drains stamina)
- **Release/neutral** = settle pace (steady speed)
- **Left taps / obstacle prompts** = jump or sidestep hazards
- Stamina + rhythm meter: surging too long or mistimed jumps causes a
  stumble (speed penalty + brief control loss)

Buffaloes have their own pace envelope — the pair pulls ahead if the runner
is too slow (falling out of frame = warning), and surging beyond the pair's
max just wastes stamina. **Alternative**: direct left/right lane steering —
rejected; the runner *stays with* the pair, hazards come to them.

### Race structure

One signature course (~60–90s run) with a defined obstacle script +
procedural-ish spacing with seeded variance. Series = best-of-3 heats or
single race + time trial; final structure decided in tasks based on playtest.
Positions vs 2 AI pairs computed continuously from distance-along-track.

### AI pairs

Each AI pair has a pace profile (fast/steady/erratic) and per-obstacle
reaction skill; they visibly surge, jump, and occasionally stumble. Rubber-
banding is light — mostly fixed skill curves so races feel fair but varied.

### Track and environment

Single long lane through a festival village: slushy water sections (splash
particles, slowdown), dirt straights, log/branch obstacles, water channels
(jump), crowd lining both sides (instanced low-poly spectators + banners).
Buffaloes: original models — likely stylized-realistic hybrid per the
asset policy (best CC0 available, primitives fallback).

### Assets

Same CC0-first policy + MANIFEST.md as Nidra. Buffalo is the hardest asset —
if no suitable licensed model exists, build a stylized low-poly buffalo
from primitives (reads well at chase-cam distance) rather than block.

## Risks / Trade-offs

- **Buffalo model quality** → chase camera + mud/water particles hide
  imperfections; stylized is acceptable per spec ("original designs").
- **Runner-beside-buffaloes spatial clarity** → fixed relative offset +
  camera framing keeps the fantasy readable; playtest will tune.
- **Depends on add-nidra landing first** → tasks assume foundation exists;
  if Nidra stalls, a minimal foundation bootstrap gets pulled into this
  change (noted in proposal).
- **Mobile perf with crowds + particles** → instanced spectators, particle
  caps on Low tier via foundation quality system.

## Migration Plan

N/A — additive. Rollback = remove route + chunk.

## Open Questions

- Exact input metaphor for "rhythm" (alternating taps vs hold-surge) —
  decide in first playtest task; spec is input-agnostic.
- Race series format (heats vs single race) — resolve during playtesting.
