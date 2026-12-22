# Proposal

- The toolbar icon shows how many tabs are parked.
- The badge is parkd green and empty when nothing is parked.
- No setting and no new permission.

## Why

Parked tabs are out of sight, so they are easy to forget.

## What Changes

- A count on the badge: `12`, or `999+` above 999.
- It follows every list change, and is set again when the browser starts or the extension installs.

## Non-goals

- A setting to hide the badge.
- Counts per window or per group.
- The count in the icon's tooltip.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: the toolbar icon shows the parked count.

## Impact

Background worker and a pure count function. `chrome.action` badge calls need no permission.
