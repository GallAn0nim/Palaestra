# Spec Delta

## MODIFIED Requirements

### Requirement: Weeks on target
The page SHALL show how many weeks in a row reached all three targets, and the longest such row. The current week SHALL add to the row once it reaches the targets and SHALL NOT break it before it ends. When the current row is 0, the page SHALL show in its place what is missing this week to start one. When the missing days no longer fit in this week, it SHALL say that the next chance starts on Monday. The longest row SHALL be shown only when it is at least 1.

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
