# Spec Delta

## Purpose

Defines the observable behavior of Kambala (ಕಂಬಳ): a 3D buffalo-race game in
which the player runs Kambala-runner style alongside a buffalo pair down a
slushy village lane, competing against AI pairs.

## ADDED Requirements

### Requirement: Race format

The game SHALL present a point-to-point or short-circuit buffalo race on a
slushy village lane. The player controls a runner sprinting alongside a pair
of buffaloes toward the finish line, competing against at least one AI
buffalo pair in adjacent lanes.

#### Scenario: Race start

- **WHEN** a race begins
- **THEN** the player's buffalo pair and at least one AI pair start at the
  starting line and the runner begins alongside them

#### Scenario: Finish the race

- **WHEN** the player's buffalo pair crosses the finish line
- **THEN** the race ends, positions are recorded, and results are shown

### Requirement: Running mechanic

The player SHALL control the runner's pace and lane position relative to the
buffalo pair using rhythmic/hold inputs — speeding up, maintaining pace, and
recovering from stumbles. The runner SHALL remain alongside the buffaloes;
falling too far behind or colliding hazards SHALL cause a stumble that costs
speed.

#### Scenario: Pace management

- **WHEN** the player sustains good rhythmic input
- **THEN** the pair maintains top speed down the lane

#### Scenario: Stumble costs speed

- **WHEN** the runner hits an obstacle or loses rhythm
- **THEN** the pair slows temporarily and the runner must recover pace

### Requirement: Lane obstacles and hazards

The lane SHALL contain obstacles (logs, water channels, carts, spectators'
encroachments) requiring jump, dodge, or timing inputs. AI pairs SHALL face
equivalent hazards with their own success rates.

#### Scenario: Jump an obstacle

- **WHEN** the player times a jump over a lane obstacle
- **THEN** the pair clears it without losing speed

#### Scenario: AI pairs compete

- **WHEN** AI pairs traverse the course
- **THEN** they clear or hit obstacles with varied success, producing a
differentiated finish order

### Requirement: Village festival presentation

The race environment SHALL depict a Karnataka village festival: slushy water
track, spectators, pennants/bunting, festival lighting, and dust/slush
particle effects. The buffaloes and runner SHALL be original designs.

#### Scenario: Festival atmosphere

- **WHEN** the race is rendered
- **THEN** spectators, decorations, and water/slush effects communicate a
  village festival setting

### Requirement: Race structure and scoring

The game SHALL support multiple races or rounds (e.g., heats leading to a
final, or best-of series). Results SHALL include finish position and time.
Best result SHALL persist in `localStorage` under a game-specific key.

#### Scenario: Series progression

- **WHEN** the player completes a race
- **THEN** the result updates their standing and the next race/round begins
  or the series concludes with a champion

#### Scenario: Best result persists

- **WHEN** the player achieves a better result than stored
- **THEN** the best result survives page reload

### Requirement: Lifecycle and audio parity

The game SHALL provide pause/resume, stop, exit-to-portal, and mute controls
consistent with the three-d-foundation conventions, plus synthesized audio
for crowd, hoofbeats, jumps, and finish events.

#### Scenario: Pause during race

- **WHEN** the player pauses mid-race
- **THEN** all motion, AI, and timers freeze until resume
