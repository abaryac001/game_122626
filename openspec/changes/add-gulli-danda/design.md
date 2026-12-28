# Design

## Context

Kautuka is a Vite + React + TypeScript SPA deployed to GitHub Pages. Today it
contains a single game (Ahi/Snake) rendered directly by `App.tsx`. This
change introduces a portal shell and a second, fully independent game. See
proposal.md for motivation and `specs/gulli-danda/spec.md` +
`specs/game-portal/spec.md` for behavior contracts.

Hard constraint from the user: the Gulli Danda module must be totally
separate — no imports from Ahi's game code, own directory, own state.

## Goals / Non-Goals

**Goals:**

- A registry-driven portal: adding game #3 later means adding one entry,
  not restructuring.
- Gulli Danda as a self-contained canvas game with a clean phase state
  machine (idle → lob → charge/swing → flight → field resolution → score).
- Deterministic, tunable AI fielding so difficulty can be balanced by data,
  not code changes.
- Static-hosting-safe routing with zero new dependencies.

**Non-Goals:**

- Realistic physics simulation (flight is scripted kinematics, not rigid-body).
- Multiple gulli/danda skin variants, multiplayer, or online leaderboards.
- Sharing code with Ahi beyond trivial utilities (and preferably not even
  that — duplication is acceptable for independence).
- Touch-first mobile controls (keyboard + pointer both supported, mobile
  polish deferred).

## Decisions

### Portal shell: hash routing + game registry

`src/portal/` holds a `GAMES` registry (`{ id, name, sanskritName,
description, component, route }`) and a tiny hash router
(`#/` home, `#/gulli-danda`, `#/ahi`). `App.tsx` becomes a thin shell that
reads `location.hash` and renders either the home listing or the selected
game. Hash routing is used because GitHub Pages serves only `index.html`
for unknown paths — `#/` routes need no server rewrites and survive direct
loads.

Alternative considered: `react-router-dom` — rejected as a dependency for
two routes; the registry + hash router is ~50 lines and scales to dozens of
games. Alternative: separate Vite entries per game — rejected; one bundle
keeps deploys simple and games are small.

Ahi moves under the same registry (`#/ahi`) with its component imported as
`SnakeGame` — its internal code is untouched, satisfying "separate module"
(the boundary is at the game-component level, which is what matters).

### Module layout

```
src/
  portal/
    GameRegistry.ts        # game metadata + lazy component mapping
    PortalHome.tsx         # game cards grid
    useHashRoute.ts        # hash <-> route hook
  games/
    ahi/                   # existing SnakeGame moved here (or re-exported)
    gulli-danda/
      GulliDandaGame.tsx   # React wrapper: canvas, HUD, overlays
      engine.ts            # pure game state machine + update/render
      village.ts           # backdrop/scene drawing (houses, trees, ground)
      audio.ts             # WebAudio SFX (same pattern as Ahi, own copy)
      types.ts             # Vec, Phase, GameState, etc.
```

`engine.ts` is framework-free: `createState()`, `update(state, input, dt)`,
`render(ctx, state)`. The React component owns the rAF loop, keyboard/pointer
listeners, and mirrors HUD-relevant state into React state — same proven
pattern as Ahi but independently implemented.

### Game state machine

Phases drive everything; each phase has explicit enter/update/render:

```
idle --> lob --> ready --> swing --> flight --> resolve --> (next attempt | out | score)
   ^                                                                  |
   +-------------------- turn end / match end <------------------------+
```

- **lob**: gulli follows a fixed parabolic arc (~1.1s) to the hittable
  apex region; on landing back in the pit area it becomes `ready`.
- **swing**: player holds the strike key/pointer to charge a power meter
  (fills up then oscillates or clamps); a timing marker sweeps across an
  arc-position indicator. Releasing computes `contactQuality` from where in
  the hittable window the gulli was, and `power` from charge level.
- **flight**: gulli travels with scripted kinematics — initial velocity
  from power × quality, gravity pulls it down; landing position = f(angle,
  speed). An aim input (←/→ keys or pointer x-offset) sets launch angle.
- **resolve**: fielder catch checks during flight; on landing, nearest-
  fielder field check; then score in danda lengths or out.

Missed swings (release outside the window) consume an attempt without
entering `flight`. Three misses or a catch/field-out ends the turn.

### AI fielders

5 fielders at fixed formation positions (deep, mid, square-leg-ish spread
for flavor). Each has:

- `catchSkill` (0–1, slight per-fielder variance)
- A catch check during flight: probability rises when the gulli passes
  near a fielder's position and is still high; falls with shot speed and
  height at that point.
- A field check on landing: only the nearest fielder rolls, small
  probability scaled by how close the gulli landed to them.

All probabilities are constants at the top of `engine.ts` (`CATCH_BASE`,
`CATCH_SKILL_WEIGHT`, `FIELD_BASE`, etc.) so balancing is data-only. The AI
bats by running the same state machine with an auto-input policy (random
timing quality biased mid-skill, random angle/power within sane ranges) —
this guarantees the AI plays by identical rules.

### Village presentation

Canvas 2D, top-down-ish 3/4 view: gradient sky band at top, cluster of mud
houses (drawn rects + triangular thatch) and trees (circle canopies) framing
the field edges, dirt ground with subtle noise splotches for the playing
area. The pit is a small dark ellipse; gulli and danda are drawn wooden
sticks (rounded rects — no emoji exists for a stick); fielders and striker
are emoji characters (`fillText`) — 🧒/🧑 variants with skin-tone-free
defaults for consistency. This satisfies "emoji + scenery" while keeping
the signature props crisp.

### Scoring and match flow

- `dandaLength` constant (e.g., 40px); points = `floor(distance / dandaLength)`.
- `TARGET_SCORE = 100` (constant, tunable).
- Turns alternate player/AI; each side's HUD shows score; first to target
  wins; game-over overlay offers rematch.
- Best score persisted per mode in localStorage key `kautuka-gd-best`.

### Audio

Own `audio.ts` in the module (copy of Ahi's WebAudio helper pattern —
intentional duplication per the independence requirement): lob whoosh,
hit crack, catch thud, crowd-ish cheer on big shots (filtered noise),
whistle on out, win jingle. Mute toggle + `M` key, same UX as portal.

## Risks / Trade-offs

- [Hash routing breaks if the site is ever served under a different base]
  → Base path `/kautuka/` is already set; hash routes are relative to it.
- [Emoji rendering differs across platforms/fonts]
  → Fielders are decorative; gameplay uses drawn geometry, so fallback
  fonts degrade gracefully. Mitigation: keep emoji usage to characters only.
- [AI balance is guesswork until played]
  → All AI constants isolated in `engine.ts`; expect 1–2 tuning passes
  after first playtest.
- [Two input schemes (keyboard + pointer) can conflict]
  → Pointer position sets aim continuously; keyboard arrows nudge aim;
  strike is Space OR pointer-down/up — whichever is used first wins the
  attempt.
- [Flight kinematics look arcadey, not realistic]
  → Accepted: readability > realism for a portal game; the parabolic
  flight reads clearly as "gulli flying."

## Migration Plan

- Ahi's route changes from root to `#/ahi` — the old root URL now shows the
  portal home instead of the game directly. Acceptable: this is the
  intended portal behavior, and the game remains one click away.
- No data migration; `snake-best` localStorage key untouched.
