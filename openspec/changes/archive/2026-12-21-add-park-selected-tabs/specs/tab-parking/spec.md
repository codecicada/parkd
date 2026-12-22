# Spec Delta

## MODIFIED Requirements

### Requirement: Park a window from the toolbar
Clicking the toolbar icon SHALL save the window's parkable tabs as one new group, close those tabs, and show the list page in that window. When two or more tabs of the window are selected, only the parkable tabs among the selected ones SHALL be saved and closed, and every other tab SHALL stay open.

#### Scenario: Window with parkable tabs
- **GIVEN** a window with three parkable tabs
- **WHEN** the user clicks the toolbar icon
- **THEN** a new group holding those three tabs, in window order, is stored
- **AND** the three tabs are closed
- **AND** the window stays open, showing the list page

#### Scenario: Group records when it was saved
- **WHEN** a group is saved
- **THEN** it records the date and time of the save, and each tab's URL and title

#### Scenario: Selected tabs
- **GIVEN** a window with four parkable tabs A, B, C and D
- **AND** the user has selected B and D
- **WHEN** the user clicks the toolbar icon
- **THEN** a new group holding B and D, in window order, is stored
- **AND** B and D are closed
- **AND** A and C stay open, and the list page is shown in that window

#### Scenario: One selected tab
- **GIVEN** a window with three parkable tabs, and only the current tab selected
- **WHEN** the user clicks the toolbar icon
- **THEN** a new group holding all three tabs is stored

#### Scenario: Selection with nothing parkable
- **GIVEN** a window with two pinned tabs and one other parkable tab
- **AND** the user has selected the two pinned tabs
- **WHEN** the user clicks the toolbar icon
- **THEN** no group is stored, no tab is closed, and the list page is shown
