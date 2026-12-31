# exercise-illustrations Specification

## Purpose

Shows every exercise so clearly that a person who has never done it understands the position, the movement and which part of the body works.

## Requirements

### Requirement: Every exercise is illustrated
Each of the 14 exercises SHALL have its own illustration on its card, in its details and in the session. During a break the session SHALL show the next exercise.

#### Scenario: Cards
- **WHEN** the start page opens
- **THEN** each card shows a still picture of the exercise's most characteristic position

#### Scenario: Break
- **WHEN** a break before Squats runs
- **THEN** the illustration shows Squats and is marked as the next exercise

### Requirement: Two matching views
The details and the session SHALL show two views of the exercise, each with its name and a short tip about what that view makes visible. Both views SHALL show the same moment of the same movement.

#### Scenario: Lowest point of a push-up
- **WHEN** the side view shows the lowest point of a push-up
- **THEN** the second view shows the lowest point too, with the elbows bent by the same angle

### Requirement: Believable body
The figure SHALL keep the same proportions in every exercise and every moment. Knees and elbows SHALL bend only the way human joints do and within a human range. The figure SHALL have recognisable hands, feet, head and clothing.

#### Scenario: Constant proportions
- **WHEN** the lengths of the figure's limbs are measured in all exercises through the whole movement
- **THEN** each length differs by no more than 1%

#### Scenario: Joint range
- **WHEN** the knees and elbows are measured in all exercises through the whole movement
- **THEN** none bends backwards or beyond the range given in the design

### Requirement: Steady contact
Hands and feet that rest on the floor, wall, door frame or bar SHALL stay in place while the body moves, and no part of the body SHALL go through the floor.

#### Scenario: Push-up
- **WHEN** a push-up goes from the top to the bottom and back
- **THEN** hands and toes stay in the same place on the floor

### Requirement: Highlighted muscles
The illustration SHALL highlight the main working or stretched areas of the exercise. The details SHALL also name them in text, so that colour is not the only information.

#### Scenario: Squats
- **WHEN** the person opens the details of Squats
- **THEN** the front of the thighs and the buttocks are highlighted where the view shows them, and both are named in text

### Requirement: Movement
Exercises with movement SHALL be shown as a smooth, continuous animation without a visible jump when it repeats. For exercises with guided repetitions, one animation cycle in the session SHALL last exactly one repetition. Holds SHALL be shown still.

#### Scenario: Cat-Cow in the session
- **WHEN** repetition 3 of Cat-Cow starts
- **THEN** the animation starts its cycle from the beginning

#### Scenario: Pause
- **WHEN** the person pauses the session
- **THEN** the animation stops at the current moment and continues from it later

### Requirement: Correct side
For two-sided exercises the illustration SHALL show the side that is being trained.

#### Scenario: Right side of Couch Stretch
- **WHEN** the right side of Couch Stretch runs
- **THEN** the figure stretches its right leg in both views

### Requirement: Animations turned off
With animations off, the figure SHALL stand still. Exercises with movement SHALL then show the starting and the final position, so the movement can still be understood.

#### Scenario: Squats without animation
- **WHEN** animations are off and the person opens the details of Squats
- **THEN** the standing and the lowest position are shown, and nothing moves

### Requirement: Readable everywhere
Illustrations SHALL stay sharp at every size, fit a 375 px wide screen without scrolling sideways, and have a text description for screen readers in the chosen language.

#### Scenario: Screen reader
- **WHEN** a screen reader reaches the illustration of the Bar Hang in English
- **THEN** it reads the name of the exercise and of the view in English
