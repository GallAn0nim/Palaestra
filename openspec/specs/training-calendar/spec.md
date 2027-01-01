# training-calendar Specification

## Purpose

Shows at a glance on which days the person trained and what kind of training it was, and lets them look into any single day.

## Requirements

### Requirement: Statistics page
The main navigation SHALL lead to a Statistics page and back to training. While a session is active, the session SHALL stay on the screen.

#### Scenario: Open statistics
- **WHEN** the person chooses Statistics in the navigation
- **THEN** the calendar of the current month and the statistics are shown

#### Scenario: Empty history
- **WHEN** there are no workouts yet
- **THEN** the page explains that finished workouts will appear here and offers to start training, to add a workout by hand and to import a backup

#### Scenario: History cannot be read
- **WHEN** the browser refuses access to the history
- **THEN** the page says so and offers to try again, and does not look like an empty history

### Requirement: Month calendar
The calendar SHALL show one month with weeks starting on Monday, and SHALL mark each day with the groups trained on it: strength, mobility, cardio. A group SHALL be marked when at least one of its stages was done. Today SHALL be marked.

#### Scenario: Two kinds of training on one day
- **WHEN** the person did strength in the morning and mobility in the evening of 12 January
- **THEN** 12 January shows the marks of strength and mobility

#### Scenario: Skipped group
- **WHEN** a workout had strength and mobility stages, and all mobility stages were skipped
- **THEN** the day shows only the mark of strength

### Requirement: Marks without colour alone
Marks of the groups SHALL differ in shape as well as colour, SHALL be explained in a legend, and each day SHALL have a text description for screen readers.

#### Scenario: Screen reader
- **WHEN** a screen reader reaches 12 January with strength and mobility
- **THEN** it reads the date, both groups and the number of workouts

### Requirement: Moving between months
The person SHALL be able to go to the previous and next month and back to the current one. Months after the current one SHALL NOT be available. The way back to the current month SHALL be shown only while another month is shown.

#### Scenario: Current month
- **WHEN** the current month is shown
- **THEN** going to the next month is unavailable and no button for returning to the current month is shown

#### Scenario: Back to the current month
- **WHEN** an earlier month is shown and the person chooses to return to the current month with the keyboard
- **THEN** the current month is shown, the button disappears and the focus is on today in the calendar

### Requirement: Details of a day
Choosing a day SHALL show its workouts with start time, duration, complete or partial, and for each exercise the sets or sides done, repetitions, hold times and what was skipped.

#### Scenario: Strength day
- **WHEN** the person chooses a day with Push-ups of 14, 11 and 8 repetitions
- **THEN** the details show Push-ups, 3 sets, 14 / 11 / 8

#### Scenario: Set without a count
- **WHEN** repetitions were not recorded for one of three sets
- **THEN** that set is shown as done without a number, not as 0

#### Scenario: Day without training
- **WHEN** the person chooses a past day without workouts
- **THEN** the details say so and offer to add a workout on that day

### Requirement: Address of the view
The shown month and day SHALL be part of the address, so that refreshing and going back work. An impossible or future month or day in the address SHALL lead to the current month.

#### Scenario: Refresh
- **WHEN** the person looks at a day in December 2026 and refreshes the page
- **THEN** the same month and day are shown

#### Scenario: Wrong address
- **WHEN** the address names month 2027-13
- **THEN** the current month is shown

### Requirement: Usable calendar on a phone
The calendar SHALL fit a 375 px wide screen without scrolling sideways, with days at least 44 px high, and SHALL work with the keyboard.

#### Scenario: Keyboard
- **WHEN** the focus is on a day and the person presses the right arrow key and Enter
- **THEN** the details of the next day are shown
