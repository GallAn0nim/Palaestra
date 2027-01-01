# history-backup Specification Delta

## MODIFIED Requirements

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
