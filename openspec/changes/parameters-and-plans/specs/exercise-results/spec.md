# Exercise results

## Purpose

Records what was really done in every set, next to what was planned, as the source for comparisons and progress.

## ADDED Requirements

### Requirement: Kind of result
The result of a set SHALL follow its target: repetitions for a target in repetitions, time for a target in time, and distance together with the time for a target in distance. To failure, it SHALL be repetitions for exercises with movement and the time for holds and cardio. A skipped set SHALL have no result, which SHALL NOT be shown as 0.

#### Scenario: Hold with a limit
- **WHEN** Bar Hang has a target of 30 seconds and the person ends the set after 22 seconds
- **THEN** 22 seconds are recorded for that set

#### Scenario: Skipped set
- **WHEN** the person skips the second set of Push-ups
- **THEN** the results show the set as skipped, without a number

### Requirement: Recording a distance
After a set with a target in distance, the application SHALL ask for the distance during the break, or on the summary when it was the last set. The field SHALL start with the target and its unit. Answering SHALL be optional, SHALL NOT stop or lengthen the break, and SHALL be correctable on the summary. Without an answer the set SHALL be kept with its time only.

#### Scenario: Distance from the treadmill
- **WHEN** Walk has a target of 2.5 km, is the last set of the session, and the person enters 2,54 on the summary and confirms
- **THEN** 2.54 km and the measured time are saved

#### Scenario: Not confirmed
- **WHEN** the person leaves the summary without confirming the distance
- **THEN** the set is saved as done with its time and without a distance

#### Scenario: Wrong value
- **WHEN** the person enters 0 or a text
- **THEN** the field explains the allowed range and nothing is recorded

### Requirement: Results of every kind in the statistics
The statistics SHALL show for every exercise the totals and the progress for each kind of result that was recorded: all repetitions and the best set, the longest time, or the whole and the longest distance. When an exercise has several kinds of results, the person SHALL be able to choose which progress is shown. Modifiers SHALL NOT separate results.

#### Scenario: Distance
- **WHEN** two walks of 2.5 km and 3 km are in the history
- **THEN** the totals show 5.5 km and the longest distance 3 km, and the progress shows both points with their dates

#### Scenario: Two kinds
- **WHEN** Hollow Hold was done to failure in one workout and in repetitions in another
- **THEN** the person can switch the progress between time and repetitions, and the two are never in one line

#### Scenario: With and without weight
- **WHEN** Push-ups were done with 15 repetitions without weight and with 10 repetitions and 10 kg
- **THEN** both are in the same progress and the best set is 15

#### Scenario: Older workouts
- **WHEN** the history holds workouts from before parameters existed
- **THEN** their repetitions and holds are in the same totals and progress as the new ones
