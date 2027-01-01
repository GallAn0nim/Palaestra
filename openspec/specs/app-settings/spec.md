# app-settings Specification

## Purpose

Lets the person fit break lengths, cardio times, sounds and animations to themselves once, and keeps those choices on the device.

## Requirements

### Requirement: Adjustable durations
The person SHALL be able to set, in whole numbers: strength rest 10–300 s (default 90), transition 0–60 s (default 8), preparation 0–30 s (default 10), run 1–180 min (default 25) and walk 1–180 min (default 5). These durations SHALL apply to every session, except one from a routine with own durations.

#### Scenario: Changed rest is used
- **WHEN** the person sets the strength rest to 60 seconds and starts a strength session
- **THEN** rests last 60 seconds and the estimate on the start page matches

#### Scenario: Value outside the limits
- **WHEN** the person enters 5 as the strength rest and leaves the field
- **THEN** the field explains the allowed range and the last correct value stays in use

#### Scenario: Preparation never changed
- **WHEN** the person never changed the preparation time and starts a session
- **THEN** the preparation lasts 10 seconds

#### Scenario: Own preparation time
- **WHEN** the person had set the preparation time to 5 seconds before the default changed
- **THEN** the preparation still lasts 5 seconds

### Requirement: Sound and animation switches
The person SHALL be able to turn sounds and animations on and off. Sounds SHALL be on by default. Animations SHALL be on by default unless the system asks for reduced motion. The person's own choice SHALL win over the system preference.

#### Scenario: Reduced motion on first visit
- **WHEN** the system asks for reduced motion and the person has never changed the switch
- **THEN** animations are off

#### Scenario: Own choice wins
- **WHEN** the system asks for reduced motion and the person turns animations on
- **THEN** animations are on, also after reopening the page

### Requirement: Settings are remembered
Settings SHALL be kept on the device and SHALL take effect without a separate save action.

#### Scenario: Return the next day
- **WHEN** the person turns sounds off, closes the page and opens it the next day
- **THEN** sounds are off

#### Scenario: Damaged settings
- **WHEN** a stored setting is missing, unreadable or outside its limits
- **THEN** its default is used and the other settings are kept

#### Scenario: Storage is not available
- **WHEN** the browser does not allow storing data
- **THEN** the application works with the current settings until it is closed and says that they will not be remembered

### Requirement: Restore defaults
The person SHALL be able to restore the default durations, sounds, animations and visibility of the weekly targets with one action. The language, the exercise selection and the routines with their own durations SHALL stay unchanged.

#### Scenario: Restore
- **WHEN** the rest is 60 seconds, the language is English and the person restores the defaults
- **THEN** the rest is 90 seconds and the language is still English

#### Scenario: Routine with own durations
- **WHEN** a routine has an own strength rest of 60 seconds and the person restores the defaults
- **THEN** the routine still has a rest of 60 seconds

### Requirement: No settings change during a session
During a session only the sound switch SHALL be available, so a running plan does not change.

#### Scenario: Session is running
- **WHEN** a session is active
- **THEN** the settings cannot be opened and the sound can still be switched

### Requirement: Switch for the weekly targets
The settings SHALL have a switch that shows or hides the weekly targets in the whole application. It SHALL be off by default. Switching SHALL NOT change the history.

#### Scenario: Never switched
- **WHEN** the person never used the switch, also after updating from a version that always showed the targets
- **THEN** the weekly targets are hidden

#### Scenario: Switch on
- **WHEN** the person has workouts in the history and turns the switch on
- **THEN** the targets appear on the start page and in the statistics at once, with all earlier workouts counted

#### Scenario: Return the next day
- **WHEN** the person turns the switch on, closes the page and opens it the next day
- **THEN** the targets are shown
