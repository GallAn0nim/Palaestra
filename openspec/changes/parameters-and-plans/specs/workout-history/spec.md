# Workout history

## MODIFIED Requirements

### Requirement: Saved details
A saved workout from a session SHALL contain its day, start and end time, time without pauses, the plan with its name if there was one, the order, parameters and rests with which it started, and for each stage the exercise, set and side, whether it was done, skipped or not reached, its measured time, and its repetitions or distance if recorded.

#### Scenario: Hold time
- **WHEN** the person holds the second set of Hollow Hold for 38 seconds
- **THEN** the saved workout contains 38 seconds for set 2 of Hollow Hold

#### Scenario: Planned and done
- **WHEN** Push-ups were planned as 3 × 10 with 10 kg and the last set had 8 repetitions
- **THEN** the saved workout contains the target of 10, the weight of 10 kg and the result of 8

#### Scenario: Defaults changed later
- **WHEN** the person changes the defaults of an exercise or the plan after the workout
- **THEN** the saved workout is unchanged

### Requirement: History survives updates
A newer version of the application SHALL read workouts saved by any earlier released version.

#### Scenario: Update
- **WHEN** the application is updated on a device with saved workouts
- **THEN** all of them are still available

#### Scenario: Workouts without parameters
- **WHEN** a workout was saved before parameters existed
- **THEN** it is shown with its results, without a target
