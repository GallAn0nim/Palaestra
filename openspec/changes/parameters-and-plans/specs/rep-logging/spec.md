# Rep logging

## MODIFIED Requirements

### Requirement: Question after a set
After each finished set whose result is repetitions, and which was not guided, the application SHALL ask for their number during the break; for a two-sided exercise after each side. Answering SHALL be optional and SHALL NOT stop or lengthen the break. Skipped sets SHALL NOT be asked about.

#### Scenario: Answer during the rest
- **WHEN** a set of Push-ups is done and the person taps 12 during the rest
- **THEN** 12 is recorded for that set and the countdown goes on unchanged

#### Scenario: Below the target
- **WHEN** the target was 10 repetitions and the person taps 8
- **THEN** 8 is recorded and the target of the next set is still 10

#### Scenario: No answer
- **WHEN** the rest ends without an answer
- **THEN** the next set starts and the set is kept without a number of repetitions

#### Scenario: Hold
- **WHEN** a set of Hollow Hold to failure is done
- **THEN** no question about repetitions appears

#### Scenario: Push-ups on time
- **WHEN** a set of Push-ups with a target of 45 seconds is done
- **THEN** no question about repetitions appears

#### Scenario: Guided repetitions
- **WHEN** Cat-Cow with guided repetitions is done
- **THEN** no question about repetitions appears

### Requirement: First buttons
When no count was ever recorded for the exercise, the application SHALL show buttons from 1 to 15, or, when the set has a target above 15, buttons from 8 below to 6 above the target, never above 100.

#### Scenario: First push-ups ever
- **WHEN** the first set of Push-ups in the history, to failure, is done
- **THEN** buttons 1 to 15 are shown

#### Scenario: High target
- **WHEN** the first set of Squats in the history has a target of 30 repetitions
- **THEN** buttons 22 to 36 are shown
