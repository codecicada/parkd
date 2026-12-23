## ADDED Requirements

### Requirement: Park one tab from the icon menu
The parkd icon's right-click menu SHALL offer "Park this tab", which parks the tab it was opened from as a new group of one and closes that tab, leaving the window's other tabs open. It SHALL follow the same rules as parking a window for which tabs can be parked and for Chrome tab groups. When the tab is the last one in its window, the list page SHALL open first so the window stays open.

#### Scenario: Park the current tab
- **GIVEN** a window with tabs A, B and C, B being the current tab
- **WHEN** the user chooses "Park this tab" in the parkd icon's menu
- **THEN** a new group holding only B is saved
- **AND** B is closed while A and C stay open
- **AND** no list page is opened

#### Scenario: Last tab of the window
- **GIVEN** a window whose only tab is A
- **WHEN** the user chooses "Park this tab"
- **THEN** a new group holding A is saved
- **AND** the list page opens in that window, which stays open

#### Scenario: Tab that cannot be parked
- **GIVEN** the current tab is pinned, or is a browser page such as `chrome://settings/`
- **WHEN** the user chooses "Park this tab"
- **THEN** nothing is saved and no tab is closed

#### Scenario: Tab in a Chrome tab group
- **GIVEN** "Keep Chrome tab groups when parking" is on and granted
- **AND** the current tab sits in a blue tab group "Work"
- **WHEN** the user chooses "Park this tab"
- **THEN** the new group is named "Work" and coloured blue

#### Scenario: Item always present
- **WHEN** parkd has been installed or updated, or Chrome has restarted
- **THEN** the parkd icon's menu shows "Park this tab" once
