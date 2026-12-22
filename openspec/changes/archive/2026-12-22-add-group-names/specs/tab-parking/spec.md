## ADDED Requirements

### Requirement: Rename a group
The list page SHALL offer Rename on each group. Rename SHALL edit the name in place; Enter SHALL save it and Escape SHALL cancel. A saved name SHALL be trimmed, each run of whitespace SHALL become one space, and it SHALL be cut to 100 characters. An empty name SHALL clear it.

#### Scenario: Name a group
- **GIVEN** a group with no name
- **WHEN** the user clicks Rename, types `Trip` and presses Enter
- **THEN** the group is named `Trip`

#### Scenario: Cancel a rename
- **GIVEN** a group named `Trip`
- **WHEN** the user clicks Rename, types `Work` and presses Escape
- **THEN** the group is still named `Trip`

#### Scenario: Clear a name
- **GIVEN** a group named `Trip`
- **WHEN** the user clicks Rename, empties the box and presses Enter
- **THEN** the group has no name and its header shows its save date

#### Scenario: Whitespace in a name
- **WHEN** the name `  Trip   plans  ` is saved
- **THEN** the group is named `Trip plans`

#### Scenario: Long name
- **WHEN** a name of 150 characters is saved
- **THEN** the group's name is its first 100 characters

#### Scenario: Undo keeps the name
- **GIVEN** a group named `Trip` with one tab
- **WHEN** the user deletes that tab and clicks Undo
- **THEN** the group is back with its tab and named `Trip`

## MODIFIED Requirements

### Requirement: Show parked groups
The list page SHALL show every group, newest first, each with its name when it has one, its save date and time, its tab count, and each tab's title linked to its URL.

#### Scenario: Two groups
- **GIVEN** a group saved yesterday and a group saved today
- **WHEN** the list page is shown
- **THEN** today's group is listed above yesterday's

#### Scenario: Named group
- **GIVEN** a group named `Trip`
- **WHEN** the list page is shown
- **THEN** its header shows `Trip` first, then its save date and its tab count

#### Scenario: Empty list
- **GIVEN** no parked tabs
- **WHEN** the list page is shown
- **THEN** it states that nothing is parked

#### Scenario: List stays current
- **GIVEN** the list page is open
- **WHEN** the user parks another window
- **THEN** the new group appears without reloading the page
