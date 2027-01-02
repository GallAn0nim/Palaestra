# Exercise library

## ADDED Requirements

### Requirement: Search and filter
The start page and the editor of a plan SHALL have a search over the names, synonyms and body parts of the exercises in both languages, without regard to case and accents, and a choice between all and only the selected exercises. Searching and filtering SHALL NOT change the selection.

#### Scenario: Synonym without accents
- **WHEN** the interface is in Polish and the person types "bieznia"
- **THEN** Walk is shown

#### Scenario: Selection stays
- **WHEN** Squats are selected, the person searches for a walk, adds it and clears the search
- **THEN** Squats and Walk are selected

#### Scenario: Nothing found
- **WHEN** no exercise matches
- **THEN** the page says so and offers to show all exercises

#### Scenario: Only selected
- **WHEN** the person shows only the selected exercises and removes the last one
- **THEN** the list says that nothing is selected and offers to show all exercises

### Requirement: Order of the session
The person SHALL be able to move exercises in the working session and in the editor of a plan with buttons, also with the keyboard, and by dragging a handle with a mouse or a finger. Each move SHALL be announced to screen readers and the focus SHALL stay on the moved exercise. A move beyond the first or last place SHALL be unavailable. Touching a row outside the handle SHALL scroll as usual, and dragging to an edge SHALL scroll the list.

#### Scenario: Move up
- **WHEN** the order is Push-ups, Rows, Squats and the person moves Squats up
- **THEN** the order is Push-ups, Squats, Rows, and it is the same after a refresh

#### Scenario: First place reached
- **WHEN** the person moves the second exercise up with the keyboard
- **THEN** it is first, it cannot be moved further up, and the focus is on its button for moving down

#### Scenario: Drag cancelled
- **WHEN** the person presses Escape while dragging, or the system interrupts the touch
- **THEN** the order is as it was before dragging

#### Scenario: Scrolling
- **WHEN** the person swipes over the name of an exercise on a phone
- **THEN** the list scrolls and the order does not change

### Requirement: Group buttons
The start page SHALL offer the presets Strength, Mobility, Cardio and Everything, and a Clear action. A preset SHALL be marked as active exactly when all its exercises are selected and no plan is chosen, so several can be active at once. Choosing an active preset SHALL remove its exercises. Choosing another one SHALL add its missing exercises with their default parameters, in catalogue order. Other selected exercises SHALL stay.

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

### Requirement: Groups and plans
While a plan is chosen, no preset SHALL be marked as active, and choosing one SHALL start a new session with exactly its exercises, without the plan.

#### Scenario: Plan with the same exercises
- **WHEN** the person chooses a plan with exactly the 5 strength exercises
- **THEN** the plan is marked as chosen and the preset Strength is not marked

#### Scenario: Preset after a plan
- **WHEN** an unchanged plan is chosen and the person chooses the preset Strength
- **THEN** no plan is chosen and the session has exactly the 5 strength exercises with their default parameters

### Requirement: Working session on the start page
The start page SHALL show the working session: the name of the plan or that there is none, the numbers of exercises and sets, the estimated time, the rests, and every exercise in order with its number, sets, target, modifiers and own rest. The person SHALL be able to change there the parameters, the rests and the order, and to remove exercises. Sides SHALL NOT be counted as separate sets. The session SHALL NOT start, or be saved as a plan, without an exercise.

#### Scenario: Strength
- **WHEN** the 5 strength exercises are selected with the default settings
- **THEN** the session shows 5 exercises and 15 sets, and the estimate covers preparation and rests and says that the time of the sets comes on top

#### Scenario: Nothing selected
- **WHEN** no exercise is selected
- **THEN** the session explains how to choose exercises, and it cannot be started or saved

#### Scenario: Own rest
- **WHEN** Push-ups have an own rest of 60 seconds and the session 90 seconds
- **THEN** Push-ups show 60 seconds and the estimate uses it for them

