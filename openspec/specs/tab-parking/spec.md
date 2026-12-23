# tab-parking Specification

## Purpose
Lets a user park the open tabs of a window in a local list, closing them, and later restore or discard them from one list page.

## Requirements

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

### Requirement: Skip tabs that are not parkable
Pinned tabs and browser-internal pages SHALL NOT be parked; they stay open.

#### Scenario: Pinned tab
- **GIVEN** a window with one pinned tab and two other parkable tabs
- **WHEN** the user parks the window
- **THEN** the group holds the two other tabs
- **AND** the pinned tab stays open

#### Scenario: Internal pages
- **GIVEN** a window containing a `chrome://` page, an extension page, the list page and a blank new tab
- **WHEN** the user parks the window
- **THEN** none of these pages is stored or closed

#### Scenario: Nothing to park
- **GIVEN** a window with no parkable tab
- **WHEN** the user clicks the toolbar icon
- **THEN** no group is stored, no tab is closed, and the list page is shown

### Requirement: Never close a tab that was not saved
A tab SHALL be closed only after its group is stored.

#### Scenario: Storage write fails
- **GIVEN** saving the group to local storage fails
- **WHEN** the user parks the window
- **THEN** no tab is closed

### Requirement: Single list page
The list page SHALL be reused when it is already open, never duplicated.

#### Scenario: List already open in the window
- **GIVEN** the list page is open in the current window
- **WHEN** the user parks the window
- **THEN** that list page is focused and no second one is opened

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

### Requirement: Restore removes from the list
Restoring a tab, a group, or all groups SHALL open those tabs in the current window and remove them from the list. A group SHALL also restore into one new window on request, with its tabs in saved order. Tabs of a kept group SHALL open and stay in the list, in the same group and order. A tab that fails to open SHALL stay in the list.

#### Scenario: Restore one tab
- **GIVEN** a group that is not kept
- **WHEN** the user restores one of its tabs
- **THEN** it opens in the current window
- **AND** it is removed from its group

#### Scenario: Restore a group
- **GIVEN** a group that is not kept
- **WHEN** the user restores it
- **THEN** all its tabs open in the current window, in saved order
- **AND** the group is removed

#### Scenario: Restore all
- **GIVEN** no group is kept
- **WHEN** the user restores all groups
- **THEN** every parked tab opens in the current window
- **AND** the list is empty

#### Scenario: Restore a kept group
- **GIVEN** a kept group holding A and B
- **WHEN** the user restores it
- **THEN** A and B open in the current window, in saved order
- **AND** the group is still listed, holding A and B

#### Scenario: Restore one tab of a kept group
- **GIVEN** a kept group holding A and B
- **WHEN** the user restores A
- **THEN** A opens in the current window
- **AND** the group still holds A and B

#### Scenario: Restore all with a kept group
- **GIVEN** a kept group and a group that is not kept
- **WHEN** the user restores all groups
- **THEN** the tabs of both groups open in the current window
- **AND** only the kept group remains, with all its tabs

#### Scenario: Restore a group in a new window
- **GIVEN** a group that is not kept, holding A and B
- **WHEN** the user restores it in a new window
- **THEN** one new window opens with A and B, in saved order
- **AND** no tab opens in the current window
- **AND** the group is removed

#### Scenario: Restore a kept group in a new window
- **GIVEN** a kept group holding A and B
- **WHEN** the user restores it in a new window
- **THEN** one new window opens with A and B, in saved order
- **AND** the group is still listed, holding A and B

#### Scenario: A tab fails to open in a new window
- **GIVEN** a group that is not kept, holding A and B, where B cannot open
- **WHEN** the user restores it in a new window
- **THEN** a new window opens with A
- **AND** the group is still listed, holding B

#### Scenario: No tab opens in a new window
- **GIVEN** a group whose tabs all fail to open
- **WHEN** the user restores it in a new window
- **THEN** no window opens
- **AND** the group is still listed, holding all its tabs

### Requirement: Delete without restoring
The user SHALL be able to delete one tab or one group without opening it.

#### Scenario: Delete a tab
- **WHEN** the user deletes one parked tab
- **THEN** it is removed from its group and no tab opens

#### Scenario: Delete a group
- **WHEN** the user deletes a group
- **THEN** the group and all its tabs are removed and no tab opens

### Requirement: No empty groups
A group SHALL be removed when its last tab is restored or deleted.

#### Scenario: Last tab restored
- **GIVEN** a group with one tab
- **WHEN** the user restores that tab
- **THEN** the group is no longer listed

### Requirement: Local and persistent
Parked tabs SHALL be kept only in the browser's local extension storage, SHALL survive a browser restart, and SHALL NOT be sent over the network.

#### Scenario: Browser restart
- **GIVEN** parked groups exist
- **WHEN** the browser is restarted
- **THEN** the list page shows the same groups

#### Scenario: No network
- **WHEN** the user parks, restores or deletes tabs
- **THEN** the extension makes no network request

### Requirement: Move a tab by dragging
The user SHALL be able to drag a parked tab to another place in its group or into another group. The new order SHALL be stored, and restoring and exporting SHALL follow it. Groups SHALL keep their newest-first order and their save dates.

#### Scenario: Within a group
- **GIVEN** a group holding A, B and C
- **WHEN** the user drags C above A
- **THEN** the group holds C, A and B
- **AND** restoring the group opens C, A and B in that order

