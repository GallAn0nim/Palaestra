# Exercise defaults

## Purpose

Gives every newly added exercise sensible parameters, so the person sets them once and not in every session.

## ADDED Requirements

### Requirement: Parameters of a newly added exercise
An exercise added to a session or plan SHALL get its parameters in this order: the person's own defaults of that exercise; otherwise the shared parameters that are switched on; otherwise the base values of the catalogue. Choosing a plan SHALL restore the parameters saved in the plan. Changing defaults SHALL NOT change saved plans, the working session or the history.

#### Scenario: Own defaults win over shared ones
- **WHEN** the shared number of sets is 4, the own defaults of Push-ups are 3 × 10, and the person adds Push-ups to a session without a plan
- **THEN** they have 3 × 10

#### Scenario: Plan wins over own defaults
- **WHEN** the own defaults of Push-ups are 3 × 10 and the person chooses a plan with Push-ups 3 × 8
- **THEN** they have 3 × 8

#### Scenario: Only the shared sets
- **WHEN** only the shared number of sets is switched on, with 4, and the person adds Squats without own defaults
- **THEN** they have 4 sets to failure

#### Scenario: Exercise added to a plan for today
- **WHEN** a plan is chosen and the person adds Walk, whose own defaults are 2.5 km at 3°
- **THEN** Walk has 2.5 km at 3° and the exercises of the plan keep their parameters

### Requirement: Exercises page
The Exercises page SHALL list the whole catalogue with the parameters that each exercise gets when added. Exercises with own defaults SHALL be marked with text, not only with colour. The page SHALL have the same search as the start page and the filters All, Strength, Mobility, Cardio and Mine, the last with the number of exercises with own defaults.

#### Scenario: Own defaults
- **WHEN** the person sets the defaults of Push-ups to 3 × 10 and saves
- **THEN** the card of Push-ups shows 3 × 10 and the mark of own settings, and Mine shows 1

#### Scenario: Nothing of my own
- **WHEN** no exercise has own defaults and the person chooses Mine
- **THEN** the page says so and offers to show all exercises

#### Scenario: Nothing found
- **WHEN** the search matches no exercise
- **THEN** the page says so and offers to show all exercises

### Requirement: Own defaults of an exercise
The person SHALL be able to set own defaults of an exercise: sets, target, modifiers and, if wanted, an own rest. They SHALL be editable on the Exercises page, and SHALL also be saved from the parameters of an exercise in a session when the person chooses that there. Defaults equal to what the exercise would get without them SHALL NOT count as own.

#### Scenario: Save from a session
- **WHEN** the person sets Push-ups to 3 × 10 for today and chooses to keep it as the default
- **THEN** the session has 3 × 10, and Push-ups added later have 3 × 10

#### Scenario: Only for today
- **WHEN** the person sets Push-ups to 3 × 10 for today without that choice
- **THEN** the defaults of Push-ups are unchanged

#### Scenario: Return the next day
- **WHEN** the person saves own defaults, closes the page and opens it the next day
- **THEN** the own defaults are there

#### Scenario: Damaged defaults
- **WHEN** the stored defaults of one exercise cannot be read
- **THEN** that exercise uses the shared or base values and the others keep their own

### Requirement: Restoring the base
The person SHALL be able to restore one exercise, and, after confirming, all exercises at once. Restoring SHALL keep the shared parameters, plans, the working session and the history.

#### Scenario: One exercise
- **WHEN** the person restores Push-ups in their form and saves
- **THEN** Push-ups lose the mark of own settings and follow the shared parameters

#### Scenario: All exercises
- **WHEN** three exercises have own defaults and the person confirms removing them all
- **THEN** Mine shows 0 and the shared parameters are unchanged

#### Scenario: Change of mind
- **WHEN** the person does not confirm
- **THEN** all own defaults stay

### Requirement: Shared parameters
The settings SHALL hold shared parameters for newly added exercises: a number of sets and a target, each switched on separately and off by default, modifiers, a rest between sets (default 90 s) and a rest between exercises (default 15 s). A shared target SHALL apply to cardio too. New sessions without a plan and new plans SHALL start with these rests. An empty working session without a plan SHALL follow a change of the rests at once.

#### Scenario: Shared target
- **WHEN** the person switches on a shared target of 10 repetitions and adds Squats without own defaults
- **THEN** Squats have 3 sets of 10 repetitions

#### Scenario: Shared target to failure
- **WHEN** the shared target is to failure and the person adds Hollow Hold
- **THEN** Hollow Hold is held until the position is lost

#### Scenario: Switched off again
- **WHEN** the person switches the shared number of sets off
- **THEN** newly added exercises have the number of sets from the catalogue

#### Scenario: Plan keeps its rests
- **WHEN** a plan has 60 seconds between sets and the person changes the shared rest to 120 seconds
- **THEN** the plan still has 60 seconds
