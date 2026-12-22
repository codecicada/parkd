# add-delete-undo

## Why

Deleting a tab or a group removes it from the list at once, with no way back. One
misclick on the list page loses tabs the user meant to keep. Restore is not at risk:
the restored tabs are open in the window.

## What

- After a delete, the list page shows a bar, "Deleted N tabs — Undo", for about 5 seconds.
- Undo puts the tab or group back where it was: same group, same index, same `createdAt`.
- A new `undo` action in `src/chrome/actions.ts`. The background keeps the last deleted
  snapshot in `chrome.storage.session`, which needs no permission and is cleared when
  the browser closes. Only the most recent delete can be undone.
- Core helper in `src/core/groups.ts` that reinserts a tab or group, with unit tests.
- Spec: MODIFY `Delete without restoring` in `tab-parking`.
- Permissions: none.

## Open questions

- Should restore also be undoable (close the reopened tabs and put them back)? Probably
  not: nothing is lost on restore.
- Keyboard: should `Ctrl+Z` on the list page trigger undo?
- What happens to the undo if the user drags a tab before pressing Undo? Simplest: any
  other action ends the undo window.
