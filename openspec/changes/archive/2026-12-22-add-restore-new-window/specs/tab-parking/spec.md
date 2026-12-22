## MODIFIED Requirements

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
