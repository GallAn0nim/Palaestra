# Spec Delta

## MODIFIED Requirements

### Requirement: Summary
After the last stage or an early end, a summary SHALL show the session time without pauses, the number of stages done out of all, and the number skipped, and SHALL lead back to the start page. The time SHALL be written with units, in the same way as in the statistics.

#### Scenario: Full session
- **WHEN** the last stage of a session of 3 stages is done
- **THEN** the summary shows 3 of 3 stages, 0 skipped and the time including breaks

#### Scenario: Time with units
- **WHEN** a session lasted 1364 seconds without pauses
- **THEN** the summary shows 22 min 44 s
