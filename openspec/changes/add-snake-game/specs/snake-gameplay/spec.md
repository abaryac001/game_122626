# Spec Delta

## Purpose

Defines the observable behavior of the Snake game: board rules, movement,
food, scoring, collisions, game modes, controls, audio, and presentation.

## ADDED Requirements

### Requirement: Board and movement

The game SHALL present a square grid board and move the snake one cell per
tick in its current direction. The snake SHALL have a head and a body of at
least one segment, and the body SHALL follow the path of the head.

#### Scenario: Snake advances each tick

- **WHEN** the game is running
- **THEN** the snake's head moves one cell in the current direction on every tick

#### Scenario: Body follows the head

- **WHEN** the snake moves without eating food
- **THEN** every body segment occupies the cell the segment ahead of it previously occupied, and the tail cell is vacated

### Requirement: Direction control

The player SHALL be able to change the snake's direction using the arrow keys
or WASD. A direction change SHALL NOT reverse the snake directly onto itself,
and rapid successive inputs SHALL be honored in order.

#### Scenario: Valid turn is applied

- **WHEN** the player presses a direction key perpendicular to the current direction while the game is running
- **THEN** the snake turns in that direction on the next tick

#### Scenario: Reversal is rejected

- **WHEN** the player presses a direction key opposite to the current direction
- **THEN** the snake continues in its current direction

### Requirement: Wrap-around edges

The board edges SHALL wrap: a snake segment moving off one edge SHALL re-enter
from the opposite edge. Board edges SHALL NOT cause game over.

#### Scenario: Crossing the right edge

- **WHEN** the snake's head moves past the rightmost column
- **THEN** the head re-enters at the leftmost column of the same row

#### Scenario: Crossing any edge does not end the game

- **WHEN** the snake crosses any board edge while no other collision occurs
- **THEN** the game continues running

### Requirement: Food and growth

The game SHALL place food on a free board cell. When the snake's head enters
the food cell, the snake SHALL grow by one segment, the score SHALL increase
by one, and new food SHALL appear on a free cell.

#### Scenario: Eating food grows the snake

- **WHEN** the snake's head moves onto the food cell
- **THEN** the snake length increases by one, the score increases by one, and food respawns on a free cell

#### Scenario: Food never spawns on occupied cells

- **WHEN** food is (re)spawned
- **THEN** it occupies a cell not containing the snake, an obstacle, or another food item

### Requirement: Scoring and game speed

The score SHALL equal the number of food items eaten. Game speed SHALL
increase as the score grows, down to a minimum tick interval.

#### Scenario: Speed increases with score

- **WHEN** the player eats additional food
- **THEN** the interval between ticks decreases until it reaches the minimum speed

### Requirement: Collision and game over

The game SHALL end when the snake's head enters a cell occupied by its own
body or by an obstacle. A tail cell that is about to be vacated SHALL NOT
count as a collision when the snake is not growing. After game over, the
player SHALL be able to restart.

#### Scenario: Self-collision ends the game

- **WHEN** the snake's head enters a body cell that will not be vacated this tick
- **THEN** the game status becomes game over and the final score is shown

#### Scenario: Restart after game over

- **WHEN** the player presses Enter or a direction key after game over
- **THEN** a new game starts with the snake reset to its initial position and score reset to zero

### Requirement: Game modes

The player SHALL be able to choose between at least two modes: Classic
(wrap-around edges, no obstacles) and Obstacles (wrap-around edges plus
static obstacle blocks). Obstacles SHALL kill the snake on contact and SHALL
be added as the score increases, up to a maximum count. Switching modes SHALL
restart the current game.

#### Scenario: Obstacles kill on contact

- **WHEN** the snake's head enters a cell containing an obstacle
- **THEN** the game ends

#### Scenario: Obstacles accumulate with score

- **WHEN** the player eats food in Obstacles mode
- **THEN** additional obstacle blocks appear periodically until the maximum obstacle count is reached

#### Scenario: Switching mode mid-game restarts

- **WHEN** the player selects a different mode while a game is in progress
- **THEN** the game restarts immediately in the newly selected mode

### Requirement: Controls and game states

The game SHALL support the states idle, running, paused, and game over.
Arrow keys or WASD SHALL start the game from idle or game over. Space SHALL
toggle pause while running. Enter SHALL restart from a non-running state.

#### Scenario: Pause and resume

- **WHEN** the player presses Space while the game is running
- **THEN** the game pauses and pressing Space again resumes it

#### Scenario: Start from idle

- **WHEN** the player presses Space or a direction key while the game is idle
- **THEN** the game begins running

### Requirement: Audio feedback

The game SHALL play sound effects for eating food, game over, starting, and
switching modes, generated without external audio files. The player SHALL be
able to mute and unmute audio.

#### Scenario: Sound on eating

- **WHEN** the snake eats food while sound is enabled
- **THEN** an audible eat sound effect plays

#### Scenario: Mute toggle

- **WHEN** the player activates the mute control or presses M
- **THEN** subsequent sound effects are silenced until unmuted

### Requirement: Best score persistence

The game SHALL persist the player's highest score across sessions and display
it alongside the current score.

#### Scenario: Best score survives reload

- **WHEN** the player achieves a new best score and reloads the page
- **THEN** the best score display shows the previously achieved score

### Requirement: Presentation

The game SHALL render the board, snake, food, and obstacles on an HTML canvas
with a score HUD, mode selector, mute control, and overlay messages for idle,
paused, and game-over states. The board SHALL scale to fit smaller viewports.

#### Scenario: Game over overlay

- **WHEN** the game ends
- **THEN** an overlay displays the final score and restart instructions over the frozen board
