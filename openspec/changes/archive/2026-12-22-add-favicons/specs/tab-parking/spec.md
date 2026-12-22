## MODIFIED Requirements

### Requirement: Show parked groups
The list page SHALL show every group, newest first, each with its name when it has one, its save date and time, its tab count, and each tab's title linked to its URL. Each tab SHALL show its site's icon before its title, read from Chrome's local icon cache, without parkd storing the icon or making a network request.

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

#### Scenario: Site icon
- **GIVEN** a parked tab whose site Chrome has an icon for
- **WHEN** the list page is shown
- **THEN** the tab's row shows that icon before its title

#### Scenario: No cached icon
- **GIVEN** an imported tab whose site Chrome has never shown
- **WHEN** the list page is shown
- **THEN** the tab's row shows Chrome's fallback icon before its title

#### Scenario: No network request
- **WHEN** the list page shows its icons
- **THEN** it requests nothing outside parkd's own origin
