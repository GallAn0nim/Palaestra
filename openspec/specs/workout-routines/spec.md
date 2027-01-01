# workout-routines Specification

## Purpose

Lets the person build named routines from the available exercises, keep them on the device and train with them.

## Requirements

### Requirement: List of routines
The Routines page SHALL show every routine with its name, number of exercises and estimated time, and SHALL let the person add, edit and delete routines.

#### Scenario: Routine in the list
- **WHEN** the person has a routine "Monday" with 5 exercises
- **THEN** the page shows Monday with 5 exercises and its estimated time

#### Scenario: No routines
- **WHEN** there are no routines
- **THEN** the page explains what a routine is and offers to add the first one

### Requirement: Adding and editing a routine
The form of a routine SHALL have two sections: the name with the settings, and the exercises. A routine SHALL have a name of 1–40 characters, not counting spaces around it, and at least one exercise. Changes SHALL apply only after saving. Exercises SHALL be kept in catalogue order.

#### Scenario: Add a routine
- **WHEN** the person enters the name Monday, chooses Squats and then Push-ups, and saves
- **THEN** the list shows Monday with 2 exercises, and its sessions start with Push-ups

#### Scenario: Name missing
- **WHEN** the person saves a routine whose name is empty or contains only spaces
- **THEN** nothing is saved and the form says that a name is needed

#### Scenario: No exercises
- **WHEN** the person saves a routine without exercises
- **THEN** nothing is saved and the form says that at least one exercise is needed

#### Scenario: Cancel
- **WHEN** the person changes a routine and closes the form without saving
- **THEN** the routine is unchanged

### Requirement: Settings of a routine
A routine SHALL follow the general durations by default, and the form SHALL then show them as unavailable for editing. The person SHALL be able to turn on own durations for the routine: strength rest, transition, preparation, run and walk, with the same limits as in the general settings. Own durations SHALL start from the general ones.

#### Scenario: General settings
- **WHEN** a routine follows the general durations and the person changes the general strength rest from 90 to 120 seconds
- **THEN** the next session of the routine has rests of 120 seconds

#### Scenario: Own settings
- **WHEN** the person turns on own durations, sets the strength rest to 60 seconds and saves, and the general rest is 90 seconds
- **THEN** sessions of the routine have rests of 60 seconds, and sessions without it have rests of 90 seconds

#### Scenario: Back to the general settings
- **WHEN** the person turns own durations off and saves
- **THEN** the routine follows the general durations again

#### Scenario: Value outside the limits
- **WHEN** the person enters 5 as the strength rest of the routine and tries to save
- **THEN** nothing is saved and the field explains the allowed range

### Requirement: Deleting a routine
Deleting a routine SHALL ask for confirmation with its name. It SHALL NOT change the history, the statistics or an unfinished session.

#### Scenario: Delete after training
- **WHEN** the person did a workout with the routine Monday and then deletes the routine
- **THEN** the workout and its exercises stay in the calendar and in the statistics

#### Scenario: Change of mind
- **WHEN** the person does not confirm
- **THEN** the routine stays

#### Scenario: Chosen routine
- **WHEN** the routine chosen on the start page is deleted
- **THEN** its exercises stay selected, no routine is chosen and the general durations apply

### Requirement: Choosing a routine for a session
The start page SHALL offer the routines in their own section above the presets and the single exercises. Choosing a routine SHALL replace the selection with its exercises and mark the routine as chosen. Choosing the chosen routine again SHALL end the choice and leave no exercise selected, unless its exercises were changed for this session. Without routines, the section SHALL lead to the Routines page.

#### Scenario: Choose and start
- **WHEN** Cat-Cow is selected, and the person chooses the routine Monday with Push-ups and Squats and starts
- **THEN** the session contains exactly Push-ups and Squats, with the durations of the routine

#### Scenario: Chosen routine is clicked again
- **WHEN** the routine Monday has own rests of 60 seconds, is chosen and unchanged, and the person chooses it again
- **THEN** no routine is chosen, no exercise is selected and rests have the general length

#### Scenario: Single exercises
- **WHEN** no routine is chosen and the person selects single exercises and starts
- **THEN** the session contains those exercises with the general durations

#### Scenario: Return the next day
- **WHEN** the person chooses a routine, closes the page and opens it again
- **THEN** the routine is still chosen

#### Scenario: Chosen routine is edited
- **WHEN** the person adds Squats to the chosen routine and saves it
- **THEN** Squats are selected on the start page

#### Scenario: First visit
- **WHEN** there are no routines
- **THEN** the section leads to the Routines page, and single exercises can be chosen as before

### Requirement: Changing the exercises before the start
Adding or removing exercises after choosing a routine SHALL change only the next session. The routine SHALL stay chosen, its durations SHALL stay in use, and the start page SHALL say that it was changed for this session. Choosing another routine, a preset, the suggestion or Clear SHALL end the choice. A preset chosen then SHALL start a new selection with exactly its exercises.

#### Scenario: One exercise less
- **WHEN** the routine Monday has own rests of 60 seconds and the person removes Squats before the start
- **THEN** the session has no Squats and rests of 60 seconds, the page says that Monday was changed for this session, and the saved routine still contains Squats

#### Scenario: Back to the routine
- **WHEN** the person chooses the changed routine again
- **THEN** the routine stays chosen, exactly its exercises are selected and it is no longer shown as changed

#### Scenario: Preset instead
- **WHEN** the routine Monday has own rests of 60 seconds and the person chooses the preset Strength
- **THEN** no routine is chosen, exactly the 5 strength exercises are selected and rests have the general length

### Requirement: Workouts do not depend on routines
A session started from a routine SHALL be saved in the history exactly like a session of single exercises.

#### Scenario: Same exercises
- **WHEN** the person does Push-ups once from a routine and once as a single exercise
- **THEN** both workouts count together in the totals, progress and records of Push-ups

#### Scenario: Interrupted session
- **WHEN** a session from a routine is interrupted and the routine is changed or deleted before resuming
- **THEN** the session resumes with its original exercises and durations

### Requirement: Routines are remembered
Routines SHALL be kept on the device.

#### Scenario: Return the next day
- **WHEN** the person adds a routine, closes the page and opens it the next day
- **THEN** the routine is there

#### Scenario: Damaged routine
- **WHEN** one stored routine cannot be read
- **THEN** the other routines are shown and the application works normally

#### Scenario: Storage is not available
- **WHEN** the browser does not allow storing data
- **THEN** routines work until the application is closed, and the page says that they will not be remembered
