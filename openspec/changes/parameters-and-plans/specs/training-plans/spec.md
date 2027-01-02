# Training plans

## Purpose

Lets the person keep whole workouts with their parameters, repeat them, and change them for one day without losing the original.

## ADDED Requirements

### Requirement: Library of plans
The Plans page SHALL show every plan with its name, groups of exercises, numbers of exercises and sets, how many times it was done and the day of the last time. From there the person SHALL be able to start, open, edit, duplicate and delete a plan and add a new one.

#### Scenario: Plan that was done
- **WHEN** the person did three workouts with the plan Monday, the last on 18 December 2026
- **THEN** Monday shows 3 sessions and that day

#### Scenario: New plan
- **WHEN** a plan was never done
- **THEN** its card says that there were no workouts yet

#### Scenario: No plans
- **WHEN** there are no plans
- **THEN** the page explains what a plan is, offers to create the first one and, if the history has a session with parameters, to save the last session as a plan

### Requirement: Details of a plan
A plan SHALL have an own address and page with its exercises in order, each with its number, picture, target, modifiers and rest, the rests of the plan, its numbers and the actions start, adjust for today, edit, duplicate and delete.

#### Scenario: Open and refresh
- **WHEN** the person opens a plan, refreshes the page and goes back
- **THEN** the same plan is shown after the refresh, and the library after going back

#### Scenario: Plan does not exist
- **WHEN** the person opens the address of a deleted plan, or the plan is deleted in another tab
- **THEN** the library is shown

#### Scenario: Narrow screen
- **WHEN** the details are shown on a 375 px wide screen in Polish or English
- **THEN** everything fits without scrolling sideways

### Requirement: Creating and editing a plan
The editor SHALL hold the name, the catalogue with search and filters, the order, the parameters and the rests. Saving SHALL need a name of 1–54 characters that no other plan has, compared without case, accents and outer spaces, and at least one exercise. Nothing SHALL change in the plan before saving. Editing SHALL NOT change the history.

#### Scenario: New plan
- **WHEN** the person enters the name Evening, adds Squats and Push-ups, and saves
- **THEN** the details of Evening show Squats and then Push-ups

#### Scenario: Name is taken
- **WHEN** the plan Poranek exists and the person saves another one as " poranek"
- **THEN** nothing is saved, the field says that the name is taken and all changes are kept

#### Scenario: Nothing chosen
- **WHEN** the person tries to save a plan without exercises
- **THEN** it cannot be saved and the editor says that at least one exercise is needed

#### Scenario: History stays
- **WHEN** the person did a workout with 3 × 10 Push-ups and changes the plan to 3 × 12
- **THEN** the workout in the history still shows a target of 10

### Requirement: Leaving the editor
Leaving the editor with unsaved changes, by a link, the Back button, or closing the page, SHALL ask whether to stay or to drop them. Without changes it SHALL NOT ask.

#### Scenario: Stay
- **WHEN** the person changed the order, chooses Statistics in the header and then decides to stay
- **THEN** the editor is shown with all changes

#### Scenario: Drop
- **WHEN** the person presses Back and decides to drop the changes
- **THEN** the previous page is shown and the plan is unchanged

### Requirement: Duplicating a plan
Duplicating SHALL propose a free name and create a separate plan with the same order, parameters and rests. The copy SHALL start without workouts.

#### Scenario: Change the copy
- **WHEN** the person duplicates Monday, which was done 3 times, and changes the copy
- **THEN** Monday is unchanged, and the copy shows no workouts

### Requirement: Deleting a plan
Deleting SHALL ask for confirmation with the name of the plan and say that the history and the prepared session stay. The working session made from the plan SHALL keep its exercises and parameters and go on without a plan.

#### Scenario: Prepared session
- **WHEN** the working session comes from Monday and the person deletes Monday
- **THEN** the start page shows the same exercises with their parameters, without a plan

#### Scenario: Workouts stay
- **WHEN** a plan that was done is deleted
- **THEN** its workouts stay in the history and still show its name

#### Scenario: Change of mind
- **WHEN** the person does not confirm
- **THEN** the plan stays

### Requirement: Choosing a plan for today
The start page SHALL offer the plans and "No plan" above the group buttons. Choosing a plan SHALL load a copy of it and mark it as chosen. Choosing the chosen, unchanged plan again or "No plan" SHALL leave an empty session without a plan. Adjusting a plan for today SHALL load it on the start page in the same way.

#### Scenario: Choose
- **WHEN** the person chooses Monday with Push-ups and Squats
- **THEN** the session has exactly these exercises with the order, parameters and rests of Monday

#### Scenario: Choose again
- **WHEN** Monday is chosen and unchanged, and the person chooses it again
- **THEN** no plan is chosen and the session is empty

