# Training statistics

## ADDED Requirements

### Requirement: Weeks with all goals reached
When the goals are switched on and there is at least one weekly goal, the page SHALL show how many weeks in a row reached all present weekly goals, and the longest such row if it is at least 1. The current week SHALL add to the row once it reaches them and SHALL NOT break it before it ends. When the current row is 0, the page SHALL instead show which sessions are missing this week to start one.

#### Scenario: Unfinished week
- **WHEN** the last 3 weeks reached all weekly goals and today is Tuesday with nothing done yet
- **THEN** the current row is 3 weeks

#### Scenario: Current week reached
- **WHEN** the last 3 weeks reached all weekly goals and the current week has reached them too
- **THEN** the current row is 4 weeks

#### Scenario: Missed week
- **WHEN** last week did not reach the goal for mobility
- **THEN** the current row counts only the current week, if it has reached the goals, and the longest row is unchanged

#### Scenario: Turn of the year
- **WHEN** a week starts on 28 December 2026 and ends on 3 January 2027
- **THEN** it counts as one week

#### Scenario: No row yet
- **WHEN** no week has reached the goals, and strength is at 1 of 2 and mobility at 1 of 3
- **THEN** the page says that 1 session of strength and 2 of mobility are missing, and shows no "0 weeks"

#### Scenario: Goal changed
- **WHEN** the person lowers a weekly goal
- **THEN** earlier weeks are judged by the new goal

#### Scenario: No weekly goals
- **WHEN** there are only daily or monthly goals
- **THEN** no row of weeks is shown

### Requirement: Statistics follow the history
After a workout is saved, added, deleted or imported, the statistics and the goals SHALL show the new values without a reload.

#### Scenario: Delete the only workout
- **WHEN** the goals are switched on and the person deletes the only strength workout of the week
- **THEN** the weekly goal strength shows 0 and the mark disappears from the calendar

### Requirement: Goals first on a phone
When the goals are switched on and there is at least one, on screens up to 760 px wide the goals and the row of weeks SHALL come before the calendar, both on the screen and for screen readers.

#### Scenario: Open statistics on a phone
- **WHEN** the person has goals and opens the statistics on a 375 px wide screen with workouts in the history
- **THEN** the goals are the first panel, followed by the calendar

#### Scenario: Wide screen
- **WHEN** the person has goals and opens the statistics on a 1440 px wide screen
- **THEN** the calendar and the goals are next to each other at the top of the page

#### Scenario: Nothing to show
- **WHEN** the goals are switched off or there are none
- **THEN** the calendar is the first panel, and no empty place is left

## REMOVED Requirements

### Requirement: This week against the targets
**Reason**: Own goals replace the fixed targets.
**Migration**: See training-goals, "Showing the progress".

### Requirement: Walks and the cardio target
**Reason**: Every cardio exercise counts towards a cardio goal.
**Migration**: A goal for the run alone can be set for that exercise.

### Requirement: Weeks on target
**Reason**: The row follows own weekly goals and counts sessions.
**Migration**: Replaced by the requirement "Weeks with all goals reached".

### Requirement: Always up to date
**Reason**: The requirement named the fixed targets.
**Migration**: Replaced by the requirement "Statistics follow the history".

### Requirement: This week first on a phone
**Reason**: The panel shows goals of any period.
**Migration**: Replaced by the requirement "Goals first on a phone".
