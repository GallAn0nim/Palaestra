# History backup

## ADDED Requirements

### Requirement: Export of all data
The person SHALL be able to export to one file from the settings: the history, the plans, the working session, the shared parameters, the own defaults of exercises, the goals, the preferences with the language, and the state of the reminder. The file name SHALL contain the application's name and the date. On devices that can share files, the application SHALL offer sharing as well as saving.

#### Scenario: Export on a computer
- **WHEN** the person exports on 15 January 2027
- **THEN** a file named `palaestra-2027-01-15.json` with all data is saved

#### Scenario: Sharing from a phone
- **WHEN** the phone can share files and the person chooses to share the backup
- **THEN** the system's share sheet opens with the file

#### Scenario: Sharing cancelled
- **WHEN** the person closes the share sheet without sending
- **THEN** no error is shown and saving is still possible

#### Scenario: No workouts yet
- **WHEN** there are no workouts
- **THEN** export is still available, because plans and settings can be saved

#### Scenario: History cannot be read
- **WHEN** the browser refuses access to the history
- **THEN** no file is made and the application says why

### Requirement: Description inside the file
The file SHALL hold the name of the application, a format version and the time of the export. For every exercise in the history it SHALL hold the number of sessions, the number of done sets and the last day.

#### Scenario: Summary of an exercise
- **WHEN** Push-ups were done in 3 workouts with 9 done sets and 1 skipped set
- **THEN** the file says 3 sessions, 9 sets and the day of the last of these workouts

### Requirement: Preview of an import
After choosing a correct file, the application SHALL show, before changing anything, the numbers of workouts, plans, own defaults and goals in the file and on the device. It SHALL offer to add what is missing, to replace everything, and to cancel. It SHALL say that replacing deletes what is only on this device and recommend an export first. For files without settings, only adding SHALL be offered.

#### Scenario: Compare
- **WHEN** the file has 18 workouts and the device 9
- **THEN** both numbers are shown next to each other before anything changes

#### Scenario: Cancel
- **WHEN** the person cancels
- **THEN** nothing changes

#### Scenario: File from an earlier version
- **WHEN** the file was made before settings were part of it
- **THEN** it can be added, and replacing is not offered

### Requirement: Adding missing workouts and plans
Adding SHALL put the workouts and plans that are not on the device into it and SHALL leave existing ones, the settings, the language, the goals, the own defaults and the working session unchanged. An added plan whose name is taken SHALL get a number. Afterwards the application SHALL say how many workouts and plans were added and how many were already there.

#### Scenario: Two devices
- **WHEN** the computer has workouts A and B and the person adds a file with B and C
- **THEN** the computer has A, B and C, and the message says 1 added and 1 already there

#### Scenario: Same file twice
- **WHEN** the same file is added again
- **THEN** nothing changes and the message says 0 added

#### Scenario: Different settings
- **WHEN** a file from a phone set to Polish is added on a computer set to English
- **THEN** the computer stays in English with its own settings and goals

#### Scenario: Plan changed on this device
- **WHEN** the file holds an older state of a plan that is on the device
- **THEN** the plan on the device stays as it is

#### Scenario: Same name
- **WHEN** the file holds another plan with the name Monday, which is taken
- **THEN** both are in the library, the added one as Monday 2

### Requirement: Replacing everything
Replacing SHALL make all data listed for the export the same as in the file, and SHALL take effect without a manual reload. If any part cannot be stored, everything SHALL stay as it was before, and the application SHALL say so.

#### Scenario: Restore
- **WHEN** the person exports, changes a plan, the language and a goal, and then replaces everything with the file
- **THEN** the history, plans, goals, own defaults, settings, language and working session are as they were at the export

#### Scenario: New device
- **WHEN** a file is used to replace everything in an empty browser
- **THEN** both devices show the same history, totals and settings

#### Scenario: No space
- **WHEN** the browser refuses to store a part of the file
- **THEN** all former data is still there and the message says that nothing was changed

### Requirement: Damaged and foreign files are refused
A file that is not a Palaestra backup, is damaged, is larger than 20 MB, or comes from a newer version SHALL be refused as a whole, with a reason and what to do. Damaged means: a wrong structure, a value outside its limits, a repeated id or plan name, a working session of a plan that is not in the file, or numbers of an exercise that do not match the history in the file. All data SHALL stay unchanged.

#### Scenario: Another file
- **WHEN** the person chooses a file that is not a Palaestra backup
- **THEN** the application says so and nothing is imported

#### Scenario: One damaged workout
- **WHEN** one of 50 workouts in the file has an impossible date
- **THEN** nothing is imported and the message says that the file is damaged

#### Scenario: Wrong sum of sets
- **WHEN** the file says that Push-ups had 12 sets and its history has 9
- **THEN** nothing is imported and the message says that the file is damaged

#### Scenario: Newer version
- **WHEN** the file was made by a newer version of the application
- **THEN** the message asks the person to update the application on this device

### Requirement: Backups of earlier versions
The application SHALL accept backups made by every earlier released version. Routines in them SHALL be added as plans.

#### Scenario: Old backup with routines
- **WHEN** the person adds a backup made before plans existed
- **THEN** its workouts are added and its routines are in the library as plans

#### Scenario: Backup without routines
- **WHEN** the person adds a backup made before routines existed
- **THEN** its workouts are added and the plans on the device stay unchanged

## REMOVED Requirements

### Requirement: Export
**Reason**: The file holds all data, and an import adds or replaces.
**Migration**: Replaced by the requirement "Export of all data".

### Requirement: Import adds missing workouts
**Reason**: The file holds all data, and an import adds or replaces.
**Migration**: Replaced by the requirement "Adding missing workouts and plans".

### Requirement: Import does not touch settings
**Reason**: The file holds all data, and an import adds or replaces.
**Migration**: Replaced by the requirement "Adding missing workouts and plans".

### Requirement: Wrong files are refused
**Reason**: The file holds all data, and an import adds or replaces.
**Migration**: Replaced by the requirement "Damaged and foreign files are refused".

### Requirement: Older backups stay usable
**Reason**: The file holds all data, and an import adds or replaces.
**Migration**: Replaced by the requirement "Backups of earlier versions".

### Requirement: Import adds missing routines
**Reason**: The file holds all data, and an import adds or replaces.
**Migration**: Replaced by the requirement "Adding missing workouts and plans".
