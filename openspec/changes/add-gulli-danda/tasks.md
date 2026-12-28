# Tasks

## 1. Portal shell

- [x] 1.1 Create `src/portal/` with a game registry (id, name, Sanskrit name, description, component, route) and a `useHashRoute` hook; verify `#/` and `#/ahi` both resolve
- [x] 1.2 Build `PortalHome` listing registered games as cards; verify Ahi and Gulli Danda appear and are clickable
- [x] 1.3 Update `src/App.tsx` to route between home and games via hash; verify direct load of `#/gulli-danda` renders the game and a back control returns home
- [x] 1.4 Move/re-export the Ahi component under the registry without changing its internals; verify Ahi still plays identically at `#/ahi`

## 2. Gulli Danda engine

- [x] 2.1 Create `src/games/gulli-danda/` module with `types.ts` and `engine.ts` (framework-free state machine: idle/lob/ready/swing/flight/resolve); verify `npm run build` typechecks
- [x] 2.2 Implement the lob phase (automatic parabolic toss into hittable window) and attempt counter; verify 3 misses end the turn
- [x] 2.3 Implement swing input: hold-to-charge power, release-to-strike, timing-window contact quality, and left/right aim; verify good/bad timing produces hit vs miss
- [x] 2.4 Implement flight kinematics and landing-position calculation from power × quality × angle; verify distance grows with power and timing
- [x] 2.5 Implement scoring in danda lengths, alternating player/AI turns, race to target score, and win/rematch flow; verify a match can be won and restarted

## 3. AI fielding

- [x] 3.1 Implement 5-fielder formation with per-fielder catch skill and airborne catch probability scaled by shot difficulty; verify weak shots get caught more often than powerful ones
- [x] 3.2 Implement the post-landing field-out check for the nearest fielder; verify landed gullis near fielders can end the turn as outs
- [x] 3.3 Implement the AI batting policy (auto timing/angle/power within sane ranges) reusing the same state machine; verify AI turns resolve and score

## 4. Presentation and audio

- [x] 4.1 Build `village.ts` scene renderer: sky, mud houses, trees, dirt ground, pit; verify the backdrop draws behind gameplay
- [x] 4.2 Render gulli/danda as wooden-stick sprites, striker/fielders as emoji, plus aim indicator and power/timing meters; verify all phases are visually readable
- [x] 4.3 Add `audio.ts` WebAudio SFX (lob, hit, catch, score, out, win) with mute toggle; verify sounds play after user gesture and mute silences them
- [x] 4.4 Add HUD (scores, target, turn indicator, attempts remaining) and overlays (idle, game over, win); verify states match the spec
- [x] 4.5 Persist best score in localStorage (`kautuka-gd-best`); verify it survives reload

## 5. Verification

- [x] 5.1 Run `npm run build` and `npm run lint`; verify both pass clean
- [ ] 5.2 Manual playtest: complete a full match vs AI, confirm catch/field/scoring feel balanced; tune AI constants if needed
- [ ] 5.3 Verify on the deployed site that `#/` lists both games and `#/gulli-danda` plays end-to-end

## Workflow follow-up

- Commit and push to trigger the GitHub Pages deploy.
- Archive the change after review to promote `gulli-danda` and `game-portal` into `openspec/specs/`.
