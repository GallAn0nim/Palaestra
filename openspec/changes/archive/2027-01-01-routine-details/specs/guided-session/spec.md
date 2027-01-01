# guided-session Specification Delta

## MODIFIED Requirements

### Requirement: Order of stages
A session SHALL start with the preparation time, then run the chosen exercises in the order of the session plan. Strength exercises SHALL have 3 sets. Two-sided exercises SHALL have a left stage and then a right stage.

#### Scenario: Mixed session
- **WHEN** a session with Push-ups and Couch Stretch starts without a routine and with the default settings
- **THEN** the stages are preparation, three sets of Push-ups, Couch Stretch left, Couch Stretch right, with breaks between them

#### Scenario: Order of a routine
- **WHEN** the chosen routine has Couch Stretch before Push-ups and its session starts
- **THEN** the exercise stages are Couch Stretch left, Couch Stretch right and then three sets of Push-ups

#### Scenario: No preparation
- **WHEN** the preparation time is set to 0 seconds and a session starts
- **THEN** the first exercise begins at once
