# session-recovery Specification

## Purpose

Protects a running session from a refresh, a closed tab, a crash or an empty battery, so that finished stages are never lost.

## Requirements

### Requirement: Progress is kept during a session
While a session is active, the application SHALL keep its progress on the device after every stage, pause and recorded repetition count.

#### Scenario: Browser closed in the middle of a set
- **WHEN** the browser is closed during set 3 of Push-ups after two finished sets
- **THEN** after reopening, both finished sets and their repetitions are known

### Requirement: Choice after an interruption
When an unfinished session is found on start, the application SHALL show when it started and how much was done, and SHALL offer to resume it, to save what was done, or to discard it. Saving SHALL be offered only if at least one stage is done.

#### Scenario: Save what was done
- **WHEN** 5 of 15 stages were done and the person chooses to save
- **THEN** a partial workout is saved on the day the session started, and the offer disappears

#### Scenario: Discard
- **WHEN** the person discards the unfinished session
- **THEN** nothing is saved and the start page is shown

#### Scenario: Decide later
- **WHEN** the person closes the application without choosing
- **THEN** the same offer appears the next time

### Requirement: Resuming
A resumed session SHALL continue at the beginning of the interrupted stage, paused, with the original exercises and durations. Time that the person added to the interrupted break SHALL be kept. The time while the application was closed SHALL NOT count.

#### Scenario: Resume after an hour
- **WHEN** a session is interrupted during a rest and resumed an hour later
- **THEN** the full rest is shown, paused, and the hour is not part of the session time

#### Scenario: Settings changed in between
- **WHEN** the strength rest was changed from 90 to 60 seconds before resuming
- **THEN** the resumed session still uses 90 seconds

#### Scenario: Longer rest
- **WHEN** 30 seconds were added to a 90-second rest before the interruption
- **THEN** the resumed session shows a rest of 120 seconds, paused

### Requirement: No duplicates
One session SHALL give at most one workout, even if it is open in two tabs or the application closes while saving.

#### Scenario: Two tabs
- **WHEN** the same interrupted session is resumed and finished in two tabs
- **THEN** the history contains one workout

### Requirement: Unreadable progress
If the kept progress cannot be read, the application SHALL start normally and SHALL NOT change the saved history.

#### Scenario: Damaged data
- **WHEN** the kept progress is damaged
- **THEN** the start page opens, without an offer to resume
