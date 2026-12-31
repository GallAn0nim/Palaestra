# offline-install Specification

## Purpose

Makes the application start from the home screen and work without a connection, and keeps it up to date without disturbing a workout.

## Requirements

### Requirement: Installing
The application SHALL be installable in browsers that support it, with the name Palaestra, its own icon and a window without browser controls.

#### Scenario: Start from the home screen
- **WHEN** the person installs the application on a phone and opens it from the home screen
- **THEN** it opens in its own window on the start page

### Requirement: Help with installing
The settings SHALL offer installing where the browser allows starting it, and otherwise show short instructions for the device. In an installed application this SHALL NOT be shown.

#### Scenario: Browser with an install prompt
- **WHEN** the browser allows the application to start installing and the person chooses to install
- **THEN** the browser's install window opens

#### Scenario: iPhone
- **WHEN** the person opens the settings in Safari on an iPhone
- **THEN** the steps for adding to the Home Screen are shown

#### Scenario: History already in Safari
- **WHEN** Safari on an iPhone already holds workouts
- **THEN** the instructions say to export a backup first and import it in the installed application

### Requirement: Working offline
After one complete visit, the whole application SHALL work without a connection: training, saving, statistics, export and import.

#### Scenario: Training without a connection
- **WHEN** the person visited the application once, has no connection now, and opens it
- **THEN** a whole session can be done, is saved, and appears in the calendar

#### Scenario: Connection lost during the first visit
- **WHEN** the connection breaks before everything was stored
- **THEN** the open page goes on working and storing is completed on a later visit

### Requirement: Updates
When a new version is ready, the application SHALL offer to use it and SHALL switch only after the person agrees, or when all its windows were closed. It SHALL NOT offer or load a new version during a session.

#### Scenario: New version during a session
- **WHEN** a new version becomes ready while a session is active
- **THEN** nothing changes during the session, and the offer appears after the summary

#### Scenario: Agree to update
- **WHEN** the person agrees to the new version
- **THEN** the application reloads in the new version with the history, settings and selection unchanged

### Requirement: Offline support is optional
If the browser does not support or refuses offline storage, the application SHALL work normally with a connection.

#### Scenario: Refused
- **WHEN** offline support cannot be set up
- **THEN** no error interrupts the person and all other functions work
