# Design

## Context

Kautuka is a React + Vite + TypeScript portal with hash routing
(`#/ahi`, `#/gulli-danda`). Games are self-contained modules under
`src/games/<name>/`; the portal registry in `src/portal/` maps routes to
components. Existing games are 2D canvas with refs + rAF loops, WebAudio
synth SFX, and localStorage best scores. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- A reusable 3D foundation so game #2 (Kambala) and future titles only write
  mechanics, not plumbing.
- Nidra playable on desktop and touch devices at interactive frame rates.
- Original characters only — every model/creature is either CC0-sourced or
  built in-house.

**Non-Goals:**

- Multiplayer/netcode — rivals are AI, not networked players.
- Realistic PBR characters if no suitably licensed models exist; realistic
  environments/lighting are the priority (see Risks).
- Procedural terrain — maps are hand-authored for gameplay control.
- Save systems beyond best score.

## Decisions

### Rendering: React Three Fiber over plain Three.js

R3F gives declarative scene composition and integrates cleanly with React
state/HUD. **Alternative considered**: plain Three.js inside a ref-driven
component (like the 2D games) — rejected because scene graphs, lights, and
skinned characters are far more ergonomic declaratively, and R3F's ecosystem
(drei helpers, postprocessing) saves real time.

### Sim logic stays framework-free

Following the Gulli Danda pattern, each game's *simulation* (player state,
monster AI, rival AI, objective tracking, morph stats) lives in plain
TypeScript modules with `update(state, input, dt)` — no React, no Three.js.
R3F components are thin renderers that read sim state each frame. This keeps
game logic unit-testable headlessly (we already verify engines this way) and
makes Kambala reuse trivial.

### Lazy-load the 3D stack

`three`, R3F, and drei are pulled in via `React.lazy`/`import()` on the
`#/nidra` route only, so portal home and 2D games never download ~400 KB of
3D code.

### Controls

- Desktop: WASD move (camera-relative), mouse drag or pointer-lock look,
  Space jump, E interact, P pause.
- Touch: left virtual joystick = move, right-side drag = camera; on-screen
  jump/interact buttons.
- The controller is a capsule-vs-collider system: maps expose simple box/circle
  colliders and walkable bounds; no physics engine (cannon/rapier rejected —
  overkill for our collision needs, adds ~100 KB+ and tuning complexity).

### Navigation: waypoint graphs, not navmesh

Maps are hand-authored with named waypoint nodes and edges. Monsters and
rivals pathfind with BFS/A* over the graph — deterministic, debuggable, and
cheap. **Alternative**: Recast/Detour navmesh — rejected as unnecessary
complexity for village-scale maps.

### AI design

- **Monsters**: FSM `patrol → chase → search → patrol`. Detection = distance +
  field-of-view raycast against occluders; on losing sight, search last-known
  position for a grace period, then return to patrol. Difficulty via speed and
  FOV scalars.
- **Rivals**: utility loop — choose nearest battery → navigate → carry to
  nearest unpowered console → repeat. Difficulty = speed + decision noise.
  Rival "players" are visible characters with name tags for the competitive
  feel of the reference game.

### Assets

- **Policy**: CC0-first. Sources: Poly Haven (HDRIs, PBR textures),
  ambientCG (materials), Quaternius/KayKit (CC0 stylized models), Sketchfab
  CC-BY/CC0 (selective). Every asset's source + license recorded in
  `src/games3d/assets/MANIFEST.md`.
- **Fallback**: loader wraps GLTF loads; on failure, games render
  primitive-built stand-ins (capsule/box characters) so gameplay never breaks.
- **Lighting**: one HDRI environment + 2–4 dynamic lights (lantern points,
  console glow). Baked-ish feel via lightmap-free vertex-lit props where
  possible.

### Performance budget

- `dpr` capped at 1.5–2, quality tiers (High/Med/Low) auto-selected by device
  memory/hardware hints with manual override.
- Instanced meshes for repeated props (fences, crates, crowd), merged
  static geometry per zone, ≤ ~150 draw calls target on Low.
- Post-processing (bloom/vignette) only on High tier via
  `@react-three/postprocessing`.

### Structure

```
src/games3d/
  engine/     # GameCanvas (R3F canvas + loop), quality scaler
  controls/   # Keyboard/mouse/touch input → InputState
  sim/        # shared types: Vec3, CharacterState, timers
  assets/     # GLTF loader, MANIFEST.md, fallback builders
  world/      # lights, sky, ground helpers, collider utils
  ui/         # HUD primitives, pause/stop/exit bar (parity with 2D)
src/games/nidra/
  sim/        # player, monsters, rivals, morphs, objective — pure TS
  scene/      # R3F components reading sim state
  map/        # village layout data (nodes, colliders, pickups, spawns)
  NidraGame.tsx
```

## Risks / Trade-offs

- **Realistic character models may not exist free with clean licenses** →
  environments/lighting go realistic; characters use best-available CC0
  (stylized) or hand-built primitives. Spec only requires "original designs,"
  not photorealism — flagged to user already.
- **Scope is large for one change** → tasks phased: foundation vertical slice
  (walk around a lit village) → core loop → AI → polish. Each phase is
  playable.
- **Mobile perf with skinned characters + shadows** → quality tiers, no
  shadow maps on Low, instancing; verified on-device before ship.
- **IP contamination** → original-design checklist in tasks; no KatNap/Poppy
  Playtime names, models, or likenesses anywhere.
- **Pointer-lock UX on web** → drag-look fallback always available.

## Migration Plan

N/A — additive feature. Rollback = remove route + lazy chunk; 2D games
unaffected.

## Open Questions

- Exact village map layout and console count (decidable during map authoring
  without changing specs).
- Morph roster size (start with 3 forms; spec allows any count).
- Whether rivals show on a minimap/HUD progress bar or only in-world labels.
