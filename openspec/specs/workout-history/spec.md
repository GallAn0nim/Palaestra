# workout-history Specification

## Purpose

Keeps a lasting, trustworthy record of every workout on the person's device, as the source for the calendar and all statistics.

## Requirements

### Requirement: Finished workouts are saved
When a session ends and at least one stage is done, the application SHALL save the workout on the device without any action from the person, before the summary confirms it.

#### Scenario: Still there the next day
- **WHEN** the person finishes a session, closes the browser and opens the application the next day
- **THEN** the workout is still in the history

#### Scenario: Nothing was done
- **WHEN** the person ends a session before finishing any stage, or skips all stages
- **THEN** no workout is saved and the summary says so

### Requirement: Complete and partial workouts
A workout SHALL be saved as complete when the session reached its end and as partial when it was ended early.

#### Scenario: Ended early
- **WHEN** the person ends a session after 4 of 15 stages
- **THEN** a partial workout is saved with 4 stages done and 11 not reached

#### Scenario: Skipped stage at the end
- **WHEN** a session reaches its end with 14 stages done and 1 skipped
- **THEN** a complete workout is saved with 1 skipped stage

### Requirement: Saved details
A saved workout SHALL contain its day, start time, time without pauses, and for each stage the exercise, set or side, whether it was done, skipped or not reached, its measured time, and its repetitions if recorded.

#### Scenario: Hold time
- **WHEN** the person holds the second set of Hollow Hold for 38 seconds
- **THEN** the saved workout contains 38 seconds for set 2 of Hollow Hold

### Requirement: Day of the workout
A workout SHALL belong to the calendar day on which it started, in the time zone of the device at that moment. The day SHALL NOT change later.

#### Scenario: Past midnight
- **WHEN** a session starts at 23:50 and ends at 00:20
- **THEN** the workout belongs to the day on which it started

#### Scenario: Change of time zone
- **WHEN** a workout was saved in Warsaw and the device is later used in New York
- **THEN** the workout is still on the same day

### Requirement: Failed save
If a workout cannot be saved, the application SHALL say so on the summary, keep the workout there, and offer to try again and to save it to a file. It SHALL NOT say that the workout was saved.

#### Scenario: No space left
- **WHEN** the browser refuses to store the workout
- **THEN** the summary shows the problem with "Try again" and "Save to file"

### Requirement: Protection from automatic removal
The application SHALL ask the browser to protect its data from automatic removal, and SHALL explain in the settings that the history lives only on this device and how to make a backup.

#### Scenario: Browser refuses protection
- **WHEN** the browser does not grant protected storage
- **THEN** the application works normally and the settings recommend a regular backup

### Requirement: History survives updates
A newer version of the application SHALL read workouts saved by any earlier released version.

#### Scenario: Update
- **WHEN** the application is updated on a device with saved workouts
- **THEN** all of them are still available
