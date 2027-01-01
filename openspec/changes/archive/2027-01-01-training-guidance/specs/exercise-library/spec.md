# Spec Delta

## ADDED Requirements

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
