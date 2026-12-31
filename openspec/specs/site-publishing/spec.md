# site-publishing Specification

## Purpose

Defines how a released version of the application reaches its public address on GitHub Pages and what must be true before it does.

## Requirements

### Requirement: Public address
The released application SHALL be available over HTTPS under the repository's GitHub Pages address and SHALL work under that sub-path, including a refresh on any of its views.

#### Scenario: Open and refresh
- **WHEN** the person opens the public address, moves to another view and refreshes
- **THEN** the same view is shown with all styles and images

### Requirement: Publishing from the release branch
Every change of `master` SHALL be published automatically. Other branches SHALL NOT be published.

#### Scenario: Release
- **WHEN** `develop` is merged into `master` and all checks pass
- **THEN** the new version is available at the public address without a manual step

### Requirement: Failed checks block publishing
Formatting, lint, types, build, unit tests and end-to-end tests SHALL be checked for every pull request and before publishing. A failed check SHALL stop publishing.

#### Scenario: Broken test
- **WHEN** a test fails on `master`
- **THEN** nothing is published and the previous version stays available

### Requirement: No external requests
The published application SHALL load everything from its own address and SHALL NOT send data anywhere.

#### Scenario: Watching the network
- **WHEN** the person opens the application and completes a session
- **THEN** no request goes to any other address
