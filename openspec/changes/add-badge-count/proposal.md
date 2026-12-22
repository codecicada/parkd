# Proposal

- The toolbar icon shows how many tabs are parked, in parkd green.
- An options page turns the count off; it is on by default.
- No new permission.

## Why

Parked tabs are out of sight, so they are easy to forget. For people who park on purpose, a count they cannot turn off is noise.

## What Changes

- A badge reading `12`, or `999+` above 999; empty when nothing is parked.
- It follows list changes, browser start-up and install.
- An options page with one checkbox, stored locally.

## Non-goals

- Other settings.
- Counts per window or group.
- The count in the tooltip.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: the toolbar icon shows the parked count.

## Impact

Background worker, a count function and `options.html`. Badge calls and `options_ui` need no permission.
