# Proposal

- The list page gets a search field that filters tabs by title or URL.
- A group whose name matches shows whole; other groups show their matches or hide.
- Group buttons still act on the whole group. No new permission.

## Why

Past one screen, finding a parked tab means reading every row.

## What Changes

- A search field in the header; `/` focuses it, `Escape` clears it.
- Counts read "2 of 5 tabs" while filtered; Restore all hides.
- Drag and Alt+Up/Down are off while filtered.

## Non-goals

- Fuzzy or regex matching.
- Searching page text.
- Remembering the filter after a reload.
- Restoring or deleting only the tabs shown.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: the list can be filtered.

## Impact

List page and a pure filter in `src/core/`. Nothing stored.
