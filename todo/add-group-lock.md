# add-group-lock

## Why

Restoring a group removes it from the list. Users who open the same set of tabs every
day (a morning routine, a project's docs) have to park it again each time. A locked
group stays in the list after restore.

## What

- Optional `locked?: boolean` on `Group`, validated in `src/core/state.ts`.
- A lock toggle in each group header in `src/list/render.ts`.
- `restoreGroup` and `restoreTab` on a locked group open the tabs and keep them in the
  list. `restoreAll` follows the same rule per group.
- Delete on a locked group still works; the undo from `add-delete-undo` covers mistakes.
- New `setLocked` action in `src/chrome/actions.ts`.
- Spec: MODIFY `Restore removes from the list` in `tab-parking`.
- Permissions: none.

## Open questions

- Can tabs be dragged out of a locked group, or into one?
- Is the lock exported? Likely not: export stays a plain list of tabs.
- Does "Restore all" keep locked groups, or skip them entirely?
