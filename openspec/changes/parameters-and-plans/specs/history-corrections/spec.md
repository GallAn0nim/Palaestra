# History corrections

## MODIFIED Requirements

### Requirement: Adding a workout by hand
The person SHALL be able to add a workout with a day, at least one exercise and a total time from 1 to 600 minutes. A chosen exercise SHALL have the sets and the kind of target of its default parameters, and SHALL count as done with all its sets and sides. The repetitions or the distance of each set SHALL be optional.

#### Scenario: Run without the phone
- **WHEN** the person adds a run of 30 minutes on yesterday's date
- **THEN** yesterday shows cardio in the calendar and the time of the month grows by 30 minutes

#### Scenario: Strength with repetitions
- **WHEN** the person adds Push-ups with 12, 10 and 9 repetitions
- **THEN** the day's details show 12 / 10 / 9 and the totals and progress include them

#### Scenario: Marked as added by hand
- **WHEN** the person opens a day with a workout added by hand
- **THEN** the details say that it was added by hand and show no start time

#### Scenario: Distance
- **WHEN** the default of Walk is 1 × 2.5 km and the person adds a walk with 3 km
- **THEN** the day and the totals show 3 km
