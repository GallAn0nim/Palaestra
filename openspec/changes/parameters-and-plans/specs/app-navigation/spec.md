# App navigation

## ADDED Requirements

### Requirement: Five pages in the header
The header SHALL lead to the pages Training, Plans, Exercises, Statistics and Settings and SHALL mark the current one. On a 375 px wide screen it SHALL fit without scrolling sideways, in Polish and in English. There the settings MAY be shown as an icon with an accessible name.

#### Scenario: Open the plans
- **WHEN** the person chooses Plans in the header
- **THEN** the page with the plans opens and Plans is marked as the current page

#### Scenario: Page inside a page
- **WHEN** the details or the editor of a plan are open
- **THEN** Plans is marked as the current page

#### Scenario: Narrow screen
- **WHEN** the header is shown on a 375 px wide screen in Polish or English
- **THEN** the logo and the links to all five pages are visible, each at least 44 px high, and the page does not scroll sideways

#### Scenario: Unknown address
- **WHEN** the person opens an address that does not exist in the application
- **THEN** the start page is shown

## REMOVED Requirements

### Requirement: Pages in the header
**Reason**: The header leads to five pages, and routines became plans.
**Migration**: Replaced by the requirement "Five pages in the header".
