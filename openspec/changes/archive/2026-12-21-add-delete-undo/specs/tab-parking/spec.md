# Spec Delta

## ADDED Requirements

### Requirement: Offer undo after a delete
After the user deletes a tab or a group, the list page SHALL show how many tabs were deleted and an Undo control for 5 seconds. Keyboard focus SHALL move to the Undo control. The message SHALL be announced to screen readers.

#### Scenario: Delete a tab
- **WHEN** the user deletes one parked tab
- **THEN** the list page shows "Deleted 1 tab" with an Undo control
- **AND** keyboard focus is on the Undo control

#### Scenario: Delete a group
- **GIVEN** a group with three tabs
- **WHEN** the user deletes the group
- **THEN** the list page shows "Deleted 3 tabs" with an Undo control

#### Scenario: Bar goes away
- **GIVEN** the Undo control is shown
- **WHEN** 5 seconds pass without the user pressing it
- **THEN** the message and the Undo control are no longer shown

### Requirement: Undo puts back what was deleted
Undo SHALL return the deleted tab or group to the list where it was: the same group, the same position in that group, and the same save date. A group removed with its last tab SHALL come back with that tab. Changes made to the list since the delete SHALL be kept.

#### Scenario: Undo a tab
- **GIVEN** a group holding A, B and C
- **WHEN** the user deletes B and then presses Undo
- **THEN** the group holds A, B and C

#### Scenario: Undo a group
- **GIVEN** three groups, and the user deletes the middle one
- **WHEN** the user presses Undo
- **THEN** the group is listed again between the other two, with its tabs and save date

#### Scenario: Undo a group's last tab
- **GIVEN** a group with one tab
- **WHEN** the user deletes that tab and then presses Undo
- **THEN** the group is listed again with its save date and that tab

#### Scenario: Other changes are kept
- **GIVEN** the user has deleted a tab
- **WHEN** the user parks another window and then presses Undo
- **THEN** the list holds both the new group and the deleted tab

#### Scenario: Position no longer exists
- **GIVEN** a group holding A, B and C
- **WHEN** the user deletes C, moves B to another group, and then presses Undo
- **THEN** the group holds A and C, in that order

### Requirement: Only the latest delete can be undone
Undo SHALL apply only to the most recent delete, and only within its 5 seconds. A newer delete SHALL replace the one before it. An undo that no longer applies SHALL change nothing. The undo SHALL NOT survive a browser restart.

#### Scenario: Newer delete replaces the older
- **GIVEN** the user has deleted tab A
- **WHEN** the user deletes tab B and then presses Undo
- **THEN** B is back in the list
- **AND** A is not

#### Scenario: Undo from an older list page
- **GIVEN** two windows show the list page
- **AND** the user deletes tab A in the first and then tab B in the second
- **WHEN** the user presses Undo in the first window
- **THEN** the list does not change

#### Scenario: Undo pressed twice
- **GIVEN** the user has deleted a tab and pressed Undo
- **WHEN** an Undo for the same delete arrives again
- **THEN** the tab is listed once

#### Scenario: Undo too late
- **GIVEN** the user deleted a tab more than 5 seconds ago
- **WHEN** an Undo for that delete arrives
- **THEN** the list does not change

#### Scenario: Browser restart
- **GIVEN** the user has deleted a tab
- **WHEN** the browser is restarted
- **THEN** that delete can no longer be undone
