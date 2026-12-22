## ADDED Requirements

### Requirement: Keep Chrome tab groups
An option, off by default, SHALL park each Chrome tab group as its own parkd group named after the tab group's title and storing its colour, and SHALL restore such a group as a Chrome tab group with that title and colour. Turning the option on SHALL ask for the optional `tabGroups` permission. Without the option or the permission, park and restore SHALL work as they do without it.

#### Scenario: Off by default
- **GIVEN** the user never changed the option
- **AND** a window holding a Chrome tab group "Work" with A and B, and a loose tab C
- **WHEN** the user parks the window
- **THEN** one group is saved holding A, B and C

#### Scenario: Turn the option on
- **WHEN** the user ticks "Keep Chrome tab groups when parking" in the options page
- **AND** accepts Chrome's permission prompt
- **THEN** the option is on

#### Scenario: Refuse the permission
- **WHEN** the user ticks the option
- **AND** declines Chrome's permission prompt
- **THEN** the box is unticked again and the option stays off

#### Scenario: Park tab groups
- **GIVEN** the option is on
- **AND** a window holding a blue tab group "Work" with A and B, an unnamed red tab group with C, and a loose tab D
- **WHEN** the user parks the window
- **THEN** a group named "Work", coloured blue, holds A and B
- **AND** an unnamed group coloured red holds C
- **AND** a group with no colour holds D

#### Scenario: Restore a tab group
- **GIVEN** the option is on and a parked group "Work", coloured blue, holding A and B
- **WHEN** the user restores the group
- **THEN** A and B open in one expanded Chrome tab group titled "Work", coloured blue

#### Scenario: Restore one tab of a tab group
- **GIVEN** a parked group "Work", coloured blue, holding A and B
- **WHEN** the user restores A
- **THEN** A opens outside any tab group

#### Scenario: Permission removed
- **GIVEN** a parked group "Work", coloured blue, holding A and B
- **AND** the `tabGroups` permission is no longer granted
- **WHEN** the user restores the group
- **THEN** A and B open outside any tab group
- **AND** the group leaves the list as any restored group does

#### Scenario: Undo keeps the colour
- **GIVEN** a parked group coloured blue holding only A
- **WHEN** the user deletes A and then chooses Undo
- **THEN** the group comes back holding A, coloured blue
