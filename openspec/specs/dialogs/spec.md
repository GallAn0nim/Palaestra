# dialogs Specification

## Purpose

Keeps every dialog easy to read, finish and close on any screen, without searching for its buttons.

## Requirements

### Requirement: Actions stay in view
While a dialog is open, its title, its close button and its action buttons SHALL be visible without scrolling, however long the content is. Only the content between them SHALL scroll.

#### Scenario: Settings on a phone
- **WHEN** the person opens the settings on a 375 × 812 screen
- **THEN** the title, the close button and "Done" are visible at once, and the settings scroll between them

#### Scenario: Long form on a computer
- **WHEN** the person opens the form for adding a workout on a 1440 × 900 screen and scrolls to its last exercise
- **THEN** the title and the button that saves the workout are still visible

#### Scenario: Short dialog
- **WHEN** the content fits the screen
- **THEN** the dialog is only as high as it needs to be and nothing scrolls

#### Scenario: Keyboard
- **WHEN** the person moves with Tab through a dialog with content longer than the screen
- **THEN** the focused control is scrolled into view and is not covered by the title or the action buttons

### Requirement: Very low screens
When the screen is less than 400 px high, the whole dialog SHALL scroll instead, so that its content stays readable and every control can be reached.

#### Scenario: Phone turned sideways
- **WHEN** the settings are open on an 812 × 375 screen
- **THEN** every setting, the close button and "Done" can be reached by scrolling
