## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Restore removes from the list
Restoring a tab, a group, or all groups SHALL open those tabs in the current window and remove them from the list. Tabs of a kept group SHALL open and stay in the list, in the same group and order.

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
