# app-language Specification

## Purpose

Makes the whole application available in Polish and English, so the person can use it in the language they prefer.

## Requirements

### Requirement: Two complete languages
Every text of the interface, including exercise doses, cues, messages and labels for screen readers, SHALL exist in Polish and in English.

#### Scenario: English interface
- **WHEN** the language is English and the person goes through selection, session and summary
- **THEN** no Polish text appears

### Requirement: First language
On the first visit the application SHALL use Polish when the browser prefers Polish over English, and English in every other case.

#### Scenario: Polish browser
- **WHEN** a browser set to Polish opens the application for the first time
- **THEN** the interface is in Polish

#### Scenario: Unsupported language
- **WHEN** a browser set only to German opens the application for the first time
- **THEN** the interface is in English

### Requirement: Switching the language
The person SHALL be able to switch the language in the settings. The change SHALL apply at once, without reloading, and SHALL be remembered on the device.

#### Scenario: Switch and return
- **WHEN** the person switches from Polish to English and reopens the page
- **THEN** the interface is in English and the selection is unchanged

### Requirement: Correct forms for the language
Numbers of things, dates and times SHALL follow the rules of the chosen language, and the page SHALL declare its language to assistive technology.

#### Scenario: Polish plurals
- **WHEN** the interface is in Polish and 1, 3 and 5 exercises are selected in turn
- **THEN** the plan shows "1 ćwiczenie", "3 ćwiczenia" and "5 ćwiczeń"