#### Scenario: Two sides
- **WHEN** Couch Stretch with 2 sets is the only exercise
- **THEN** the session shows 2 sets, and the estimate covers both sides of each

## MODIFIED Requirements

### Requirement: Exercise catalogue
The start page SHALL list 14 exercises in three groups, in the order, with the names and with the base parameters defined in the change's design: 5 strength, 7 mobility and 2 cardio. Each card SHALL show the sets, target and modifiers that the exercise has in the session, or would get when added. Each group SHALL show how many of its exercises are chosen.

#### Scenario: Start page shows all groups
- **WHEN** the person opens the start page
- **THEN** the groups Strength, Mobility and Cardio are shown with 5, 7 and 2 exercises
- **AND** every exercise shows its name and parameters

### Requirement: Choosing exercises
The person SHALL be able to add an exercise to the session and remove it, by its card, by its checkbox, from the exercise details and from the list of the session. An added exercise SHALL go to the end of the session, with its default parameters.

#### Scenario: Add and remove
- **WHEN** the person selects the Push-ups card and then selects it again
- **THEN** Push-ups are first added to the session and then removed from it

#### Scenario: Keyboard only
- **WHEN** the person moves with the keyboard to an exercise's checkbox and presses Space
- **THEN** the exercise is added to the session

### Requirement: Exercise details
The person SHALL be able to open the details of an exercise with its name, parameters, three technique cues and the results of the last workout with it, without changing the selection.

#### Scenario: Open and close details
- **WHEN** the person opens the details of Squats and presses Escape
- **THEN** the details close, focus returns to the control that opened them and the selection is unchanged

#### Scenario: Last results
- **WHEN** the last workout with Push-ups had 14, 12 and 10 repetitions
- **THEN** the details show its day and 14, 12 and 10

#### Scenario: Never done
- **WHEN** an exercise was never done
- **THEN** the details show no last results

### Requirement: Selection is remembered
The working session with its order, parameters, rests and chosen plan SHALL be kept on the device. On the first visit the strength exercises SHALL be selected.

#### Scenario: Return the next day
- **WHEN** the person selects only Cat-Cow, closes the page and opens it again
- **THEN** only Cat-Cow is selected

#### Scenario: Damaged stored selection
- **WHEN** the stored selection cannot be read or contains an unknown exercise
- **THEN** the page opens normally, using the known exercises or, if nothing can be read, the first-visit selection

### Requirement: Start bar on a phone
On screens up to 760 px wide, a bar SHALL stay at the bottom of the start page and SHALL show the number of chosen exercises and the estimated time from the session plan. It SHALL open the session in a panel from the bottom, where it can be checked, changed, started and saved as a plan. When the plan contains sets that the person ends by hand, the bar SHALL say that their time comes on top.

#### Scenario: Mobility
- **WHEN** only exercises with a known length are selected
- **THEN** the bar shows their number and the same number of minutes as the session plan

#### Scenario: Strength
- **WHEN** the 5 strength exercises are selected
- **THEN** the bar shows 5 exercises, the estimated minutes and that the sets come on top

#### Scenario: Nothing selected
- **WHEN** no exercise is selected
- **THEN** the bar shows 0 exercises without a time, and the panel cannot be opened

#### Scenario: Narrow screen
- **WHEN** the bar is shown on a 375 px wide screen in Polish or English
- **THEN** its texts and its button fit without scrolling sideways

#### Scenario: Check and start
- **WHEN** the person opens the panel on a phone
- **THEN** the exercises can be moved, changed and removed there, and the start button is visible without scrolling

## REMOVED Requirements

### Requirement: Presets add and remove groups
**Reason**: Exercises have parameters and an own order, and routines became plans.
**Migration**: Replaced by the requirement "Group buttons".

### Requirement: Session plan
**Reason**: Exercises have parameters and an own order, and routines became plans.
**Migration**: Replaced by the requirement "Working session on the start page".
