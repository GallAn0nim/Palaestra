# Exercise parameters

## Purpose

Lets the person say exactly how an exercise is done: how many sets, towards which target, under which conditions and with how much rest.

## ADDED Requirements

### Requirement: Target of a set
Every exercise in a session or plan SHALL have 1–20 sets and exactly one target for each set: to failure, repetitions (1–100), time (1 second to 180 minutes) or distance (1 metre to 100 kilometres). Every kind of target SHALL be available for every exercise. For two-sided exercises the target SHALL apply to each side and SHALL be labelled so.

#### Scenario: Repetitions
- **WHEN** the person sets Push-ups to 3 sets of 10 repetitions
- **THEN** the exercise is shown as 3 × 10 repetitions

#### Scenario: To failure
- **WHEN** the person chooses the target to failure for Push-ups and for Bar Hang
- **THEN** no number is asked for, and Push-ups are shown as "to failure" and Bar Hang as "until the position is lost"

#### Scenario: Two sides
- **WHEN** Couch Stretch has a target of 50 seconds
- **THEN** it is shown as 50 seconds per side

### Requirement: Units of time and distance
Time SHALL be entered in seconds or minutes and distance in metres or kilometres. Fractions SHALL be accepted with a comma and with a point, as long as they give whole seconds or metres. Changing the unit SHALL keep the same amount.

#### Scenario: Kilometres to metres
- **WHEN** the target is 2,5 km with an incline of 3° and the person changes the unit to metres
- **THEN** the field shows 2500 and the incline is still 3°

#### Scenario: Seconds to minutes
- **WHEN** the target is 120 seconds and the person changes the unit to minutes
- **THEN** the field shows 2

#### Scenario: Comma and point
- **WHEN** the person enters 2,5 or 2.5 in Polish or in English
- **THEN** both are read as two and a half

### Requirement: Modifiers
The person SHALL be able to add modifiers to an exercise: a weight in kg or lb, an incline in degrees or percent, bands with an optional description, and own notes. All SHALL be optional and may be combined. Weight, incline and bands SHALL be available once each. Modifiers SHALL NOT change the timing of a session.

#### Scenario: Treadmill
- **WHEN** the person sets Walk to 2.5 km and adds an incline of 3° and the note "uphill march"
- **THEN** the exercise shows the distance and both modifiers wherever it is listed

#### Scenario: Weight only once
- **WHEN** an exercise already has a weight
- **THEN** a second weight cannot be added, and the other modifiers can

#### Scenario: Bands without a description
- **WHEN** the person adds bands and leaves the description empty
- **THEN** the exercise shows the modifier bands

### Requirement: Rests
A session and a plan SHALL have a rest between sets and a rest between exercises, each 0–600 seconds. An exercise MAY have an own rest between its sets, which replaces the one of the session or plan. Changing the rest of the whole session or plan SHALL keep the own rests, unless the person chooses in the same form to replace them.

#### Scenario: Own rest stays
- **WHEN** Push-ups have an own rest of 60 seconds and the person changes the rest between sets of the session to 90 seconds
- **THEN** Push-ups keep 60 seconds and the other exercises have 90 seconds

#### Scenario: Own rests are replaced
- **WHEN** the person changes the rest between sets to 90 seconds and chooses to replace the own rests
- **THEN** all exercises have 90 seconds and none has an own rest

#### Scenario: No own rests
- **WHEN** no exercise has an own rest
- **THEN** the form does not offer to replace them

### Requirement: Editing parameters
The person SHALL be able to open the parameters of an exercise from its card and from the list of the session or plan. Changes SHALL apply only after they are confirmed. For an exercise that is not in the session or plan, confirming SHALL add it. The form SHALL offer to go back to the default parameters.

#### Scenario: Change for today
- **WHEN** the chosen plan has Push-ups 3 × to failure and the person sets them to 3 × 10 on the start page
- **THEN** the session has 3 × 10 and the saved plan is unchanged

#### Scenario: Cancel
- **WHEN** the person changes the number of sets and closes the form without confirming
- **THEN** the exercise is unchanged

#### Scenario: Exercise not chosen yet
- **WHEN** the person opens the parameters of Squats that are not in the session, sets 2 sets and confirms
- **THEN** Squats are added with 2 sets

### Requirement: Correct input
A missing target, a value outside its limits, a weight or incline that is not above 0 and an empty note SHALL be explained next to their field, and SHALL NOT be saved. Everything else that was entered SHALL be kept. A weight SHALL be at most 500, an incline at most 100 and a text at most 90 characters.

#### Scenario: Zero repetitions
- **WHEN** the person enters 0 repetitions, adds a weight of 10 kg and confirms
- **THEN** nothing is saved, the field of the repetitions explains the allowed range and the weight is still there

#### Scenario: Empty note
- **WHEN** the person adds a note, leaves it empty and confirms
- **THEN** the form asks to write the note or remove it

#### Scenario: Negative rest
- **WHEN** the person enters -5 as the rest between sets
- **THEN** the field explains the allowed range and the last correct value stays in use
