# Spec Delta

## MODIFIED Requirements

### Requirement: Moving between months
The person SHALL be able to go to the previous and next month and back to the current one. Months after the current one SHALL NOT be available. The way back to the current month SHALL be shown only while another month is shown.

#### Scenario: Current month
- **WHEN** the current month is shown
- **THEN** going to the next month is unavailable and no button for returning to the current month is shown

#### Scenario: Back to the current month
- **WHEN** an earlier month is shown and the person chooses to return to the current month with the keyboard
- **THEN** the current month is shown, the button disappears and the focus is on today in the calendar
