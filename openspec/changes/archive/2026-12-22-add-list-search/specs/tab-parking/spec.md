## ADDED Requirements

### Requirement: Filter the list
The list page SHALL offer a search field that shows only the tabs whose title or URL contains its text, ignoring case, and every tab of a group whose name contains it. Groups with nothing shown SHALL be hidden. Group actions SHALL still act on the whole group. The filter SHALL NOT be stored.

#### Scenario: Match by title
- **GIVEN** a group holding tabs titled "Docs" and "Mail"
- **WHEN** the user types "doc"
- **THEN** only the "Docs" tab shows
- **AND** the group's count reads "1 of 2 tabs"

#### Scenario: Match by URL
- **GIVEN** a tab titled "Home" at `https://example.com/`
- **WHEN** the user types "EXAMPLE"
- **THEN** the "Home" tab shows

#### Scenario: Group name matches
- **GIVEN** a group named "Trip" holding A and B, whose titles and URLs do not contain "trip"
- **WHEN** the user types "trip"
- **THEN** the group shows with A and B

#### Scenario: Hide groups without a match
- **GIVEN** two groups, only one holding a tab that matches
- **WHEN** the user types the text
- **THEN** only that group shows
- **AND** the summary reads how many tabs match out of all parked tabs

#### Scenario: Nothing matches
- **GIVEN** parked tabs, none matching "zzz"
- **WHEN** the user types "zzz"
- **THEN** no group shows
- **AND** the page says no tabs match

#### Scenario: Group actions while filtered
- **GIVEN** a group holding A, B and C, filtered to show A
- **WHEN** the user restores the group
- **THEN** A, B and C open

#### Scenario: Restore all while filtered
- **WHEN** the search field holds text
- **THEN** Restore all is hidden

#### Scenario: Moves while filtered
- **GIVEN** the search field holds text
- **WHEN** the user drags a tab or presses Alt+Up or Alt+Down on it
- **THEN** the tab does not move

#### Scenario: Focus with slash
- **WHEN** the user presses `/` outside a text field
- **THEN** the search field takes focus

#### Scenario: Clear with Escape
- **GIVEN** the search field holds text and has focus
- **WHEN** the user presses Escape
- **THEN** the field is empty and every group shows

#### Scenario: Filter stays when the list changes
- **GIVEN** the search field holds text
- **WHEN** another window parks tabs
- **THEN** the list redraws with the same filter applied

#### Scenario: Filter resets on reload
- **GIVEN** the search field holds text
- **WHEN** the list page reloads
- **THEN** the field is empty and every group shows
