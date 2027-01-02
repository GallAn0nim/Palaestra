# Guided session

## ADDED Requirements

### Requirement: Focus mode
During a session the person SHALL be able to turn a focus mode on and off. It SHALL show only the exercise, the set with its target, a large clock, the picture and the controls of the stage. It SHALL keep the questions about results and SHALL NOT change the timing. It SHALL be off at the start of a session.

#### Scenario: Turn on
- **WHEN** the person turns the focus mode on during a set
- **THEN** the list of stages and the technique cue are hidden, and the clock goes on without a jump

#### Scenario: Break with a question
- **WHEN** a set of Push-ups ends in the focus mode
- **THEN** the question about repetitions is still shown

#### Scenario: Turn off
- **WHEN** the person turns it off
- **THEN** the whole session screen is back

### Requirement: Stages of a session
A session SHALL start with the preparation time, then run the chosen exercises in the order of the session, each with its number of sets. Two-sided exercises SHALL have a left stage and then a right stage in every set.

#### Scenario: Mixed session
- **WHEN** a session with Push-ups and then Couch Stretch starts with the base parameters
- **THEN** the stages are preparation, three sets of Push-ups, Couch Stretch left, Couch Stretch right, with breaks between them

#### Scenario: Two sets with sides
- **WHEN** Couch Stretch has 2 sets
- **THEN** its stages are left, right, left, right

#### Scenario: Own order
- **WHEN** the session has Couch Stretch before Push-ups
- **THEN** the exercise stages are Couch Stretch left, Couch Stretch right and then three sets of Push-ups

#### Scenario: No preparation
- **WHEN** the preparation time is set to 0 seconds and a session starts
- **THEN** the first exercise begins at once

### Requirement: Breaks of a session
Between the sides of one set there SHALL be the time for changing sides; between sets of one exercise its own rest or, without one, the rest between sets; after the last set of an exercise only the rest between exercises. A break of 0 seconds SHALL be left out. There SHALL be no break after the last stage. The break SHALL name what comes next.

#### Scenario: Rest after a set
- **WHEN** the first set of Push-ups ends and the rest between sets is 90 seconds
- **THEN** a 90-second countdown starts and announces Push-ups, set 2

#### Scenario: Own rest
- **WHEN** Push-ups have an own rest of 60 seconds
- **THEN** the breaks between their sets last 60 seconds

#### Scenario: Next exercise
- **WHEN** the last set of Push-ups ends and the rest between exercises is 15 seconds
- **THEN** only one countdown of 15 seconds starts and announces the next exercise

#### Scenario: Change of side
- **WHEN** the left side of Couch Stretch ends
- **THEN** the countdown asks to change sides

#### Scenario: Skip a break
- **WHEN** the person skips the countdown during a break
- **THEN** the next exercise stage starts at once

### Requirement: Timing of a set
Sets to failure, with repetitions or with a distance SHALL count time up until the person ends them. Sets with a time SHALL count down and end by themselves. Cat-Cow and Thread the Needle with a target in repetitions SHALL guide each repetition, show the current one and end after the last one. The person SHALL be able to end any stage early as done. The screen SHALL show the target and the modifiers of the set.

#### Scenario: Set ends by hand
- **WHEN** a set of Squats has run for 40 seconds and the person ends the set
- **THEN** the set is counted as done and the rest starts

#### Scenario: Target in repetitions
- **WHEN** Push-ups have a target of 10 repetitions with 10 kg
- **THEN** the screen shows the target of 10 repetitions and 10 kg, and the set ends by hand

#### Scenario: Push-ups on time
- **WHEN** Push-ups have a target of 45 seconds
- **THEN** the set counts down from 45 seconds and ends by itself

#### Scenario: Distance
- **WHEN** Walk has a target of 2.5 km
- **THEN** the time counts up until the person ends the set

#### Scenario: Guided repetitions
- **WHEN** Cat-Cow with 8 repetitions of 6 seconds has run for 13 seconds
- **THEN** repetition 3 of 8 is shown

#### Scenario: Timed hold ends by itself
- **WHEN** Downward Dog with a target of 50 seconds reaches 50 seconds
- **THEN** the stage is counted as done and the session moves on without a touch

## MODIFIED Requirements

### Requirement: Comparison with the last time
For every exercise with recorded repetitions, distances or times to failure, the summary SHALL show the difference from the latest earlier workout that has a recorded value of the same kind for at least one of the same sets. Modifiers SHALL NOT matter. The difference SHALL be the sum over the sets recorded in both workouts. It SHALL follow corrections made on the summary. A lower result SHALL be stated without a warning colour or a judgement.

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

#### Scenario: Another kind of result
- **WHEN** Hollow Hold was held to failure the last time and is done in repetitions now
- **THEN** the two are not compared

### Requirement: Records
The summary SHALL mark an exercise as a record when its best set, longest time to failure or longest distance is higher than in every earlier workout. The first recorded value of an exercise SHALL NOT be called a record.

#### Scenario: New record
- **WHEN** the best set of Squats was 18 and the person records 20
- **THEN** the summary marks Squats with a record of 20 repetitions

#### Scenario: Equal to the best
- **WHEN** the best set of Squats was 18 and the person records 18
- **THEN** no record is shown

#### Scenario: First time
- **WHEN** the person records Squats for the first time
- **THEN** no record is shown

## REMOVED Requirements

### Requirement: Order of stages
**Reason**: Sets, targets, rests and order come from the parameters of the session.
**Migration**: Replaced by the requirement "Stages of a session".

### Requirement: Breaks between stages
**Reason**: Sets, targets, rests and order come from the parameters of the session.
**Migration**: Replaced by the requirement "Breaks of a session".

### Requirement: Stage timing
**Reason**: Sets, targets, rests and order come from the parameters of the session.
**Migration**: Replaced by the requirement "Timing of a set".
