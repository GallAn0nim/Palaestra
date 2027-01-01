# weekly-guidance Specification

## Purpose

Tells the person, where a workout starts and where it ends, how the week is going and what is worth doing next.

## Requirements

### Requirement: Progress of the week on the start page
When the weekly targets are switched on and the history has at least one workout, the start page SHALL show for the current week the number of days with strength, mobility and cardio against their targets, counted exactly as in the statistics, above the routines and the presets.

#### Scenario: Middle of the week
- **WHEN** strength and mobility were each done on one day this week and the person opens the start page
- **THEN** it shows strength 1 of 2, mobility 1 of 3 and cardio 0 of 1

#### Scenario: First visit
- **WHEN** the history is empty
- **THEN** neither the progress nor a suggestion is shown

#### Scenario: History cannot be read
- **WHEN** the browser refuses access to the history
- **THEN** neither the progress nor a suggestion is shown, no zeros are shown in their place, and a session can still be started

#### Scenario: New week
- **WHEN** the application stays open from Sunday to Monday
- **THEN** the progress starts again from 0 without a reload

#### Scenario: Switched off
- **WHEN** the weekly targets are switched off
- **THEN** the start page shows neither the progress nor a suggestion

### Requirement: Suggestion for today
When the weekly targets are switched on, the start page SHALL suggest one group: of the groups below their target and not yet counted today, the one with the most missing days. With equal numbers, strength SHALL come before mobility and mobility before cardio. The suggestion SHALL NOT change the selection until the person accepts it, and accepting SHALL replace the selection with the exercises of that group and end the choice of a routine.

#### Scenario: Most missing days
- **WHEN** strength is at 1 of 2, mobility at 1 of 3 and cardio at 1 of 1, and nothing was done today
- **THEN** Mobility is suggested

#### Scenario: Equal numbers
- **WHEN** strength is at 0 of 2 and mobility at 1 of 3, and nothing was done today
- **THEN** Strength is suggested

#### Scenario: Accept
- **WHEN** Push-ups are selected and the person accepts the suggestion Mobility
- **THEN** exactly the 7 mobility exercises are selected, the preset Mobility is marked as active and the suggestion is marked as chosen

#### Scenario: Suggested group among others
- **WHEN** Mobility is suggested and the presets Strength and Mobility are active
- **THEN** the suggestion is not marked as chosen, and accepting it leaves exactly the 7 mobility exercises selected

#### Scenario: Routine with the same exercises
- **WHEN** Mobility is suggested and the person chooses a routine with exactly the 7 mobility exercises
- **THEN** the routine is marked as chosen and the suggestion is not

#### Scenario: Ignore
- **WHEN** the person does not accept the suggestion and starts a session
- **THEN** the session contains the exercises that were selected before

#### Scenario: Already done today
- **WHEN** mobility is at 1 of 3 and was done today, and strength and cardio have reached their targets
- **THEN** no group is suggested and the page says that today's part is done

#### Scenario: All targets reached
- **WHEN** all three targets of the week are reached
- **THEN** no group is suggested and the page says that the week is complete

### Requirement: Progress of the week on the summary
When the weekly targets are switched on, after a workout is saved, the summary SHALL show the progress of the week to which the workout belongs, including this workout.

#### Scenario: Target reached
- **WHEN** strength was at 1 of 2 days and the person finishes a strength session on another day
- **THEN** the summary shows strength 2 of 2 and marks it as reached

#### Scenario: Past midnight on Sunday
- **WHEN** a session starts on Sunday at 23:50 and ends on Monday
- **THEN** the summary shows the week that ended on Sunday

#### Scenario: Not saved
- **WHEN** the workout could not be saved, or nothing was done
- **THEN** the summary shows no progress of the week

#### Scenario: Switched off
- **WHEN** the weekly targets are switched off and a workout is saved
- **THEN** the summary shows no progress of the week, and the comparison and records as before
