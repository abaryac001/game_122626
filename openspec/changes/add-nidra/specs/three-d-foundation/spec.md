# Spec Delta

## Purpose

Defines the shared 3D runtime every Kautuka game builds on: rendering,
character control, presentation conventions, and lifecycle controls, so each
game only implements its own mechanics.

## ADDED Requirements

### Requirement: 3D scene rendering

The foundation SHALL render an interactive 3D scene in the browser using
WebGL, filling a responsive canvas that scales to the viewport while
preserving the scene's aspect ratio. The scene SHALL load lazily so that
visiting 2D game routes does not download the 3D stack.

#### Scenario: Game route loads 3D scene

- **WHEN** a user navigates to a 3D game route
- **WHEN** the scene initializes
- **THEN** a rendered 3D world is visible and interactive without leaving the
  page

#### Scenario: 2D routes stay lightweight

- **WHEN** a user visits the portal home or a 2D game route
- **THEN** no 3D engine code or assets are downloaded

### Requirement: Third-person character controller

The foundation SHALL provide a third-person controller supporting keyboard
movement (WASD or arrows) relative to the camera, mouse or drag look, a jump
action, and a touch joystick + look-drag scheme for mobile. Movement SHALL be
frame-rate independent and collision-aware enough to keep the character on
walkable ground.

#### Scenario: Keyboard movement

- **WHEN** the player holds a movement key
- **THEN** the character moves smoothly in the corresponding camera-relative
  direction at a consistent speed

#### Scenario: Jump

- **WHEN** the player presses the jump input while grounded
- **THEN** the character jumps and lands back on the ground

#### Scenario: Touch controls

- **WHEN** the game is played on a touch device
- **THEN** an on-screen joystick moves the character and a drag area controls
  the camera

### Requirement: Game lifecycle controls

Every 3D game SHALL provide pause/resume, stop, and exit-to-portal controls
with the same placement and keyboard conventions as the existing 2D games
(P key or on-screen button for pause). Pausing SHALL freeze all simulation,
including AI and animations.

#### Scenario: Pause freezes the world

- **WHEN** the player pauses during active play
- **THEN** all characters, enemies, timers, and animations freeze until resume

#### Scenario: Exit returns to portal

- **WHEN** the player activates exit
- **THEN** the browser navigates to the Kautuka portal home

### Requirement: Audio and settings conventions

3D games SHALL provide synthesized sound effects via WebAudio (no required
audio assets), a mute toggle (M key and button), and best-score persistence
in `localStorage` under a game-specific key.

#### Scenario: Mute persists during session

- **WHEN** the player toggles mute
- **THEN** all game audio stops or resumes immediately

### Requirement: Asset loading and fallback

The foundation SHALL load game assets (models, textures, environment maps)
through a centralized loader with loading and error states. If a model asset
fails to load, the game SHALL degrade gracefully (e.g., primitive fallback
mesh) rather than crash.

#### Scenario: Missing asset does not crash

- **WHEN** an asset fails to load
- **THEN** the game continues with a visible fallback representation and
  surfaces the failure in development logs

### Requirement: Performance budget

3D games SHALL maintain interactive frame rates on mid-range mobile devices
by budgeting draw calls, polygon counts, texture resolution, and post-processing
effects; quality settings SHALL be reducible on low-end devices.

#### Scenario: Low-quality mode

- **WHEN** the device reports limited capability or the player selects a
  reduced quality setting
- **THEN** visual effects scale down while gameplay remains fully functional
