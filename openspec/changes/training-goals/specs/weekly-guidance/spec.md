# Weekly guidance

## ADDED Requirements

### Requirement: Suggestion from own goals
When the goals are switched on and there is a weekly goal for at least one group, the start page SHALL suggest one group: of the groups below their weekly goal and without a counted session today, the one with the most missing sessions. With equal numbers, strength SHALL come before mobility and mobility before cardio. The suggestion SHALL NOT change the working session until the person accepts it. Accepting SHALL start a new session with that group, without a plan.

#### Scenario: Most missing sessions
- **WHEN** strength is at 1 of 2, mobility at 1 of 3 and cardio at 1 of 1, and nothing was done today
- **THEN** Mobility is suggested

#### Scenario: Equal numbers
- **WHEN** strength is at 0 of 2 and mobility at 1 of 3, and nothing was done today
- **THEN** Strength is suggested

#### Scenario: Accept
- **WHEN** the group Strength is selected and the person accepts the suggestion Mobility
- **THEN** exactly the 7 mobility exercises are in the session and the preset Mobility is active

#### Scenario: Own changes would be lost
- **WHEN** the working session has parameters changed by hand and the person accepts the suggestion
- **THEN** the application asks before replacing it

#### Scenario: Ignore
- **WHEN** the person does not accept the suggestion and starts a session
- **THEN** the session contains the exercises that were selected before

#### Scenario: Already done today
- **WHEN** mobility is at 1 of 3 and was done today, and the other weekly goals are reached
- **THEN** no group is suggested and the page says that today's part is done

#### Scenario: All weekly goals reached
- **WHEN** all weekly goals of groups are reached
- **THEN** no group is suggested and the page says that the week is complete

#### Scenario: Only other goals
- **WHEN** the only goals are Push-ups a day and cardio a month
- **THEN** no group is suggested

#### Scenario: Switched off or empty history
- **WHEN** the goals are switched off, the history is empty or it cannot be read
- **THEN** no suggestion is shown

## REMOVED Requirements

### Requirement: Progress of the week on the start page
**Reason**: Own goals with any period replace the fixed weekly targets.
**Migration**: See training-goals, "Showing the progress".

### Requirement: Suggestion for today
**Reason**: The suggestion follows own weekly goals and counts sessions, not days.
**Migration**: Replaced by the requirement "Suggestion from own goals".

### Requirement: Progress of the week on the summary
**Reason**: The summary shows the goals that the session matched.
**Migration**: See training-goals, "Showing the progress".
