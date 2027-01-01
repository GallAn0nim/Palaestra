# exercise-library Specification Delta

## MODIFIED Requirements

### Requirement: Session plan
The start page SHALL show the chosen exercises in order, their number, the number of stages, and the estimated time. Stages SHALL be counted as sets for strength, sides for two-sided exercises, and one for the rest. Without a routine the order SHALL be that of the catalogue. When a routine is chosen, the plan SHALL show its name and follow its order. When that routine has own durations, the plan SHALL use them and SHALL show its strength rest without a way to change it there.

#### Scenario: Strength plan
- **WHEN** the 5 strength exercises are selected with the default settings
- **THEN** the plan shows 5 exercises and 15 stages
- **AND** the estimate covers preparation and rests and says that the time of the sets comes on top

#### Scenario: Nothing selected
- **WHEN** no exercise is selected
- **THEN** the plan explains how to choose exercises and the session cannot be started

#### Scenario: Routine with own rest
- **WHEN** the chosen routine Monday has an own strength rest of 60 seconds and the general one is 90 seconds
- **THEN** the plan shows Monday and a rest of 60 seconds, and the estimate uses 60 seconds

#### Scenario: Routine with the general settings
- **WHEN** the chosen routine follows the general durations and the person changes the rest in the plan
- **THEN** the general strength rest changes, as without a routine

#### Scenario: Order of a routine
- **WHEN** the chosen routine Monday has Squats before Push-ups
- **THEN** the plan shows Squats first and Push-ups second

#### Scenario: Order without a routine
- **WHEN** no routine is chosen and the person selects Squats and then Push-ups
- **THEN** the plan shows Push-ups first and Squats second
