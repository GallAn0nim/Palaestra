# Plan covers

## Purpose

Makes plans easy to tell apart at a glance and gives the main pages their character.

## ADDED Requirements

### Requirement: Cover of a plan
Every plan SHALL have one of three covers: mountains, dawn or a discus thrower, each in a version for both themes. The cover SHALL be shown in the library and in the details of the plan. A plan whose cover was never chosen SHALL have one that follows from its exercises.

#### Scenario: Converted routine
- **WHEN** a plan was made from a routine with mostly mobility exercises
- **THEN** it shows the dawn

#### Scenario: Backup
- **WHEN** the person chooses the mountains, exports and replaces everything with the file on another device
- **THEN** the plan has the mountains there

#### Scenario: Older backup
- **WHEN** a plan comes from a file without covers
- **THEN** it is added and shows a cover that follows from its exercises

### Requirement: Choosing a cover
The editor of a plan SHALL offer the three covers with names for screen readers and SHALL mark the chosen one not only with colour. The choice SHALL be saved together with the plan and SHALL be possible with the keyboard. A duplicated plan SHALL keep the cover.

#### Scenario: Choose
- **WHEN** the person chooses the discus thrower and saves the plan
- **THEN** the library and the details show the discus thrower

#### Scenario: Not saved
- **WHEN** the person chooses another cover and leaves the editor
- **THEN** the application asks about unsaved changes, and dropping them keeps the former cover

### Requirement: Head of the main pages
The heads of the start page, the exercises and the settings SHALL show the bust in the version of the theme. It SHALL NOT cover any text and SHALL be hidden from screen readers.

#### Scenario: Phone
- **WHEN** the start page with three goals is opened on a 375 px wide screen
- **THEN** the title and the goals are readable and do not overlap the bust
