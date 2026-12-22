# Proposal

- With two or more tabs selected, the toolbar click parks only those tabs.
- With one tab or none selected, it parks the whole window, as today.
- No new Chrome permission.

## Why

Parking takes every tab of a window; parking only some means moving them to a new window first.

## What Changes

- Chrome's own tab selection (Ctrl- or Shift-click) decides what a click parks.
- Pinned and internal tabs in the selection still stay open.
- A selection with nothing parkable parks nothing.

## Non-goals

- A toolbar tooltip that follows the selection.
- A right-click menu, or picking tabs on the list page.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: parking a window follows the tab selection.

## Impact

Background parking, README and store texts. The existing `tabs` permission covers reading the selection.
