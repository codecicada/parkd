# Proposal

- On narrow pages, a group's buttons wrap onto their own line instead of squeezing the title.
- The date and the tab count stay on one line; nothing overlaps a button.
- The page header wraps its controls, not single words. No behavior changes; this change skips specs.

## Why

Beside DevTools (about 440px), a group's date breaks onto four lines over Rename. The list is the core loop's only screen.

## What Changes

- `src/list/render.ts`: a group's buttons sit in one wrapper, so they wrap together.
- `list.html`: the filter, Import / export and Restore all sit in one wrapper.
- `src/list/list.css`: both headers wrap; the group title keeps a minimum width.

## Non-goals

- Breakpoints, a mobile layout or a redesign.
- Changing the wide layout.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- None.

## Impact

No permission, behavior or spec change.
