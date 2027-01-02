# Exercise illustrations

## ADDED Requirements

### Requirement: Sculptures on the cards
On every card that shows an exercise, the picture SHALL be a still sculpture of its most characteristic position, in the version of the chosen theme. For an exercise without an own sculpture, or when the picture cannot be loaded, the card SHALL show the still figure in the colours of the theme. The place of the picture SHALL have a fixed size. The sculptures SHALL work offline.

#### Scenario: Two themes
- **WHEN** the person switches from the dark to the light theme
- **THEN** the card of Push-ups changes from a marble to a bronze sculpture of the same position

#### Scenario: No sculpture yet
- **WHEN** there is no sculpture of Squats
- **THEN** the card of Squats shows the still figure, and no empty place

#### Scenario: Details stay animated
- **WHEN** the person opens the details of Push-ups or trains them
- **THEN** the animated figure with two views and highlighted muscles is shown

#### Scenario: Offline
- **WHEN** the person switches the theme without a connection
- **THEN** the sculptures of the other theme are shown

#### Scenario: Screen reader
- **WHEN** a screen reader reaches a card
- **THEN** it reads the name and the parameters once, and the picture adds nothing

## MODIFIED Requirements

### Requirement: Every exercise is illustrated
Each of the 14 exercises SHALL have its own picture on its card and its own animated illustration in its details and in the session. During a break the session SHALL show the next exercise.

#### Scenario: Cards
- **WHEN** the start page opens
- **THEN** each card shows a still picture of the exercise's most characteristic position

#### Scenario: Break
- **WHEN** a break before Squats runs
- **THEN** the illustration shows Squats and is marked as the next exercise
