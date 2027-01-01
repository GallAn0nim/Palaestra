# Spec Delta

## MODIFIED Requirements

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
