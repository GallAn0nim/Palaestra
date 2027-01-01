# exercise-library Specification

## Purpose

Lets the person browse the available exercises, learn how each one is done, and choose what the next session contains.

## Requirements

### Requirement: Exercise catalogue
The start page SHALL list 14 exercises in three groups, in the order and with the names, doses and modes defined in the change's design: 5 strength, 7 mobility and 2 cardio. Each group SHALL show its recommended weekly frequency.

#### Scenario: Start page shows all groups
- **WHEN** the person opens the start page
- **THEN** the groups Strength, Mobility and Cardio are shown with 5, 7 and 2 exercises
- **AND** every exercise shows its name and dose

### Requirement: Choosing exercises
The person SHALL be able to add an exercise to the session and remove it, by its card, by its checkbox, from the exercise details and from the list of chosen exercises.

#### Scenario: Add and remove
- **WHEN** the person selects the Push-ups card and then selects it again
- **THEN** Push-ups are first added to the session and then removed from it

#### Scenario: Keyboard only
- **WHEN** the person moves with the keyboard to an exercise's checkbox and presses Space
- **THEN** the exercise is added to the session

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

### Requirement: Exercise details
The person SHALL be able to open the details of an exercise with its name, dose, time in the session and three technique cues, without changing the selection.

#### Scenario: Open and close details
- **WHEN** the person opens the details of Squats and presses Escape
- **THEN** the details close, focus returns to the control that opened them and the selection is unchanged

### Requirement: Selection is remembered
The selection SHALL be kept on the device. On the first visit the strength exercises SHALL be selected.

#### Scenario: Return the next day
- **WHEN** the person selects only Cat-Cow, closes the page and opens it again
- **THEN** only Cat-Cow is selected

#### Scenario: Damaged stored selection
- **WHEN** the stored selection cannot be read or contains an unknown exercise
- **THEN** the page opens normally, using the known exercises or, if nothing can be read, the first-visit selection

### Requirement: Start bar on a phone
On screens up to 760 px wide, a bar with the start button SHALL stay at the bottom of the start page and SHALL show the number of chosen exercises and the estimated time from the session plan. When the plan contains sets that the person ends by hand, the bar SHALL say that their time comes on top.

#### Scenario: Mobility
- **WHEN** only exercises with a known length are selected
- **THEN** the bar shows their number and the same number of minutes as the session plan

#### Scenario: Strength
- **WHEN** the 5 strength exercises are selected
- **THEN** the bar shows 5 exercises, the estimated minutes and that the sets come on top

#### Scenario: Nothing selected
- **WHEN** no exercise is selected
- **THEN** the bar shows 0 exercises without a time, and the session cannot be started

#### Scenario: Narrow screen
- **WHEN** the bar is shown on a 375 px wide screen in Polish or English
- **THEN** its texts and the start button fit without scrolling sideways
