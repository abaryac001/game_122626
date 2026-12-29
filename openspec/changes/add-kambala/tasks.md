# Tasks

## 1. Race sim core

- [ ] 1.1 Create `src/games/kambala/` module with framework-free sim (`types.ts`, `engine.ts`): runner pace/stamina state, buffalo pair speed envelope, distance-along-track tracking; verify `npm run build` typechecks
- [ ] 1.2 Implement runner inputs: surge (hold), settle pace, jump/sidestep prompts; verify speed rises on surge, stamina drains, stumble applies penalty on exhaustion
- [ ] 1.3 Implement obstacle script on the course (logs, water channels, mud sections) with jump/dodge resolution and speed effects; verify cleared vs hit obstacles produce different outcomes
- [ ] 1.4 Implement AI buffalo pairs: pace profiles, per-obstacle reaction skill, stumble variance; verify 2 AI pairs produce a differentiated finish order across runs
- [ ] 1.5 Implement race positions (live standings by distance), finish detection, race timer, and results; verify a full race ends with correct positions

## 2. World and presentation

- [ ] 2.1 Build the festival village track scene: slushy lane, dirt sections, starting/finish gates, spectator crowds (instanced), pennants/bunting, festival lighting; verify it reads as a Karnataka village festival
- [ ] 2.2 Source/create buffalo pair + runner models (original designs, CC0-first, MANIFEST.md); implement galloping/bobbing animation and runner stride; verify at chase-cam distance
- [ ] 2.3 Add slush/dust/splash particle effects tied to speed and surface type; verify effects respond to pace and mud sections
- [ ] 2.4 Implement chase camera (behind-above-side framing of runner + pair) with speed-based FOV kick; verify framing stays readable at top speed
- [ ] 2.5 Add synthesized WebAudio: crowd ambience, hoofbeats, surge/stumble cues, jump whoosh, finish fanfare; verify mute works

## 3. Game flow and integration

- [ ] 3.1 Implement race series flow (heats/final or best-of per playtest), results screen with positions + time, rematch; verify a series can be completed end-to-end
- [ ] 3.2 Add HUD: position (1st/2nd/3rd), pace/stamina meter, distance progress, race timer; verify all elements update live
- [ ] 3.3 Wire foundation UI bar (pause/stop/exit/mute) and overlays (countdown, results, pause); verify pause freezes race + AI
- [ ] 3.4 Persist best result in localStorage (`kautuka-kambala-best`); verify it survives reload
- [ ] 3.5 Register Kambala in the portal registry (`#/kambala`) with name/meaning/description; update PortalHome card and README games table

## 4. Verification

- [ ] 4.1 Run `npm run build` and `npm run lint`; verify both pass clean
- [ ] 4.2 Headless-verify race sim via tsx script (like prior games): simulate full races, confirm finish order, stumbles, and series flow work
- [ ] 4.3 Manual playtest desktop + mobile: input feel, camera readability, difficulty vs AI; tune pace/stamina/AI scalars
- [ ] 4.4 Verify original-IP checklist and asset licenses recorded in MANIFEST.md

## Workflow follow-up

- Commit and push to trigger the GitHub Pages deploy.
- Archive the change after review (requires `add-nidra` applied first).
