# App settings

## ADDED Requirements

### Requirement: Settings page
The settings SHALL be an own page with an own address. It SHALL hold the preferences, the shared parameters with a way to the Exercises page, the training targets, the backup and installing.

#### Scenario: Refresh
- **WHEN** the person opens the settings and refreshes the page
- **THEN** the settings are shown again

#### Scenario: Phone
- **WHEN** the settings are shown on a 375 px wide screen in Polish or English
- **THEN** all sections are in one column and nothing scrolls sideways

### Requirement: Preparation and shared rests
The person SHALL be able to set, in whole seconds, the shared rest between sets 0–600 (default 90), the shared rest between exercises 0–600 (default 15), the change of sides 0–60 (default 8) and the preparation 0–30 (default 10). The change of sides and the preparation SHALL apply to every session. The rests SHALL apply to new sessions without a plan and to new plans. Values changed before this version SHALL be kept.

#### Scenario: Changed preparation is used
- **WHEN** the person sets the preparation to 5 seconds and starts a session from a plan
- **THEN** the preparation lasts 5 seconds

#### Scenario: Value outside the limits
- **WHEN** the person enters 700 as the rest between sets and leaves the field
- **THEN** the field explains the allowed range and the last correct value stays in use

#### Scenario: Kept after the update
- **WHEN** the person had set the strength rest to 120 seconds and the run to 40 minutes before the update
- **THEN** the shared rest between sets is 120 seconds and the own default of the run is 40 minutes

### Requirement: Restore default settings
The person SHALL be able to restore the default shared parameters, preparation, change of sides, sounds, animations and visibility of the training targets with one action. The language, the working session, the plans, the own defaults of exercises and the history SHALL stay unchanged.

#### Scenario: Restore
- **WHEN** the rest between sets is 60 seconds, the language is English and the person restores the defaults
- **THEN** the rest is 90 seconds and the language is still English

#### Scenario: Plan with other rests
- **WHEN** a plan has a rest of 60 seconds and the person restores the defaults
- **THEN** the plan still has a rest of 60 seconds

#### Scenario: Own defaults of an exercise
- **WHEN** Push-ups have own defaults of 3 × 10 and the person restores the defaults
- **THEN** Push-ups still have 3 × 10

## MODIFIED Requirements

### Requirement: No settings change during a session
During a session only the sound and the focus mode SHALL be available, so a running workout does not change.

#### Scenario: Session is running
- **WHEN** a session is active
- **THEN** the settings cannot be opened and the sound can still be switched

### Requirement: Switch for the weekly targets
The settings SHALL have a switch that shows or hides the training targets in the whole application. It SHALL be off by default. Switching SHALL NOT change the history.

#### Scenario: Never switched
- **WHEN** the person never used the switch
- **THEN** the training targets are hidden

#### Scenario: Switch on
- **WHEN** the person has workouts in the history and turns the switch on
- **THEN** the targets appear on the start page and in the statistics at once, with all earlier workouts counted

#### Scenario: Return the next day
- **WHEN** the person turns the switch on, closes the page and opens it the next day
- **THEN** the targets are shown

## REMOVED Requirements

### Requirement: Adjustable durations
**Reason**: Times of exercises are now parameters, and routines with own durations became plans.
**Migration**: Replaced by the requirement "Preparation and shared rests".

### Requirement: Restore defaults
**Reason**: Times of exercises are now parameters, and routines with own durations became plans.
**Migration**: Replaced by the requirement "Restore default settings".
