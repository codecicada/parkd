# add-list-search

## Why

Once the list grows past a screen, finding one parked tab means scrolling and reading.
A filter finds it by title or URL.

## What

- A search field at the top of the list page, in `list.html` and `src/list/render.ts`.
- Typing filters tabs whose title or URL contains the text, case-insensitive. Groups
  with no match are hidden. Group names from `add-group-names` match too.
- Pure filter function in `src/core/` with unit tests. No stored state: the filter
  resets when the page reloads.
- `/` focuses the field; `Escape` clears it.
- Spec: ADD `Filter the list` to `tab-parking`.
- Permissions: none.

## Open questions

- Drag and keyboard moves while filtered: disable them, or move within visible tabs?
  Disabling is simplest and avoids moves to hidden positions.
- Does "Restore group" restore the whole group or only the visible tabs while filtered?
