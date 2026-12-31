# history-corrections Specification

## Purpose

Lets the person complete the history with training done without the application, and remove workouts that should not be there.

## Requirements

### Requirement: Adding a workout by hand
The person SHALL be able to add a workout with a day, at least one exercise and a total time from 1 to 600 minutes. For exercises counted in repetitions, the count of each set SHALL be optional. A chosen exercise SHALL count as done with all its sets and sides.

#### Scenario: Run without the phone
- **WHEN** the person adds a run of 30 minutes on yesterday's date
- **THEN** yesterday shows cardio in the calendar and the time of the month grows by 30 minutes

#### Scenario: Strength with repetitions
- **WHEN** the person adds Push-ups with 12, 10 and 9 repetitions
- **THEN** the day's details show 12 / 10 / 9 and the totals and progress include them

#### Scenario: Marked as added by hand
- **WHEN** the person opens a day with a workout added by hand
- **THEN** the details say that it was added by hand and show no start time

### Requirement: Correct input
The day SHALL NOT be in the future. Missing or wrong values SHALL be explained next to their field, and what was entered SHALL be kept.

#### Scenario: Future day
- **WHEN** the person chooses tomorrow and saves
- **THEN** the day field explains the problem and nothing is saved

#### Scenario: No exercise
- **WHEN** the person saves without an exercise
- **THEN** the form asks to choose at least one and keeps the day and time

#### Scenario: Saving fails
- **WHEN** the browser refuses to store the workout
- **THEN** the form stays open with everything entered and offers to try again

### Requirement: Deleting a workout
The person SHALL be able to delete a single workout from the details of its day. After deleting, the application SHALL offer to undo it for at least 10 seconds.

#### Scenario: Undo
- **WHEN** the person deletes a workout and chooses undo
- **THEN** the same workout is back with all its details

#### Scenario: One of two workouts
- **WHEN** a day has two workouts and the person deletes one
- **THEN** the other one stays

#### Scenario: Deleting fails
- **WHEN** the browser refuses to delete the workout
- **THEN** the workout stays visible and the person is told
