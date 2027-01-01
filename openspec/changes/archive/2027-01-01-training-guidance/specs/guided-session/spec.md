# Spec Delta

## ADDED Requirements

### Requirement: More time in a break
During every break between stages the person SHALL be able to add 30 seconds to the countdown, as many times as they want. The added time SHALL apply only to that break. While the session is paused, adding time SHALL be unavailable.

#### Scenario: Longer rest
- **WHEN** a rest shows 20 seconds and the person adds time
- **THEN** the countdown shows 50 seconds and the next rest has its usual length

#### Scenario: Twice
- **WHEN** the person adds time twice during one break
- **THEN** the break is 60 seconds longer

#### Scenario: Too late
- **WHEN** the break ends at the same moment as the person adds time
- **THEN** the next stage starts and its length is unchanged

#### Scenario: Phone locked in a longer rest
- **WHEN** a 90-second rest was made 30 seconds longer and the phone is locked until 10 minutes later
- **THEN** the rest counts as 120 seconds and the session waits, paused, at the start of the next stage

### Requirement: Calm controls in a break
During a break, no control SHALL stand out as the main action. Pausing, adding time and skipping SHALL have equal weight and SHALL be visible on a 375 × 812 screen together with the countdown and, when it is asked, the question about repetitions.

#### Scenario: Rest after push-ups on a phone
- **WHEN** buttons 1 to 15 are shown during the rest on a 375 × 812 screen
- **THEN** the countdown, all counts, the list, and the controls for pausing, adding time and skipping are visible without scrolling

### Requirement: Comparison with the last time
For every exercise counted in repetitions or held for as long as possible, the summary SHALL show the difference from the latest earlier workout that has a recorded value for at least one of the same sets. The difference SHALL be the sum over the sets recorded in both workouts. It SHALL follow corrections made on the summary. A lower result SHALL be stated without a warning colour or a judgement.

#### Scenario: More repetitions
- **WHEN** the last workout had Push-ups with 12, 10 and 9 repetitions and this one has 13, 10 and 10
- **THEN** the summary shows 2 repetitions more than the last time

#### Scenario: Set without a count
- **WHEN** the last workout had 12, 10 and 9 repetitions and this one has 13 and 11 with the third set not recorded
- **THEN** the summary compares only the first two sets and shows 2 repetitions more

#### Scenario: Hold
- **WHEN** the three sets of Hollow Hold lasted 90 seconds together the last time and 85 seconds now
- **THEN** the summary shows 5 seconds less than the last time

#### Scenario: Same result
- **WHEN** the sums are equal
- **THEN** the summary says that the result is the same as the last time

#### Scenario: Correction
- **WHEN** the person changes 13 repetitions to 14 on the summary
- **THEN** the difference grows by 1

#### Scenario: Nothing to compare
- **WHEN** the exercise has no earlier recorded value or the history cannot be read
- **THEN** no comparison is shown for it and the rest of the summary works

### Requirement: Records
The summary SHALL mark an exercise as a record when its best set or longest hold is higher than in every earlier workout. The first recorded value of an exercise SHALL NOT be called a record.

#### Scenario: New record
- **WHEN** the best set of Squats was 18 and the person records 20
- **THEN** the summary marks Squats with a record of 20 repetitions

#### Scenario: Equal to the best
- **WHEN** the best set of Squats was 18 and the person records 18
- **THEN** no record is shown

#### Scenario: First time
- **WHEN** the person records Squats for the first time
- **THEN** no record is shown