#### Scenario: No plans yet
- **WHEN** there are no plans
- **THEN** the section leads to creating the first plan, and single exercises and groups can be chosen

### Requirement: Changes for today
Adding, removing, moving or changing exercises or rests of a chosen plan SHALL change only the working session. The start page SHALL say that it was changed for this session and SHALL offer to restore the plan.

#### Scenario: One more exercise
- **WHEN** Monday is chosen and the person finds Walk with the search, adds it and clears the search
- **THEN** the session has the exercises of Monday and then Walk, and the saved plan has no Walk

#### Scenario: Changed back
- **WHEN** the person removes the added exercise again
- **THEN** the session is no longer shown as changed

#### Scenario: Plan edited meanwhile
- **WHEN** the working session is an unchanged copy of Monday and the person saves a new order of Monday
- **THEN** the working session has the new order

#### Scenario: Own changes survive an edit
- **WHEN** the working session was changed for today and the person edits Monday
- **THEN** the working session keeps the person's changes

### Requirement: Replacing the working session
Before a plan, "No plan", a group button, the suggestion or Clear replaces a working session with changes that would be lost, the application SHALL ask for confirmation. Changes that would be lost are: any change of a chosen plan, and without a plan, exercises, order, parameters or rests set by hand. A session made only of whole groups with their default parameters SHALL be replaced without asking.

#### Scenario: Own selection
- **WHEN** the person chose single exercises by hand and then chooses Monday
- **THEN** the application asks, and cancelling keeps the own selection

#### Scenario: Group only
- **WHEN** the session has exactly the group Strength with default parameters and the person chooses Monday
- **THEN** Monday is loaded without a question

### Requirement: Starting a plan from the library
Starting a plan from the library or its details SHALL run its saved version and SHALL NOT change the working session.

#### Scenario: Another session is prepared
- **WHEN** the working session has Cat-Cow and the person starts Monday from the library
- **THEN** the session runs Monday, and afterwards the start page still shows Cat-Cow

### Requirement: Three ways to save a plan
The person SHALL be able to save as a new plan the working session, the last session, and the workout on the summary. The new plan SHALL take the parameters with which the workout started, not its results. Saving the last session or a finished workout SHALL NOT change the working session. Saving the working session SHALL choose the new plan. Workouts without kept parameters SHALL NOT be offered.

#### Scenario: After a workout
- **WHEN** the target was 10 repetitions, the last set had 8, and the person saves the workout as a plan
- **THEN** the plan has a target of 10

#### Scenario: Last session
- **WHEN** the person looks at the last session on the start page and saves it under a free name
- **THEN** a new plan is in the library and the working session is unchanged

#### Scenario: Only old workouts
- **WHEN** the history has only workouts from before parameters existed or added by hand
- **THEN** the last session is not offered

### Requirement: Workouts remember their plan
A workout done with a plan, also when changed for today, SHALL keep the identity and the name of the plan. The summary and the details of a day SHALL show the name. All its results SHALL count in the totals and progress together with other workouts.

#### Scenario: Plan renamed
- **WHEN** a workout was done with Monday and the plan is renamed to Tuesday
- **THEN** the workout still shows Monday and counts as one session of Tuesday

#### Scenario: Interrupted session
- **WHEN** a session of a plan is interrupted and the plan is changed or deleted before resuming
- **THEN** the session resumes with its original exercises, parameters and rests

### Requirement: Plans are remembered
Plans and the working session SHALL be kept on the device.

#### Scenario: Return the next day
- **WHEN** the person chooses no plan, adds Push-ups and Squats, moves Squats up, closes the page and opens it again
- **THEN** Squats are first

#### Scenario: Damaged plan
- **WHEN** one stored plan cannot be read
- **THEN** the other plans are shown and the application works normally

#### Scenario: Storage is not available
- **WHEN** the browser does not allow storing data
- **THEN** plans work until the application is closed, and the page says that they will not be remembered

### Requirement: Routines become plans
After the update, every routine SHALL be a plan with the same name, exercises and order, with the base parameters and with rests that are not shorter than before. Repeated names SHALL get a number. Nothing SHALL be lost when the conversion cannot be stored.

#### Scenario: Routine with own durations
- **WHEN** the routine Monday has Push-ups and a run, an own rest of 60 seconds and an own run of 30 minutes
- **THEN** the plan Monday has 60 seconds between sets, Push-ups 3 × to failure and a run of 30 minutes

#### Scenario: Two routines with one name
- **WHEN** two routines are called Monday
- **THEN** the plans are called Monday and Monday 2

#### Scenario: Chosen routine
- **WHEN** a routine was chosen on the start page before the update
- **THEN** its plan is chosen after the update
