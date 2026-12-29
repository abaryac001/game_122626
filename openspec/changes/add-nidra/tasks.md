# Tasks

## 1. 3D foundation

- [x] 1.1 Add `three`, `@react-three/fiber`, `@react-three/drei` dependencies; create `src/games3d/` skeleton with lazy-loaded `GameCanvas` and verify a blank scene renders on a test route
- [x] 1.2 Build the input layer (`src/games3d/controls/`): WASD camera-relative movement, mouse-drag/pointer-lock look, Space jump, E interact, P pause; verify on desktop
- [x] 1.3 Add touch controls: left virtual joystick (move), right-side drag (camera), on-screen jump/interact buttons; verify on a touch device or emulator
- [x] 1.4 Implement capsule-vs-collider movement (walkable bounds + box/circle colliders) and simple gravity/jump; verify the character cannot leave the map or clip through walls
- [x] 1.5 Build shared UI bar (`src/games3d/ui/`): pause/resume, stop, exit-to-portal, mute — matching the 2D games' placement and `P`/`M` keys; verify all controls work and pause freezes `update`
- [x] 1.6 Create the asset pipeline (`src/games3d/assets/`): GLTF loader with loading/error states, primitive fallbacks, and `MANIFEST.md` license tracking; verify a missing asset degrades gracefully
- [x] 1.7 Set up lighting/environment helpers (HDRI sky, dynamic point lights) and quality tiers (High/Med/Low with auto-select); verify Low tier disables post-processing and shadows
- [x] 1.8 Verify lazy loading: portal home and 2D routes do not download the 3D chunk (check network/build output)

## 2. Nidra world and player

- [x] 2.1 Author the village night map (`src/games/nidra/map/`): ground, paths, buildings, fences, hiding spots, waypoint graph; verify the player can traverse the whole map
- [x] 2.2 Source/create assets: cat protagonist model (original design), village props, lanterns, consoles; record all licenses in MANIFEST; verify scene reads as night village
- [x] 2.3 Implement player sim (`src/games/nidra/sim/`): movement stats per morph, battery carry state (one at a time), interact action; verify pickup → carry → install flow
- [x] 2.4 Implement battery + console objective: spawn batteries, install at consoles, track powered count, win when quota met; verify a full power-up sequence wins the round
- [x] 2.5 Implement morph pickups and forms (start with 3: e.g., mongoose/parrot/puppy — distinct speed/jump/size); verify morph changes model + stats and persists until round end

## 3. Threats and rivals

- [x] 3.1 Implement monster FSM (patrol → chase → search → patrol) with distance + FOV detection and occlusion raycasts; verify detection, chase, and lose-sight grace behavior
- [x] 3.2 Implement monster catch = round defeat, hiding spots = undetectable, and monster models (original night creatures); verify all three behaviors
- [x] 3.3 Implement AI rival players: waypoint navigation, battery→console loop, visible character + progress; verify rivals collect and power consoles on their own schedule
- [x] 3.4 Implement round timer, rival-wins defeat condition, scoring (consoles/batteries/morphs), and best-score persistence (`localStorage`); verify all end conditions

## 4. Presentation and audio

- [x] 4.1 Build scene components (`src/games/nidra/scene/`): animated cat + morph models, patrolling monsters, rival characters, glowing consoles, battery/animal pickups
- [x] 4.2 Add synthesized WebAudio SFX (pickup, install, morph, alert, caught, win/lose) with mute; verify audio works after user gesture
- [x] 4.3 Build HUD: batteries carried, consoles powered X/Y, timer, rival progress, morph indicator; verify all states display correctly
- [x] 4.4 Add overlays: idle instructions, pause, round win/lose with score + best, play-again; verify flow matches the 2D games' conventions

## 5. Portal integration and verification

- [x] 5.1 Register Nidra in the portal registry (`#/nidra`) with Sanskrit name, meaning, and description; update `PortalHome` card and README games table
- [x] 5.2 Run `npm run build` and `npm run lint`; verify both pass clean
- [x] 5.3 Headless-verify sim logic (battery/objective/AI) via tsx script like prior games; verify a full round can be won and lost
- [ ] 5.4 Manual playtest on desktop and mobile: movement feel, monster difficulty, rival competitiveness; tune scalars
- [x] 5.5 Verify original-IP checklist: no KatNap/Poppy Playtime names, models, or likenesses anywhere in assets or code

## Workflow follow-up

- Commit and push to trigger the GitHub Pages deploy.
- Archive the change after review to promote `nidra-gameplay` and `three-d-foundation` into `openspec/specs/`.
