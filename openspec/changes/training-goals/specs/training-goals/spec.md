# Training goals

## Purpose

Lets the person decide how often to train a group or an exercise, and shows how the current day, week or month is going.

## ADDED Requirements

### Requirement: Own goals
In the settings the person SHALL be able to add, edit and delete goals. A goal SHALL name a group or one exercise, a number of completed sessions from 1 to 99, and a period: day, week or month. Several goals MAY be followed at once. One group or exercise SHALL have at most one goal for the same period.

#### Scenario: Group in a week
- **WHEN** the person adds the goal strength, 2 sessions a week
- **THEN** it is in the list with its progress in the current week

#### Scenario: Exercise in a day
- **WHEN** the person adds the goal Push-ups, 1 session a day, next to the goal strength, 2 a week
- **THEN** both are followed

#### Scenario: Same goal again
- **WHEN** the goal cardio a month exists and the person adds another one for cardio a month
- **THEN** it is not saved and the form says that such a goal exists and can be edited

#### Scenario: Wrong number
- **WHEN** the person enters 0 sessions
- **THEN** it is not saved and the field explains the allowed range

#### Scenario: No goals
- **WHEN** the goals are switched on and there are none
- **THEN** the settings invite the person to add the first one, and the start page shows no progress

### Requirement: Deleting a goal
Deleting a goal SHALL ask for confirmation and SHALL NOT change the history.

#### Scenario: Delete
- **WHEN** the person confirms deleting a goal
- **THEN** it disappears everywhere and all workouts stay

#### Scenario: Change of mind
- **WHEN** the person does not confirm
- **THEN** the goal stays

### Requirement: Counting sessions
A completed session SHALL count once for each goal that matches at least one of its done stages, however many sets and matching exercises it had. Partial sessions SHALL NOT count. Workouts added by hand SHALL count. A session SHALL belong to the day on which it started.

#### Scenario: Two exercises of one group
- **WHEN** the goals are strength 2 a week, Push-ups 1 a day and cardio 6 a month, and the person completes three sets of Push-ups and three of Squats
- **THEN** strength grows by 1, Push-ups by 1 and cardio stays

#### Scenario: Twice on one day
- **WHEN** the person completes two strength sessions on Tuesday
- **THEN** the weekly goal strength shows 2

#### Scenario: Partial session
- **WHEN** the person ends a strength session early
- **THEN** no goal changes, and the workout is in the calendar

#### Scenario: Skipped exercise
- **WHEN** a completed session had all sets of Push-ups skipped and Squats done
- **THEN** the goal strength grows and the goal Push-ups does not

#### Scenario: Walk
- **WHEN** the person completes a session with only a walk
- **THEN** the goal cardio grows by 1

### Requirement: Periods
A day SHALL start at midnight, a week on Monday and a month on its first day, in the time of the device. An open page SHALL follow a new period without a reload.

#### Scenario: New week
- **WHEN** the application stays open from Sunday to Monday
- **THEN** weekly goals start again from 0 and monthly goals continue

#### Scenario: New month inside a week
- **WHEN** Thursday is the first day of a month
- **THEN** monthly goals start from 0 and weekly goals continue

#### Scenario: Past midnight
- **WHEN** a session starts on Sunday at 23:50 and is completed on Monday
- **THEN** it counts for Sunday and for the week that ended then

### Requirement: Showing the progress
When the goals are switched on, the start page, the settings and the statistics SHALL show every goal with its name, period, number of sessions and target, as text and not only as a bar. A reached goal SHALL be marked, and more sessions than the target SHALL be shown with their real number. After a completed session is saved, the summary SHALL show the goals that it matched in the periods to which it belongs.

#### Scenario: More than the target
- **WHEN** the goal is 2 and 3 sessions were completed
- **THEN** it shows 3 of 2 and is marked as reached

#### Scenario: Summary
- **WHEN** strength was at 1 of 2 and the person completes a strength session
- **THEN** the summary shows strength 2 of 2 as reached

#### Scenario: Switched off and on
- **WHEN** the person switches the goals off, completes a session and switches them on again
- **THEN** nothing is shown in between, and afterwards the session is counted in the current period

#### Scenario: History cannot be read
- **WHEN** the browser refuses access to the history
- **THEN** no progress and no zeros are shown, and a session can still be started

### Requirement: Goals are remembered
Goals SHALL be kept on the device. People who had the fixed weekly targets switched on SHALL get them as goals once: 2 strength, 3 mobility and 1 cardio a week.

#### Scenario: Targets were on
- **WHEN** the weekly targets were switched on before the update
- **THEN** the three goals are in the list, and after deleting one it does not come back

#### Scenario: Targets were off
- **WHEN** the weekly targets were never switched on
- **THEN** there are no goals

#### Scenario: Damaged goal
- **WHEN** one stored goal cannot be read
- **THEN** the other goals are followed
