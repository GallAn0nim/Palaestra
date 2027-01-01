# Spec Delta

## MODIFIED Requirements

### Requirement: Adjustable durations
The person SHALL be able to set, in whole numbers: strength rest 10–300 s (default 90), transition 0–60 s (default 8), preparation 0–30 s (default 10), run 1–180 min (default 25) and walk 1–180 min (default 5).

#### Scenario: Changed rest is used
- **WHEN** the person sets the strength rest to 60 seconds and starts a strength session
- **THEN** rests last 60 seconds and the estimate on the start page matches

#### Scenario: Value outside the limits
- **WHEN** the person enters 5 as the strength rest and leaves the field
- **THEN** the field explains the allowed range and the last correct value stays in use

#### Scenario: Preparation never changed
- **WHEN** the person never changed the preparation time and starts a session
- **THEN** the preparation lasts 10 seconds

#### Scenario: Own preparation time
- **WHEN** the person had set the preparation time to 5 seconds before the default changed
- **THEN** the preparation still lasts 5 seconds
