# Backup reminder

## Purpose

Reminds the person to make a backup, because the data lives in only one browser.

## ADDED Requirements

### Requirement: Offer after every ten sessions
After the 10th, 20th and every further tenth completed session the summary SHALL offer to export a backup or to do it later. It SHALL NOT cover the results or stop the person from leaving. Partial sessions and workouts added by hand SHALL NOT count. The same ten SHALL be offered once.

#### Scenario: Tenth session
- **WHEN** nine sessions were completed without an offer and the person completes the tenth
- **THEN** the summary offers the export

#### Scenario: Later
- **WHEN** the person chooses later, refreshes the page and completes the 11th session
- **THEN** no offer appears until the 20th session

#### Scenario: Export from the offer
- **WHEN** the person exports from the offer
- **THEN** the file is saved or shared as from the settings, with the session just done, and the offer disappears

#### Scenario: Deleted workout
- **WHEN** the offer appeared after the tenth session, the person deletes a workout and completes another session
- **THEN** the offer does not appear again for the tenth

#### Scenario: Session not saved
- **WHEN** the workout could not be saved
- **THEN** no offer appears, and the ways to save the workout are shown as before

### Requirement: Switch for the reminder
The settings SHALL have a switch for the reminder, on by default, next to the backup. Switching it on, importing, refreshing and opening a plan SHALL NOT cause an offer. After switching it on, the next offer SHALL come at the next full ten.

#### Scenario: Switched off
- **WHEN** the reminder is off and the person completes the 20th session
- **THEN** no offer appears, and the export in the settings is available

#### Scenario: Switched on later
- **WHEN** the person switches it on after 24 sessions
- **THEN** the next offer appears after the 30th

#### Scenario: Import
- **WHEN** the person imports a history of 40 sessions
- **THEN** no offer appears before the 50th
