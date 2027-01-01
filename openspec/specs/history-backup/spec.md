# history-backup Specification

## Purpose

Lets the person carry the whole history between phones and computers in one file, and protects it against losing a device or browser data.

## Requirements

### Requirement: Export
The person SHALL be able to export the whole history and all routines to one file from the settings. The file name SHALL contain the application's name and the date. On devices that can share files, the application SHALL offer sharing as well as saving.

#### Scenario: Export on a computer
- **WHEN** the person exports the history on 15 January 2027
- **THEN** a file named `palaestra-2027-01-15.json` with all workouts and routines is saved

#### Scenario: Sharing from a phone
- **WHEN** the phone can share files and the person chooses to share the backup
- **THEN** the system's share sheet opens with the file

#### Scenario: Sharing cancelled
- **WHEN** the person closes the share sheet without sending
- **THEN** no error is shown and saving is still possible

#### Scenario: Empty history
- **WHEN** there are no workouts and no routines
- **THEN** export is unavailable and the reason is shown

#### Scenario: Only routines
- **WHEN** there are routines but no workouts
- **THEN** export is available

### Requirement: Import adds missing workouts
Importing a file SHALL add the workouts that are not on the device and SHALL leave existing ones unchanged. Afterwards the application SHALL say how many were added and how many were already there.

#### Scenario: Two devices
- **WHEN** the computer has workouts A and B and the person imports a file with B and C
- **THEN** the computer has A, B and C, and the message says 1 added and 1 already there

#### Scenario: Same file twice
- **WHEN** the same file is imported again
- **THEN** nothing changes and the message says 0 added

#### Scenario: Complete transfer
- **WHEN** a history is exported and imported into an empty browser
- **THEN** both histories are the same, including days, times and repetitions

### Requirement: Import does not touch settings
Importing SHALL NOT change the settings, the language, the selection, the chosen routine or an unfinished session on the device.

#### Scenario: Different settings
- **WHEN** a file from a phone set to Polish is imported on a computer set to English
- **THEN** the computer stays in English with its own settings

### Requirement: Wrong files are refused
A file that is not a Palaestra backup, is damaged, is larger than 20 MB, or comes from a newer version SHALL be refused as a whole, with a reason and what to do. The history and the routines SHALL stay unchanged.

#### Scenario: Another file
- **WHEN** the person chooses a file that is not a Palaestra backup
- **THEN** the application says so and nothing is imported

#### Scenario: One damaged workout
- **WHEN** one of 50 workouts in the file has an impossible date
- **THEN** none of the 50 is imported and the message says that the file is damaged

#### Scenario: Newer version
- **WHEN** the file was made by a newer version of the application
- **THEN** the message asks the person to update the application on this device

#### Scenario: Storage fails during import
- **WHEN** the device runs out of space during the import
- **THEN** no workout and no routine from the file is kept and the message says so

#### Scenario: Damaged routine
- **WHEN** one routine in the file has no name
- **THEN** nothing from the file is imported and the message says that the file is damaged

### Requirement: Older backups stay usable
The application SHALL accept backups made by every earlier released version.

#### Scenario: Old backup
- **WHEN** the person imports a backup made by an earlier version
- **THEN** its workouts are added

#### Scenario: Backup without routines
- **WHEN** the person imports a backup made before routines existed
- **THEN** its workouts are added and the routines on the device stay unchanged

### Requirement: Import adds missing routines
Importing a file SHALL add the routines that are not on the device, with their own durations and the order of their exercises, and SHALL leave existing ones unchanged. Afterwards the application SHALL say how many routines were added and how many were already there.

#### Scenario: Another device
- **WHEN** the phone has the routine Monday with Squats before Push-ups and its backup is imported on a computer without routines
- **THEN** the computer has Monday with the same exercises in the same order and with the same durations

#### Scenario: Routine changed on this device
- **WHEN** the file holds an older state of a routine that is on the device
- **THEN** the routine on the device stays as it is

#### Scenario: Deleted routine
- **WHEN** the person deletes a routine and imports a file that holds it
- **THEN** the routine is added again

#### Scenario: Same name
- **WHEN** the file holds another routine with the name of an existing one
- **THEN** both routines are in the list
