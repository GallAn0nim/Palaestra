# app-navigation Specification

## Purpose

Lets the person move between the pages of the app and get back to the start page from anywhere.

## Requirements

### Requirement: Pages in the header
The header SHALL lead to the pages Training, Routines and Statistics and SHALL mark the current one. On a 375 px wide screen it SHALL fit without scrolling sideways, in Polish and in English.

#### Scenario: Open the routines
- **WHEN** the person chooses Routines in the header
- **THEN** the page with the routines opens and Routines is marked as the current page

#### Scenario: Narrow screen
- **WHEN** the header is shown on a 375 px wide screen in Polish or English
- **THEN** the logo, the three links and the settings button are visible and the page does not scroll sideways

#### Scenario: Unknown address
- **WHEN** the person opens an address that does not exist in the application
- **THEN** the start page is shown

### Requirement: Logo leads to the start page
The logo in the header SHALL lead to the start page, also with the keyboard and for screen readers. While an unfinished workout waits for a decision, the logo SHALL NOT lead anywhere.

#### Scenario: From the statistics
- **WHEN** the person is on the statistics page and selects the logo
- **THEN** the start page is shown with the selection unchanged

#### Scenario: Unfinished workout
- **WHEN** the application offers to resume an unfinished workout
- **THEN** the logo is not a link and the offer stays