#### Scenario: Into another group
- **GIVEN** a group holding A and B, and another group holding C
- **WHEN** the user drags B below C
- **THEN** the first group holds A and the other group holds C and B
- **AND** both groups keep their save dates and their place in the list

#### Scenario: Last tab of a group
- **GIVEN** a group holding only A, and another group holding B
- **WHEN** the user drags A into the other group
- **THEN** the group that held A is no longer listed

#### Scenario: Dropped where it was
- **WHEN** the user drops a tab at its own place
- **THEN** nothing is stored

#### Scenario: Click still restores
- **WHEN** the user clicks a tab's title without dragging it
- **THEN** the tab is restored, as before

#### Scenario: Drop from outside the list
- **WHEN** the user drops a link, text or a browser tab onto the list
- **THEN** nothing is stored and no tab is restored

### Requirement: Move a tab from the keyboard
With a tab's title focused, Alt+Up and Alt+Down SHALL move that tab one place up or down. At the top or bottom of its group the tab SHALL move to the end of the group above or the start of the group below. The moved tab SHALL keep focus.

#### Scenario: One place up
- **GIVEN** a group holding A, B and C, with B focused
- **WHEN** the user presses Alt+Up
- **THEN** the group holds B, A and C
- **AND** B is still focused

#### Scenario: Across a group edge
- **GIVEN** a group holding A and B listed above a group holding C and D, with C focused
- **WHEN** the user presses Alt+Up
- **THEN** the upper group holds A, B and C, and the lower group holds D

#### Scenario: Top of the list
- **GIVEN** the first tab of the first group is focused
- **WHEN** the user presses Alt+Up
- **THEN** nothing changes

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

### Requirement: Park from the keyboard
Pressing parkd's keyboard shortcut SHALL park exactly as clicking the toolbar icon does. The suggested shortcut SHALL be Alt+Shift+Period on every platform, and the user SHALL be able to change it in Chrome's extension shortcut settings.

#### Scenario: Shortcut parks the window
- **GIVEN** a window with three parkable tabs
- **WHEN** the user presses Alt+Shift+Period
- **THEN** a new group holding those three tabs is stored
- **AND** the three tabs are closed and the list page is shown

#### Scenario: Shortcut parks the selection
- **GIVEN** a window with four parkable tabs, two of them selected
- **WHEN** the user presses Alt+Shift+Period
- **THEN** only the two selected tabs are parked

#### Scenario: Suggested key
- **WHEN** parkd is installed and neither Chrome nor another extension holds Alt+Shift+Period
- **THEN** Chrome's extension shortcut settings list Alt+Shift+Period for parkd's action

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

### Requirement: Keep a group after restore
The list page SHALL offer Keep on each group as an on/off toggle. Keep SHALL change only what restore does; a kept group SHALL still be renamed, reordered and deleted as any group.

#### Scenario: Turn Keep on
- **GIVEN** a group that is not kept
- **WHEN** the user clicks Keep
- **THEN** the group is kept and its Keep button shows as on

#### Scenario: Turn Keep off
- **GIVEN** a kept group
- **WHEN** the user clicks Keep
- **THEN** the group is no longer kept

#### Scenario: Delete a kept group
- **GIVEN** a kept group
- **WHEN** the user deletes it
- **THEN** it is removed from the list, and Undo is offered

#### Scenario: Undo keeps Keep
- **GIVEN** a kept group with one tab
- **WHEN** the user deletes that tab and clicks Undo
- **THEN** the group is back with its tab and still kept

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

### Requirement: Show the parked count
The toolbar icon SHALL show the number of parked tabs on its badge, in parkd green with white text, and no badge text when nothing is parked. The count SHALL follow every change to the list. An options page SHALL let the user turn the count off and on again; it SHALL be on until turned off, and the choice SHALL be stored locally.

#### Scenario: Tabs are parked
- **GIVEN** 12 parked tabs
- **THEN** the badge reads "12"

#### Scenario: Nothing is parked
- **GIVEN** an empty list
- **THEN** the badge shows no text

#### Scenario: More than 999 tabs
- **GIVEN** 1000 parked tabs
- **THEN** the badge reads "999+"

#### Scenario: After a park
- **GIVEN** 3 parked tabs
- **WHEN** the user parks a window of 2 tabs
- **THEN** the badge reads "5"

#### Scenario: After a restore
- **GIVEN** 5 parked tabs, 2 of them in a group that is not kept
- **WHEN** the user restores that group
- **THEN** the badge reads "3"

#### Scenario: Browser restart
- **GIVEN** 4 parked tabs
- **WHEN** the browser starts again
- **THEN** the badge reads "4"

#### Scenario: On by default
- **GIVEN** the user never opened the options page
- **AND** 12 parked tabs
- **THEN** the badge reads "12"

#### Scenario: Turn the count off
- **GIVEN** 12 parked tabs
- **WHEN** the user unticks "Show the number of parked tabs on the toolbar icon" in the options page
- **THEN** the badge shows no text
- **AND** it stays empty when the list changes or the browser starts again

#### Scenario: Turn the count back on
- **GIVEN** the count is off and 12 tabs are parked
- **WHEN** the user ticks the option again
- **THEN** the badge reads "12"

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
