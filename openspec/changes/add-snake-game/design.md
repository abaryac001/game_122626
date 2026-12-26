# Design

## Context

Greenfield browser game in a Vite + React + TypeScript project. No backend, no
external services, no game-engine dependency. The whole game lives in one
React component (`src/components/SnakeGame.tsx`) rendered by `src/App.tsx`.
See proposal.md for motivation and `specs/snake-gameplay/spec.md` for the
behavior contract.

Constraints: must run offline after load, must not require audio asset files,
must remain playable on small viewports, and must stay simple enough to extend
(with more modes, levels, or a second game) without a rewrite.

## Goals / Non-Goals

**Goals:**

- A deterministic, tick-based game loop decoupled from React rendering.
- Zero-asset audio via the Web Audio API.
- Runtime-switchable game modes without duplicating game logic.
- Input buffering so fast key presses are not dropped between ticks.

**Non-Goals:**

- Smooth interpolated (per-frame) snake movement — rendering is per-tick.
- Touch/mobile controls (deferred; canvas scales but has no d-pad yet).
- Multiplayer, persistence beyond best score, or any backend.
- A general-purpose game engine or entity/component framework.

## Decisions

### Single component with refs for mutable game state

All mutable game state (snake array, direction, direction queue, food,
obstacles, score, tick accumulator, status, mode) lives in `useRef`s inside
`SnakeGame`. React state (`score`, `best`, `status`, `mode`, `muted`) is used
only for values that drive the HUD/overlays.

Rationale: the game advances inside a `requestAnimationFrame` loop that must
not be torn down or re-created on every state change. Keeping hot state in
refs avoids stale closures and re-renders per tick; HUD values are mirrored
into state only when they change (score, status transitions).

Alternative considered: `useReducer` + state-driven ticks — rejected because
setState per tick re-renders the component ~7x/second unnecessarily and makes
the rAF accumulator awkward.

### Tick accumulator inside rAF

The loop accumulates elapsed milliseconds (`accRef`) and calls `step()` once
per `tickMs` boundary, supporting catch-up (`while` loop) when frames are
slow. `tickMs` shrinks by a fixed amount per food down to a floor
(`MIN_TICK_MS`), giving progressive difficulty without a separate speed system.

Alternative considered: `setInterval` — rejected because intervals drift and
pause incorrectly in background tabs; rAF + accumulator pauses naturally when
the tab is hidden and resumes cleanly.

### Direction queue (max 3 entries)

Key presses push candidate directions onto a small FIFO validated against the
last queued/current direction, rejecting reversals. This preserves quick
"up then left" inputs within a single tick — a common Snake bug when only the
latest key is stored.

### Wrap-around via modular arithmetic

The next head position is computed as `(pos + delta + GRID) % GRID`, so all
four edges wrap uniformly. Self-collision checks exclude the tail cell unless
the snake is growing (the tail vacates that tick), matching standard Snake
rules.

### Obstacles as a `Set<string>` of cell keys

Obstacles are stored as `"x,y"` strings in a ref-held Set. Spawning reuses the
same `randomFreeCell` helper as food, which samples random cells and falls
back to a full scan — guaranteeing food/obstacles never overlap snake, food,
or each other. Obstacles spawn once per `FOODS_PER_OBSTACLE` foods up to
`MAX_OBSTACLES`. Mode is a ref + state pair so the hot loop reads the current
mode without re-subscribing.

### Web Audio API with lazily-created `AudioContext`

A module-level context is created on first sound (which only happens after a
user gesture, satisfying browser autoplay policies). `playTone` is a small
helper that ramps frequency and gain for each effect; a module-level
`soundEnabled` flag gates all playback and is toggled by the mute control.

Alternative considered: `<audio>` elements with generated WAVs — rejected to
keep the repo asset-free and avoid binary files.

### Canvas 2D rendering

One `<canvas>` at fixed internal resolution (480×480) scaled via CSS
(`width: min(480px, 92vw)`) for responsiveness. Drawing happens every rAF frame
inside the loop (not in a React effect) so the snake animates at tick
resolution without React involvement. Visuals: gradient background, faint
grid, rounded-rect snake segments tinted by position along the body, eye
dots on the head oriented by direction, pulsing food (radius driven by
`performance.now()`), and purple rounded obstacles.

### Persistence via localStorage

Best score is read once on mount and written only when a new best is achieved
(at game over). Key: `snake-best`. No schema/versioning needed for a single
integer.

## Risks / Trade-offs

- [Per-tick (stepped) rendering looks less fluid than interpolated movement]
  → Accepted for simplicity; tick rate (140ms→65ms) is fast enough to feel
  responsive. Interpolation can be added later if desired.
- [Canvas does not scale crisply on very large/high-DPI displays]
  → Internal resolution is fixed at 480px; CSS scaling may soften on retina.
  Mitigation if needed: multiply by `devicePixelRatio` when sizing the canvas.
- [Web Audio requires a user gesture before sound plays]
  → First keypress/click both starts audio-capable actions; context resumes
  on `suspended` state automatically.
- [localStorage can throw in private-mode edge cases]
  → Read is guarded with `Number.isFinite`; writes are best-effort.
- [Direction queue capped at 3 could drop inputs during very fast play]
  → Cap prevents unbounded queue growth; 3 is sufficient for human input at
  game speeds.

## Migration Plan

Not applicable — initial implementation, no prior version to migrate from.
Deployment/hosting is out of scope for this change (tracked separately).
