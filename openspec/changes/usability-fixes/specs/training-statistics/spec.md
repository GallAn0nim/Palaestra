# Spec Delta

## ADDED Requirements

### Requirement: This week first on a phone
On screens up to 760 px wide, the current week with its targets and streaks SHALL come before the calendar, both on the screen and for screen readers.

#### Scenario: Open statistics on a phone
- **WHEN** the person opens the statistics on a 375 px wide screen with workouts in the history
- **THEN** this week is the first panel, followed by the calendar

#### Scenario: Wide screen
- **WHEN** the person opens the statistics on a 1440 px wide screen
- **THEN** the calendar and this week are next to each other at the top of the page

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
