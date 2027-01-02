# App appearance

## Purpose

Gives the whole application one recognisable look in a dark and a light version, readable in both.

## ADDED Requirements

### Requirement: Two themes
The application SHALL have the themes Obsidian & Bronze, dark, and Marble & Terracotta, light. Every screen, dialog, message and illustration SHALL follow the chosen theme. The order and the meaning of controls SHALL be the same in both. The dark theme SHALL be used until the person chooses.

#### Scenario: First visit
- **WHEN** the person opens the application and never chose a theme, also after an update
- **THEN** it is shown in Obsidian & Bronze

#### Scenario: Whole flow in the light theme
- **WHEN** the person chooses Marble & Terracotta and goes through all pages, a session and the summary
- **THEN** no screen and no dialog keeps the colours of the dark theme

### Requirement: Switching the theme
The person SHALL be able to switch the theme in the settings, and on screens wider than 760 px also in the header. The change SHALL apply at once and SHALL be remembered on the device. Opening the application SHALL NOT show the other theme first.

#### Scenario: Return the next day
- **WHEN** the person chooses the light theme, closes the application and opens it the next day
- **THEN** it opens in the light theme without a dark flash

#### Scenario: Phone
- **WHEN** the application is open on a 375 px wide screen
- **THEN** the theme can be switched in the settings, and the header fits without scrolling sideways

#### Scenario: Unknown value
- **WHEN** the stored theme cannot be read
- **THEN** the dark theme is used

#### Scenario: Restored from a backup
- **WHEN** the person replaces everything with a file made in the light theme
- **THEN** the light theme is used

### Requirement: Readable in both themes
In both themes, text SHALL have a contrast of at least 4.5:1, large text and the borders of controls at least 3:1, and the keyboard focus SHALL be clearly visible. Selected, active and reached states SHALL be recognisable without colour.

#### Scenario: Text on a selected card
- **WHEN** an exercise is selected in either theme
- **THEN** its name and its muted parameters have a contrast of at least 4.5:1, and a check mark shows the selection

#### Scenario: Keyboard
- **WHEN** the person moves through a page with Tab in either theme
- **THEN** the focused control always has a visible outline

### Requirement: Own fonts
The application SHALL bring its fonts with it, and they SHALL work offline and with Polish letters. Before or without them, all texts SHALL be readable in a system font.

#### Scenario: Offline
- **WHEN** the person opens the installed application without a connection
- **THEN** the same fonts are used as online

#### Scenario: Polish letters
- **WHEN** a plan is called "Żółta łąka"
- **THEN** all its letters are in the same font

### Requirement: Same information on every screen size
On wide screens the catalogue and the session SHALL stand next to each other. Up to 760 px cards SHALL be in one column and the main action SHALL stay at the lower edge. The name, picture, parameters and modifiers of an exercise SHALL have the same order in the catalogue, the session and a plan.

#### Scenario: Phone
- **WHEN** the start page, a plan, its editor, the exercises and the settings are opened on a 375 px wide screen in Polish and English
- **THEN** nothing scrolls sideways and every control is at least 44 px high

#### Scenario: Computer
- **WHEN** the start page is opened on a 1440 px wide screen
- **THEN** the session with its start button is visible next to the catalogue, also after scrolling
