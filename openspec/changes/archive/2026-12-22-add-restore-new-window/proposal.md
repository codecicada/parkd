# Proposal

- Each group on the list page gets a New window button.
- It opens the group's tabs in one new window, in saved order.
- The list changes as with Restore. No new permission:
  `chrome.windows.create` needs none.

## Why

Restore opens a group in the list's window, mixing a project with the tabs already there.

## What Changes

- A New window button before Restore.
- Opened tabs leave the list; a kept group stays whole.
- A tab that fails to open stays listed; if none opens, no window appears.

## Non-goals

- Restore all into new windows.
- One tab into a new window.
- A setting that makes new windows the default.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: a group can be restored into a new window.

## Impact

List page and restore action. Stored data unchanged.
