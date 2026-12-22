# Proposal

- Each group on the list page gets a Rename button.
- A named group shows its name before its save date.
- Export and import carry it as a `# name` line. No new permission.

## Why

Groups show only a date, so a long list is hard to scan.

## What Changes

- An optional group name: one line, at most 100 characters; empty clears it.
- Rename edits in place: Enter saves, Escape cancels.
- Undo of a group's last-tab delete restores its name.

## Non-goals

- Naming a group when it is parked.
- Sorting by name.
- Keeping an unsaved rename across a redraw.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: groups can be named.
- `tab-transfer`: the text format carries names.

## Impact

List page, one action, the text format. Stored data stays `version: 1`.
