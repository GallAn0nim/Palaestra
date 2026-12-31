# rep-logging Specification

## Purpose

Records how many repetitions were done with a single tap during the rest, so progress can be seen without typing or interrupting the workout.

## Requirements

### Requirement: Question after a set
After each finished set of Push-ups, Door Frame Rows and Squats, the application SHALL ask for the number of repetitions during the rest. Answering SHALL be optional and SHALL NOT stop or lengthen the rest. Skipped sets and other exercises SHALL NOT be asked about.

#### Scenario: Answer during the rest
- **WHEN** a set of Push-ups is done and the person taps 12 during the rest
- **THEN** 12 is recorded for that set and the countdown goes on unchanged

#### Scenario: No answer
- **WHEN** the rest ends without an answer
- **THEN** the next set starts and the set is kept without a number of repetitions

#### Scenario: Hold
- **WHEN** a set of Hollow Hold is done
- **THEN** no question about repetitions appears

### Requirement: First buttons
When no count was ever recorded for the exercise, the application SHALL show buttons from 1 to 15.

#### Scenario: First push-ups ever
- **WHEN** the first set of Push-ups in the history is done
- **THEN** buttons 1 to 15 are shown

### Requirement: Buttons near the last count
When a count is known, the application SHALL show buttons from 4 below to 4 above it, never below 1 or above 100, with the last count marked. The last count SHALL be the latest one recorded for the same set number of the exercise, or, if there is none, the latest one recorded for the exercise.

#### Scenario: Known count
- **WHEN** the last recorded count for set 1 of Squats is 12
- **THEN** buttons 8 to 16 are shown and 12 is marked as the last count

#### Scenario: Low count
- **WHEN** the last recorded count for the set is 3
- **THEN** buttons 1 to 7 are shown

#### Scenario: Second set of the first workout
- **WHEN** 12 was recorded for set 1 a moment ago and set 2 has no recorded count
- **THEN** buttons 8 to 16 are shown

#### Scenario: Weaker third set
- **WHEN** the previous workout has 14, 11 and 8 repetitions and set 3 is done
- **THEN** buttons 4 to 12 are shown

### Requirement: Other counts
Counts from 1 to 100 that have no button SHALL be available in a drop-down list next to the buttons.

#### Scenario: Much better than last time
- **WHEN** buttons 8 to 16 are shown and the person chooses 22 from the list
- **THEN** 22 is recorded, and the next question for this set number shows buttons 18 to 26

### Requirement: Correcting an answer
The person SHALL be able to change or clear the count until the rest ends, and later on the summary, where all counted sets of the session SHALL be listed.

#### Scenario: Last set
- **WHEN** the last stage of the session is a set of Squats
- **THEN** the summary asks for its repetitions in the same way

#### Scenario: Wrong button
- **WHEN** the person tapped 13 instead of 12 and taps 12 on the summary
- **THEN** 12 is saved in the history

### Requirement: Easy to hit
Buttons SHALL be at least 44 × 44 px, SHALL fit a 375 px wide screen without scrolling sideways, SHALL work with the keyboard, and SHALL leave the countdown visible.

#### Scenario: Phone
- **WHEN** buttons 1 to 15 are shown on a 375 × 812 screen
- **THEN** all buttons, the list and the countdown are visible at the same time
