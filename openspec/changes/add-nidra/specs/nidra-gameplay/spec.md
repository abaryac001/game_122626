# Spec Delta

## Purpose

Defines the observable behavior of Nidra (निद्रा): a third-person 3D survival
game where an original village cat collects batteries, powers consoles,
evades monsters, morphs into animal forms, and competes with AI rivals.

## ADDED Requirements

### Requirement: World and exploration

The game SHALL present an explorable night-time village environment containing
battery pickups, power consoles, animal morph pickups, hiding spots, and
patrolling monsters. The player SHALL move through the world in third person
using the foundation controller.

#### Scenario: Explore the village

- **WHEN** a round begins
- **THEN** the player can walk, run, and jump through the village map and see
  batteries, consoles, animals, and patrolling monsters

### Requirement: Battery and console objective

Batteries SHALL be collectible pickups that the player carries one at a time.
Carrying a battery to a console and installing it SHALL power that console.
Powering all consoles (or a defined quota) SHALL stop the "smoke machine" and
win the round. Collecting a battery while already carrying one SHALL be
impossible until the carried battery is installed.

#### Scenario: Install a battery

- **WHEN** the player carries a battery to an unpowered console and interacts
- **THEN** the console powers on, the battery is consumed, and progress toward
  the objective increases

#### Scenario: Win the round

- **WHEN** the player powers the required number of consoles
- **THEN** the smoke machine stops and the player wins the round

### Requirement: Monster threats

Patrolling monsters SHALL detect the player within a sight range and chase on
detection. A monster that reaches the player SHALL end the round in defeat.
Breaking line of sight SHALL cause a chasing monster to lose the player after
a grace period. Hiding spots SHALL make the player undetectable while occupied.

#### Scenario: Monster catches the player

- **WHEN** a chasing monster reaches the player
- **THEN** the round ends in defeat

#### Scenario: Lose the monster

- **WHEN** a chasing monster loses sight of the player for the grace period
- **THEN** the monster returns to patrol

#### Scenario: Hide from monsters

- **WHEN** the player enters a hiding spot
- **THEN** monsters cannot detect the player until the player leaves

### Requirement: Morph system

Animal and monster pickups SHALL be collectible around the map. Collecting
one SHALL transform the player into an alternate form — animal forms (e.g.,
mongoose, parrot, puppy) and monster forms (e.g., shadow hound, ghost wisp,
night owl) — each with distinct movement stats (speed, jump height, or size)
and form-specific traits (e.g., ghost form is undetectable by monsters).
Morphs SHALL persist until changed or the round ends, and SHALL NOT affect
the battery/console objective.

#### Scenario: Morph into an animal

- **WHEN** the player collects an animal pickup
- **THEN** the player's character model and movement stats change to that
  animal's form

#### Scenario: Morph into a monster

- **WHEN** the player collects a monster essence pickup
- **THEN** the player's character model changes to that monster's form and
  its form-specific trait applies (e.g., stealth or monster intimidation)

### Requirement: Monster variety

The game SHALL include more than one type of patrolling monster threat, with
distinct detection ranges, speeds, or behaviors, so players must adapt
tactics rather than learn a single patrol pattern.

#### Scenario: Different monsters threaten differently

- **WHEN** the player encounters different monster types
- **THEN** they exhibit visibly and mechanically distinct pursuit behavior
  (e.g., fast skirmishers vs slow trackers)

### Requirement: Rival players

At least one AI-controlled rival SHALL compete in the same round, collecting
batteries and powering consoles on its own schedule. The player SHALL be able
to see rival progress. If a rival completes the objective first, the player
SHALL lose the round.

#### Scenario: Rival wins the race

- **WHEN** an AI rival powers the required consoles before the player
- **THEN** the round ends with the rival victorious

### Requirement: Round flow and scoring

A round SHALL have a time limit. The player's score SHALL reflect consoles
powered, batteries delivered, and morphs collected. Best score SHALL persist
in `localStorage`. Starting a new round SHALL reset the world state.

#### Scenario: Time expires

- **WHEN** the round timer reaches zero before the objective completes
- **THEN** the round ends and the final score is recorded

#### Scenario: Best score persists

- **WHEN** the player achieves a score higher than the stored best
- **THEN** the best score updates and survives page reload

### Requirement: Original characters only

All characters, monsters, animals, and rivals SHALL be original designs created
for Kautuka. No characters, likenesses, names, or assets from existing
licensed games (including Poppy Playtime / KatNap) SHALL be used.

#### Scenario: No copied IP

- **WHEN** reviewing shipped assets and code
- **THEN** every character and creature is an original Kautuka design

### Requirement: Presentation

The game SHALL use realistic-style lighting and environments appropriate to a
night village, with synthesized audio for pickups, morphs, alerts, and win/lose
events, consistent with the three-d-foundation conventions.

#### Scenario: Night atmosphere

- **WHEN** the round is rendered
- **THEN** the scene reads as night-time with warm light sources (windows,
  lanterns, consoles) against a dark environment
