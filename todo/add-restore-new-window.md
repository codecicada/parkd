# add-restore-new-window

## Why

Restore opens tabs in the window that shows the list page. Restoring a project into
a window already full of other tabs mixes the two. A new window keeps it apart.

## What

- A second restore control per group, "Restore in new window", in `src/list/render.ts`.
- `restoreGroup` in `src/chrome/actions.ts` takes an optional `newWindow: true` and
  calls `chrome.windows.create({ url: [...] })`. Removal from the list follows the same
  rules as today, and `add-group-lock` if merged.
- Spec: MODIFY `Restore removes from the list` in `tab-parking`.
- Permissions: none. `chrome.windows.create` needs no permission.

## Open questions

- A second button, or `Shift`+click on the existing restore button? A second button is
  easier to find; a modifier keeps the header clean.
- Does "Restore all" get the option too, one window per group?
