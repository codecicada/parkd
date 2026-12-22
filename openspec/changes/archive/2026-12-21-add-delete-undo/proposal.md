# Proposal

- After deleting a tab or a group, the list page offers Undo for 5 seconds.
- Undo puts it back where it was: same group, same place, same date.
- No new Chrome permission.

## Why

Delete is final. One misclick loses tabs the user meant to keep.

## What Changes

- A bar on the list page, "Deleted N tabs" with an Undo button, after each delete.
- Only the latest delete can be undone; a newer delete replaces it.
- A group removed with its last tab comes back with it.

## Non-goals

- Undo for restore: nothing is lost.
- Several undo steps, or undo after the bar has gone.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: adds undoing the latest delete.

## Impact

List page and one new background action. Uses `chrome.storage.session`, under the existing `storage` permission.
