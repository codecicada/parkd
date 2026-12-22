# Proposal

- Each group on the list page gets a Keep toggle.
- Restoring a kept group, or a tab in it, opens the tabs and leaves them listed.
- Other groups restore as before. No new permission.

## Why

Restore removes a group, so a set of tabs opened every day has to be parked again each time.

## What Changes

- A Keep button per group, on or off.
- Restore all opens every group; only kept groups remain.
- Undo of a kept group's last-tab delete restores it kept.

## Non-goals

- A read-only group: rename, move and delete still work.
- Exporting Keep: imported groups start unkept.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: kept groups survive restore.

## Impact

List page, restore actions, one new action. Stored data stays `version: 1`.
