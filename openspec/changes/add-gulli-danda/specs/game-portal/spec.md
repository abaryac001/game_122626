# Spec Delta

## Purpose

Defines the Kautuka portal shell that hosts multiple games: a home listing,
navigation between the portal and individual games, and shared branding.

## ADDED Requirements

### Requirement: Game registry and home view

The portal SHALL display a home view listing every available game with its
name, short description, and a way to launch it. Games SHALL be registered
in one place so adding a game requires only registering it.

#### Scenario: Home lists all games

- **WHEN** the player opens the portal root
- **THEN** every registered game is shown as a selectable entry

#### Scenario: Launching a game

- **WHEN** the player selects a game from the home view
- **THEN** the portal navigates to that game's view

### Requirement: Routing between portal and games

Each game SHALL have its own addressable route within the site, and the
player SHALL be able to return to the portal home from any game. Routes
SHALL work on static hosting without server-side configuration.

#### Scenario: Direct game URL

- **WHEN** the player navigates directly to a game's route
- **THEN** that game loads without requiring prior navigation through the home view

#### Scenario: Return to portal

- **WHEN** the player activates the portal/back control from inside a game
- **THEN** the home view is shown

### Requirement: Portal branding

The portal SHALL present the Kautuka name and identity consistently across
the home view and inside games, and each game MAY display its own title and
Sanskrit name.

#### Scenario: Consistent branding

- **WHEN** the player views the home page or any game
- **THEN** the Kautuka identity is visible
