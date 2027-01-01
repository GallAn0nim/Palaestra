# guided-session Specification

## Purpose

Leads the person through the chosen exercises stage by stage, with the right timer, rest and sound, so they can train without operating the phone more than needed.

## Requirements

### Requirement: Order of stages
A session SHALL start with the preparation time, then run the chosen exercises in the order of the session plan. Strength exercises SHALL have 3 sets. Two-sided exercises SHALL have a left stage and then a right stage.

#### Scenario: Mixed session
- **WHEN** a session with Push-ups and Couch Stretch starts without a routine and with the default settings
- **THEN** the stages are preparation, three sets of Push-ups, Couch Stretch left, Couch Stretch right, with breaks between them

#### Scenario: Order of a routine
- **WHEN** the chosen routine has Couch Stretch before Push-ups and its session starts
- **THEN** the exercise stages are Couch Stretch left, Couch Stretch right and then three sets of Push-ups

#### Scenario: No preparation
- **WHEN** the preparation time is set to 0 seconds and a session starts
- **THEN** the first exercise begins at once

### Requirement: Breaks between stages
Between two exercise stages there SHALL be a break: the strength rest after a strength stage, the transition time after any other. A break of 0 seconds SHALL be left out. There SHALL be no break after the last stage. The break SHALL name what comes next.

#### Scenario: Rest after a strength set
- **WHEN** the first set of Push-ups ends and the strength rest is 90 seconds
- **THEN** a 90-second countdown starts and announces Push-ups, set 2

#### Scenario: Change of side
- **WHEN** the left side of Couch Stretch ends
- **THEN** the transition countdown asks to change sides

#### Scenario: Skip a break
- **WHEN** the person skips the countdown during a break
- **THEN** the next exercise stage starts at once

### Requirement: Stage timing
Strength stages SHALL count time up until the person ends them. Timed stages SHALL count down and end by themselves. Stages with guided repetitions SHALL show the current repetition and end after the last one. The person SHALL be able to end any stage early as done.

#### Scenario: Strength set ends by hand
- **WHEN** a set of Squats has run for 40 seconds and the person ends the set
- **THEN** the set is counted as done and the rest starts

#### Scenario: Guided repetitions
- **WHEN** Cat-Cow with 8 repetitions of 6 seconds has run for 13 seconds
- **THEN** repetition 3 of 8 is shown

#### Scenario: Timed hold ends by itself
- **WHEN** Downward Dog reaches 50 seconds
- **THEN** the stage is counted as done and the session moves on without a touch

### Requirement: Skipping a stage
The person SHALL be able to skip an exercise stage. A skipped stage SHALL NOT count as done and SHALL be shown separately in the summary.

#### Scenario: Skip a set
- **WHEN** the person skips the second set of Rows
- **THEN** the session moves on to the break and the summary later shows 1 skipped stage

### Requirement: Pause
The person SHALL be able to pause and resume with a button and with the Space key. While paused, the time SHALL stand still, and ending and skipping a stage SHALL be unavailable.

#### Scenario: Pause during a hold
- **WHEN** a countdown shows 30 seconds and the person pauses for two minutes and resumes
- **THEN** the countdown continues from 30 seconds

### Requirement: Progress and what comes next
The session SHALL show the current exercise, set or side, a technique cue, the share of finished stages and the list of remaining exercises.

#### Scenario: Second set
- **WHEN** the second set of Push-ups runs in a session of 15 stages
- **THEN** the screen shows set 2 of 3, stage 2 of 15 and the exercises that remain

### Requirement: Sound signals
With sounds on, the session SHALL signal the last 3 seconds of every countdown and every change of stage. The person SHALL be able to turn sounds off and on during the session. The session SHALL work fully without sound.

#### Scenario: Countdown signal
- **WHEN** a rest reaches 3, 2 and 1 seconds and sounds are on
- **THEN** a short signal is played each time, and a different one when the next stage starts

#### Scenario: Sound is not available
- **WHEN** the browser refuses to play sound
- **THEN** the session continues and no error interrupts it

### Requirement: Screen stays on
While a session timer runs, the application SHALL keep the screen from turning off by itself, where the browser allows it. It SHALL stop doing so when the session is paused or finished, and SHALL ask for it again when the person returns to the page.

#### Scenario: Long hold without touching the phone
- **WHEN** a session runs on a phone that turns its screen off after 30 seconds
- **THEN** the screen stays on

#### Scenario: Return from another application
- **WHEN** the person switches to another application and comes back to a running session
- **THEN** the screen is again kept on

#### Scenario: Browser without support
- **WHEN** the browser cannot keep the screen on
- **THEN** the session works and tells the person once that the screen may turn off

### Requirement: Correct time after the phone was locked
Timers SHALL follow real time while the page is hidden or the phone is locked. If a countdown ended more than 5 seconds before the application could react, its stage SHALL count as done with its planned length, and the session SHALL pause at the start of the next stage.

#### Scenario: Phone locked during a rest
- **WHEN** a 90-second rest has 60 seconds left and the phone is locked for 20 seconds
- **THEN** the countdown shows 40 seconds after unlocking

#### Scenario: Run ended while the phone was locked
- **WHEN** a 25-minute run ended 10 minutes before the phone is unlocked
- **THEN** the run counts as done with 25 minutes and the session waits, paused, at the start of the next stage

#### Scenario: Last stage ended while the phone was locked
- **WHEN** the last countdown of the session ended while the phone was locked
- **THEN** the summary is shown

### Requirement: Ending early
The person SHALL be able to end the session early after confirming it. The time SHALL stand still while the question is open.

#### Scenario: Change of mind
- **WHEN** the person asks to end the session and then chooses to continue
- **THEN** the session goes on from the same second, or stays paused if it was paused before

#### Scenario: End early
- **WHEN** the person confirms ending after 4 of 15 stages
- **THEN** the summary says that the session was ended early and shows 4 of 15 stages

### Requirement: Session is not lost by navigation
While a session is active, going back or changing the address inside the application SHALL NOT end or hide it.

#### Scenario: Back button
- **WHEN** the person presses the browser's Back button during a session and the page stays open
- **THEN** the session is still shown and its time is correct

### Requirement: Summary
After the last stage or an early end, a summary SHALL show the session time without pauses, the number of stages done out of all, and the number skipped, and SHALL lead back to the start page. The time SHALL be written with units, in the same way as in the statistics.

#### Scenario: Full session
- **WHEN** the last stage of a session of 3 stages is done
- **THEN** the summary shows 3 of 3 stages, 0 skipped and the time including breaks

#### Scenario: Time with units
- **WHEN** a session lasted 1364 seconds without pauses
- **THEN** the summary shows 22 min 44 s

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
