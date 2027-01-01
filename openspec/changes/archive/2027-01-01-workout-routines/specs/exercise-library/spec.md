# exercise-library Specification Delta

## MODIFIED Requirements

### Requirement: Presets
The start page SHALL offer the presets Strength, Mobility, Cardio and Everything, and a Clear action. A preset SHALL replace the current selection. A preset SHALL be marked as active exactly when the selection equals it and no routine is chosen.

#### Scenario: Preset replaces the selection
- **WHEN** Push-ups are selected and the person chooses the preset Mobility
- **THEN** exactly the 7 mobility exercises are selected and Mobility is marked as active

#### Scenario: Changed preset is no longer active
- **WHEN** the preset Mobility is active and the person removes Cat-Cow
- **THEN** no preset is marked as active

#### Scenario: Routine with the same exercises
- **WHEN** the person chooses a routine with exactly the 5 strength exercises
- **THEN** the routine is marked as chosen and the preset Strength is not marked

### Requirement: Session plan
The start page SHALL show the chosen exercises in catalogue order, their number, the number of stages, and the estimated time. Stages SHALL be counted as sets for strength, sides for two-sided exercises, and one for the rest. When a routine is chosen, the plan SHALL show its name. When that routine has own durations, the plan SHALL use them and SHALL show its strength rest without a way to change it there.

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
