# weekly-guidance Specification Delta

## MODIFIED Requirements

### Requirement: Suggestion for today
When the weekly targets are switched on, the start page SHALL suggest one group: of the groups below their target and not yet counted today, the one with the most missing days. With equal numbers, strength SHALL come before mobility and mobility before cardio. The suggestion SHALL NOT change the selection until the person accepts it, and accepting SHALL replace the selection with the exercises of that group and end the choice of a routine.

#### Scenario: Most missing days
- **WHEN** strength is at 1 of 2, mobility at 1 of 3 and cardio at 1 of 1, and nothing was done today
- **THEN** Mobility is suggested

#### Scenario: Equal numbers
- **WHEN** strength is at 0 of 2 and mobility at 1 of 3, and nothing was done today
- **THEN** Strength is suggested

#### Scenario: Accept
- **WHEN** Push-ups are selected and the person accepts the suggestion Mobility
- **THEN** exactly the 7 mobility exercises are selected, the preset Mobility is marked as active and the suggestion is marked as chosen

#### Scenario: Suggested group among others
- **WHEN** Mobility is suggested and the presets Strength and Mobility are active
- **THEN** the suggestion is not marked as chosen, and accepting it leaves exactly the 7 mobility exercises selected

#### Scenario: Routine with the same exercises
- **WHEN** Mobility is suggested and the person chooses a routine with exactly the 7 mobility exercises
- **THEN** the routine is marked as chosen and the suggestion is not

#### Scenario: Ignore
- **WHEN** the person does not accept the suggestion and starts a session
- **THEN** the session contains the exercises that were selected before

#### Scenario: Already done today
- **WHEN** mobility is at 1 of 3 and was done today, and strength and cardio have reached their targets
- **THEN** no group is suggested and the page says that today's part is done

#### Scenario: All targets reached
- **WHEN** all three targets of the week are reached
- **THEN** no group is suggested and the page says that the week is complete
