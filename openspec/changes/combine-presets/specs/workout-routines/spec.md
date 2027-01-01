# workout-routines Specification Delta

## MODIFIED Requirements

### Requirement: Choosing a routine for a session
The start page SHALL offer the routines in their own section above the presets and the single exercises. Choosing a routine SHALL replace the selection with its exercises and mark the routine as chosen. Choosing the chosen routine again SHALL end the choice and leave no exercise selected, unless its exercises were changed for this session. Without routines, the section SHALL lead to the Routines page.

#### Scenario: Choose and start
- **WHEN** Cat-Cow is selected, and the person chooses the routine Monday with Push-ups and Squats and starts
- **THEN** the session contains exactly Push-ups and Squats, with the durations of the routine

#### Scenario: Chosen routine is clicked again
- **WHEN** the routine Monday has own rests of 60 seconds, is chosen and unchanged, and the person chooses it again
- **THEN** no routine is chosen, no exercise is selected and rests have the general length

#### Scenario: Single exercises
- **WHEN** no routine is chosen and the person selects single exercises and starts
- **THEN** the session contains those exercises with the general durations

#### Scenario: Return the next day
- **WHEN** the person chooses a routine, closes the page and opens it again
- **THEN** the routine is still chosen

#### Scenario: Chosen routine is edited
- **WHEN** the person adds Squats to the chosen routine and saves it
- **THEN** Squats are selected on the start page

#### Scenario: First visit
- **WHEN** there are no routines
- **THEN** the section leads to the Routines page, and single exercises can be chosen as before

### Requirement: Changing the exercises before the start
Adding or removing exercises after choosing a routine SHALL change only the next session. The routine SHALL stay chosen, its durations SHALL stay in use, and the start page SHALL say that it was changed for this session. Choosing another routine, a preset, the suggestion or Clear SHALL end the choice. A preset chosen then SHALL start a new selection with exactly its exercises.

#### Scenario: One exercise less
- **WHEN** the routine Monday has own rests of 60 seconds and the person removes Squats before the start
- **THEN** the session has no Squats and rests of 60 seconds, the page says that Monday was changed for this session, and the saved routine still contains Squats

#### Scenario: Back to the routine
- **WHEN** the person chooses the changed routine again
- **THEN** the routine stays chosen, exactly its exercises are selected and it is no longer shown as changed

#### Scenario: Preset instead
- **WHEN** the routine Monday has own rests of 60 seconds and the person chooses the preset Strength
- **THEN** no routine is chosen, exactly the 5 strength exercises are selected and rests have the general length
