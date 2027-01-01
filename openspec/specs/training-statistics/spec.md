# training-statistics Specification

## Purpose

Turns the workout history into a few clear answers about regularity, amount of training and progress in single exercises.

## Requirements

### Requirement: This week against the targets
When the weekly targets are switched on, the page SHALL show, for the current week from Monday to Sunday, the number of days with strength, mobility and cardio against the targets of 2, 3 and 1 days. A day SHALL count once per group.

#### Scenario: Two workouts on one day
- **WHEN** the person did two strength workouts on Tuesday and nothing else this week
- **THEN** strength shows 1 of 2 days

#### Scenario: More than the target
- **WHEN** mobility was done on 5 days
- **THEN** mobility shows 5 of 3 days and is marked as reached

#### Scenario: Switched off
- **WHEN** the weekly targets are switched off
- **THEN** the page shows neither this week nor the weeks in a row, and the calendar, totals and progress as before

### Requirement: Walks and the cardio target
Only the run SHALL count towards the cardio target. Walks SHALL still be shown in the calendar and in the totals.

#### Scenario: Only a walk
- **WHEN** the weekly targets are switched on and the only cardio this week is a walk
- **THEN** cardio shows 0 of 1 days and the walk is visible in the calendar

### Requirement: Weeks on target
When the weekly targets are switched on, the page SHALL show how many weeks in a row reached all three targets, and the longest such row if it is at least 1. The current week SHALL add to the row once it reaches the targets and SHALL NOT break it before it ends. When the current row is 0, the page SHALL instead show what is missing this week to start one, or, when the missing days no longer fit in this week, that the next chance starts on Monday.

#### Scenario: Unfinished week
- **WHEN** the last 3 weeks reached all targets and today is Tuesday with nothing done yet
- **THEN** the current row is 3 weeks

#### Scenario: Current week reached
- **WHEN** the last 3 weeks reached all targets and the current week has reached them too
- **THEN** the current row is 4 weeks

#### Scenario: Missed week
- **WHEN** last week did not reach the mobility target
- **THEN** the current row counts only the current week, if it has reached the targets, and the longest row is unchanged

#### Scenario: Turn of the year
- **WHEN** a week starts on 28 December 2026 and ends on 3 January 2027
- **THEN** it counts as one week

#### Scenario: No row yet
- **WHEN** no week has reached all targets, today is Wednesday, and strength is at 1 of 2, mobility at 1 of 3 and cardio at 1 of 1
- **THEN** the page says that 1 day of strength and 2 days of mobility are missing to start a row, and shows no "0 weeks"

#### Scenario: Too late this week
- **WHEN** the current row is 0, today is Sunday and mobility is at 1 of 3
- **THEN** the page says that the next chance starts on Monday

### Requirement: Totals of the month
For the month shown in the calendar, the page SHALL show the number of workouts, the number of training days and the total training time.

#### Scenario: Another month
- **WHEN** the person moves the calendar to the previous month
- **THEN** the totals show that month

### Requirement: Totals per exercise
The page SHALL show for every exercise done at least once how many stages were done, and, where it applies: all repetitions and the best set, the longest hold, or the total time.

#### Scenario: Push-ups
- **WHEN** the history holds Push-ups with 14, 11 and 8 repetitions and one set without a count
- **THEN** Push-ups show 4 sets, 33 repetitions and a best set of 14

#### Scenario: Partial workouts count
- **WHEN** a partial workout contains 2 done sets of Squats
- **THEN** both sets are included

### Requirement: Progress of an exercise
For Push-ups, Door Frame Rows and Squats the page SHALL show the best set of each workout over time, and for Hollow Hold and Bar Hang the longest hold. The values SHALL also be available as text.

#### Scenario: Several workouts
- **WHEN** the best sets of Push-ups in three workouts were 10, 12 and 14
- **THEN** a chart shows three points with their dates and values, rising from 10 to 14

#### Scenario: Not enough data
- **WHEN** an exercise has a value from only one workout
- **THEN** the value is shown with a note that progress appears after the next workout

### Requirement: Always up to date
Statistics SHALL follow the history. After a workout is saved, added, deleted or imported, the page SHALL show the new values without a reload.

#### Scenario: Delete a workout
- **WHEN** the weekly targets are switched on and the person deletes the only strength workout of the week
- **THEN** strength shows 0 of 2 days and the mark disappears from the calendar

### Requirement: This week first on a phone
When the weekly targets are switched on, on screens up to 760 px wide the current week with its targets and streaks SHALL come before the calendar, both on the screen and for screen readers.

#### Scenario: Open statistics on a phone
- **WHEN** the weekly targets are switched on and the person opens the statistics on a 375 px wide screen with workouts in the history
- **THEN** this week is the first panel, followed by the calendar

#### Scenario: Wide screen
- **WHEN** the weekly targets are switched on and the person opens the statistics on a 1440 px wide screen
- **THEN** the calendar and this week are next to each other at the top of the page

#### Scenario: Switched off
- **WHEN** the weekly targets are switched off and the person opens the statistics
- **THEN** the calendar is the first panel, and no empty place is left for the week

### Requirement: Lengths of time with units
The statistics SHALL write lengths of time with units and never in the form of a clock. Below one minute they SHALL show seconds, below one hour minutes and seconds, and from one hour up hours and full minutes. A part equal to zero SHALL be left out, except that a zero length SHALL be shown as 0 s. Totals of the month SHALL still be shown in full minutes.

#### Scenario: Length of a workout
- **WHEN** a workout of 1364 seconds is shown in the details of its day
- **THEN** its length is written as 22 min 44 s

#### Scenario: Full minutes
- **WHEN** a run of 1500 seconds is shown
- **THEN** its length is written as 25 min

#### Scenario: More than an hour
- **WHEN** all walks together lasted 3905 seconds
- **THEN** the total is written as 1 h 5 min
