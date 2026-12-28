# Spec Delta

## Purpose

Defines the observable behavior of the Gulli Danda game: turn structure,
hitting mechanic, AI fielding, scoring, match flow, and village
presentation.

## ADDED Requirements

### Requirement: Turn structure

Each turn SHALL begin with the gulli automatically lobbed into the air from
the striking pit. The player SHALL have up to 3 hit attempts per turn. A turn
SHALL end when the gulli is caught by a fielder, the player fails all
attempts, or a fielder successfully fields the landed gulli.

#### Scenario: Lob starts the turn

- **WHEN** a player turn begins
- **THEN** the gulli is tossed into the air along a predictable arc and becomes hittable after a short wind-up

#### Scenario: Three misses end the turn

- **WHEN** the player fails to make contact on three consecutive attempts
- **THEN** the turn ends and play passes to the AI

### Requirement: Hitting mechanic

The player SHALL charge swing power by holding the strike control and SHALL
release to swing. Contact quality SHALL depend on releasing while the gulli
is inside the hittable window of its arc. The player SHALL be able to aim
the shot left or right of straight ahead.

#### Scenario: Well-timed release makes contact

- **WHEN** the player releases the strike control while the gulli is inside the hittable window
- **THEN** the gulli is struck and flies downfield

#### Scenario: Poorly timed release misses

- **WHEN** the player releases while the gulli is outside the hittable window
- **THEN** no contact occurs and the attempt is consumed

#### Scenario: Aiming changes launch direction

- **WHEN** the player holds a direction input before releasing
- **THEN** the struck gulli travels at an angle away from straight ahead

### Requirement: Shot distance and outcome

A successful hit SHALL send the gulli flying a distance determined by swing
power and contact quality. The gulli SHALL land at a position determined by
aim and distance, after which scoring and fielding resolution occur.

#### Scenario: Power and timing affect distance

- **WHEN** the player hits with higher charged power and better timing
- **THEN** the gulli travels farther downfield

### Requirement: AI fielding

AI fielders SHALL be positioned across the field and SHALL attempt to catch
the gulli while it is airborne. Catch likelihood SHALL be higher for easier
shots (shorter distance, central landing zone) and lower for difficult
shots. After the gulli lands, the nearest fielder SHALL have a chance to
field it, ending the turn as an out.

#### Scenario: Easy shot is caught

- **WHEN** the gulli is hit weakly or lands in a crowded central area
- **THEN** an AI fielder has a meaningful chance to catch it in the air

#### Scenario: Difficult shot escapes

- **WHEN** the gulli is hit with high power and good timing to an open area
- **THEN** catch probability is low and the shot likely scores distance

#### Scenario: Fielder fields a landed gulli

- **WHEN** the gulli lands near an AI fielder and the fielding check succeeds
- **THEN** the turn ends as an out for the player

### Requirement: Scoring and match flow

Scored distance SHALL be measured in danda lengths (one danda length equals
one point). The player and AI SHALL alternate turns, and the first side to
reach the target score SHALL win the match. A new match SHALL be startable
after game over.

#### Scenario: Distance converts to points

- **WHEN** the player's gulli comes to rest uncaught and unfielded
- **THEN** the distance from the pit to the landing point divided by one danda length is added to the player's score

#### Scenario: Race to target

- **WHEN** either side's score reaches the target
- **THEN** that side wins and the match ends

### Requirement: Presentation

The game SHALL render a top-down village scene — sky, mud houses, trees, and
dirt ground — with the gulli, danda, striking pit, and fielder characters
visible. Characters MAY use emoji or drawn sprites; the gulli and danda
SHALL be visually distinct wooden sticks.

#### Scenario: Village scene renders

- **WHEN** the game view is displayed
- **THEN** the scene shows a village backdrop with the striking pit and positioned fielders

### Requirement: Audio and best score

The game SHALL play synthesized sound effects for key events (lob, hit,
catch, score, out, win) via the Web Audio API, with a mute toggle. The
player's best match score SHALL persist across sessions.

#### Scenario: Best score persists

- **WHEN** the player achieves a new best score and reloads
- **THEN** the best score display reflects the previous achievement
