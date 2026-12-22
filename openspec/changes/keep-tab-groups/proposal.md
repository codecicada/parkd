# Proposal

- An option parks each Chrome tab group as its own group, keeping title and colour.
- Restoring such a group recreates the tab group.
- Off by default; `tabGroups` is asked for only when turned on.

## Why

Parking loses people's tab groups: their grouping, title and colour.

## What Changes

- A "Keep Chrome tab groups" checkbox on the options page.
- Groups store an optional colour; undo keeps it.
- Without the option or permission, park and restore work as today.

## Non-goals

- Restoring collapsed.
- Exporting colours.
- Editing colours in the list.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: Chrome tab groups survive park and restore.

## Impact

Park, restore, options. Optional `tabGroups` permission: it reads and sets a tab group's title and colour; required, it would warn at install and disable parkd on update.
