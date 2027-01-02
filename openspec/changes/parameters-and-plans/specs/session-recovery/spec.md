# Session recovery

## MODIFIED Requirements

### Requirement: Choice after an interruption
When an unfinished session is found on start, the application SHALL show when it started and how much was done, and SHALL offer to resume it, to save what was done, or to discard it. Saving SHALL be offered only if at least one stage is done. Discarding SHALL ask for confirmation.

#### Scenario: Save what was done
- **WHEN** 5 of 15 stages were done and the person chooses to save
- **THEN** a partial workout is saved on the day the session started, and the offer disappears

#### Scenario: Discard
- **WHEN** the person discards the unfinished session and confirms
- **THEN** nothing is saved and the start page is shown

#### Scenario: Decide later
- **WHEN** the person closes the application without choosing
- **THEN** the same offer appears the next time

#### Scenario: Discard by mistake
- **WHEN** the person chooses to discard and then does not confirm
- **THEN** the offer with the unfinished session is shown again

### Requirement: Resuming
A resumed session SHALL continue at the beginning of the interrupted stage, paused, with the original exercises, parameters and rests. Time that the person added to the interrupted break SHALL be kept. The time while the application was closed SHALL NOT count.

#### Scenario: Resume after an hour
- **WHEN** a session is interrupted during a rest and resumed an hour later
- **THEN** the full rest is shown, paused, and the hour is not part of the session time

#### Scenario: Settings changed in between
- **WHEN** the strength rest was changed from 90 to 60 seconds before resuming
- **THEN** the resumed session still uses 90 seconds

#### Scenario: Longer rest
- **WHEN** 30 seconds were added to a 90-second rest before the interruption
- **THEN** the resumed session shows a rest of 120 seconds, paused

#### Scenario: Interrupted before the update
- **WHEN** a session was interrupted in an earlier version and the application is updated
- **THEN** it can be resumed and saved
