# workout-routines Specification Delta

## MODIFIED Requirements

### Requirement: Changing the exercises before the start
Adding or removing exercises after choosing a routine SHALL change only the next session. The routine SHALL stay chosen, its durations SHALL stay in use, and the start page SHALL say that it was changed for this session. Choosing another routine, a preset, the suggestion or Clear SHALL end the choice. A preset chosen then SHALL start a new selection with exactly its exercises.

#### Scenario: One exercise less
- **WHEN** the routine Monday has own rests of 60 seconds and the person removes Squats before the start
- **THEN** the session has no Squats and rests of 60 seconds, the page says that Monday was changed for this session, and the saved routine still contains Squats

#### Scenario: Back to the routine
- **WHEN** the person chooses the changed routine again
- **THEN** exactly its exercises are selected and it is no longer shown as changed

#### Scenario: Preset instead
- **WHEN** the routine Monday has own rests of 60 seconds and the person chooses the preset Strength
- **THEN** no routine is chosen, exactly the 5 strength exercises are selected and rests have the general length
