# workout-routines Specification

## Purpose

Lets the person build named routines from the available exercises, keep them on the device and train with them.

## Requirements

### Requirement: List of routines
The Routines page SHALL show every routine with its name, number of exercises and estimated time, and SHALL let the person add, edit and delete routines. The name of a routine SHALL open its details.

#### Scenario: Routine in the list
- **WHEN** the person has a routine "Monday" with 5 exercises
- **THEN** the page shows Monday with 5 exercises and its estimated time

#### Scenario: No routines
- **WHEN** there are no routines
- **THEN** the page explains what a routine is and offers to add the first one

### Requirement: Adding and editing a routine
The form of a routine SHALL have two sections: the name with the settings, and the exercises. A routine SHALL have a name of 1–40 characters, not counting spaces around it, and at least one exercise. Changes SHALL apply only after saving. A new routine SHALL have its exercises in catalogue order. Exercises added to an existing routine SHALL go after its other exercises, which SHALL keep their order.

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

#### Scenario: Exercise added to an ordered routine
- **WHEN** the routine Monday has Squats before Rows, and the person adds Push-ups in the form and saves
- **THEN** the order of Monday is Squats, Rows, Push-ups

#### Scenario: Exercise ticked off and on again
- **WHEN** the routine Monday has Squats before Rows, and the person removes Squats, adds them again in the form and saves
- **THEN** the order of Monday is still Squats, Rows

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
Adding or removing exercises after choosing a routine SHALL change only the next session. The routine SHALL stay chosen, its durations and order SHALL stay in use, and the start page SHALL say that it was changed for this session. Added exercises SHALL go after those of the routine. Choosing another routine, a preset, the suggestion or Clear SHALL end the choice. A preset chosen then SHALL start a new selection with exactly its exercises.

#### Scenario: One exercise less
- **WHEN** the routine Monday has own rests of 60 seconds and the person removes Squats before the start
- **THEN** the session has no Squats and rests of 60 seconds, the page says that Monday was changed for this session, and the saved routine still contains Squats

#### Scenario: Back to the routine
- **WHEN** the person chooses the changed routine again
- **THEN** the routine stays chosen, exactly its exercises are selected and it is no longer shown as changed

#### Scenario: Preset instead
- **WHEN** the routine Monday has own rests of 60 seconds and the person chooses the preset Strength
- **THEN** no routine is chosen, exactly the 5 strength exercises are selected and rests have the general length

#### Scenario: One exercise more
- **WHEN** the chosen routine Monday has Squats before Rows and the person adds Push-ups before the start
- **THEN** the session runs Squats, Rows and then Push-ups, and the saved routine has no Push-ups

#### Scenario: Removed and added again
- **WHEN** the chosen routine Monday has Squats before Rows, and the person removes Squats and adds them again
- **THEN** the plan shows Squats before Rows and Monday is not shown as changed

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

### Requirement: Details of a routine
The details of a routine SHALL show its name, the numbers of exercises and stages, the estimated time, the strength rest, transition and preparation, and its exercises in order, each with its length. The numbers SHALL be the same as in the session plan. The person SHALL be able to open the form of the routine there and to return to the list. The details SHALL NOT start a session or change the chosen routine.

#### Scenario: Open the details
- **WHEN** the routine Monday has Squats and then Couch Stretch, and the person selects its name on the Routines page
- **THEN** the details show Monday, 2 exercises, 5 stages, the estimated time, the lengths of the breaks, and Squats before Couch Stretch

#### Scenario: Own durations
- **WHEN** Monday has an own strength rest of 60 seconds and the general one is 90 seconds
- **THEN** its details show a rest of 60 seconds and the estimate uses it

#### Scenario: Edit from the details
- **WHEN** the person opens the form from the details, changes the name to Tuesday and saves
- **THEN** the details show Tuesday

#### Scenario: Back and refresh
- **WHEN** the person opens the details, refreshes the page and then goes back
- **THEN** the same details are shown after the refresh, and the list of routines after going back

#### Scenario: Routine does not exist
- **WHEN** the person opens the address of a deleted routine, or the routine is deleted in another tab
- **THEN** the list of routines is shown

#### Scenario: Narrow screen
- **WHEN** the details are shown on a 375 px wide screen in Polish or English
- **THEN** every row with its controls fits without scrolling sideways

### Requirement: Order of the exercises in a routine
In the details the person SHALL be able to move every exercise up and down with buttons, also with the keyboard. Each move SHALL be saved at once and announced to screen readers, and the focus SHALL stay on the moved exercise. A move beyond the first or last place SHALL be unavailable. A routine with one exercise SHALL have no controls for the order.

#### Scenario: Move up
- **WHEN** the order is Push-ups, Rows, Squats and the person moves Squats up
- **THEN** the order is Push-ups, Squats, Rows, and it is the same after closing and opening the page

#### Scenario: First place reached
- **WHEN** the person moves the second exercise up with the keyboard
- **THEN** it is first, it cannot be moved further up, and the focus is on its button for moving down

#### Scenario: Chosen routine changed for one session
- **WHEN** the chosen routine Monday has Push-ups, Rows and Squats, Rows were removed for this session, and the person moves Squats to the first place in the details
- **THEN** the session plan shows Squats and Push-ups, and Rows stay removed for this session

#### Scenario: Unfinished session
- **WHEN** a session of Monday was interrupted and the order of Monday is changed in another tab
- **THEN** the session resumes in its original order

#### Scenario: Storage is not available
- **WHEN** the browser does not allow storing data and the person moves an exercise
- **THEN** the new order is used until the application is closed, and the page says that it will not be remembered

### Requirement: Dragging exercises
The person SHALL be able to drag an exercise by its handle to another place, with a finger and with a mouse. The list SHALL show where the exercise will land. The order SHALL be saved when the exercise is dropped. Touching a row outside the handle SHALL scroll the page as usual. Dragging to the upper or lower edge of the screen SHALL scroll the page.

#### Scenario: Drag to the first place
- **WHEN** the order is Push-ups, Rows, Squats and the person drags Squats above Push-ups and drops them
- **THEN** the order is Squats, Push-ups, Rows, and it is the same after a refresh

#### Scenario: Cancelled
- **WHEN** the person presses Escape while dragging, or the system interrupts the touch
- **THEN** the order is as it was before dragging

#### Scenario: Dropped in the same place
- **WHEN** the person drops the exercise where it was
- **THEN** the order does not change

#### Scenario: Scrolling
- **WHEN** the person swipes over the name of an exercise on a phone
- **THEN** the page scrolls and the order does not change

#### Scenario: Long routine
- **WHEN** a routine with all 14 exercises is open on a 375 × 812 screen and the person drags the first exercise to the lower edge and holds it there
- **THEN** the page scrolls until the last place can be reached
