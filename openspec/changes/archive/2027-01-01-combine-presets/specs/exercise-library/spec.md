# exercise-library Specification Delta

## REMOVED Requirements

### Requirement: Presets
**Reason**: A preset replaced the whole selection, so two groups could not be combined.
**Migration**: Replaced by "Presets add and remove groups". The saved selection stays valid.

## ADDED Requirements

### Requirement: Presets add and remove groups
The start page SHALL offer the presets Strength, Mobility, Cardio and Everything, and a Clear action. A preset SHALL be marked as active exactly when all its exercises are selected and no routine is chosen, so several presets can be active at once. Choosing an active preset SHALL remove its exercises from the selection. Choosing any other preset SHALL add its missing exercises. The other selected exercises SHALL stay selected in both cases.

#### Scenario: Two groups
- **WHEN** the preset Strength is active and the person chooses the preset Cardio
- **THEN** exactly the strength and cardio exercises are selected, and Strength and Cardio are both marked as active

#### Scenario: Group is removed
- **WHEN** the presets Strength and Cardio are active and the person chooses Strength
- **THEN** exactly the cardio exercises are selected and only Cardio is marked as active

#### Scenario: Single exercise stays
- **WHEN** only Push-ups are selected and the person chooses the preset Mobility
- **THEN** Push-ups and the 7 mobility exercises are selected and only Mobility is marked as active

#### Scenario: Part of a group is completed
- **WHEN** only Push-ups are selected and the person chooses the preset Strength
- **THEN** all 5 strength exercises are selected and Strength is marked as active

#### Scenario: Everything
- **WHEN** the person chooses the preset Everything
- **THEN** all 14 exercises are selected and all four presets are marked as active

#### Scenario: Everything is removed
- **WHEN** the preset Everything is active and the person chooses it again
- **THEN** no exercise is selected and no preset is marked as active

#### Scenario: Changed preset is no longer active
- **WHEN** the presets Strength and Mobility are active and the person removes Cat-Cow
- **THEN** only Strength is marked as active

#### Scenario: Routine with the same exercises
- **WHEN** the person chooses a routine with exactly the 5 strength exercises
- **THEN** the routine is marked as chosen and the preset Strength is not marked
