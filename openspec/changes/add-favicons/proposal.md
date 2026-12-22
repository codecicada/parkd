# Proposal

- Each parked tab shows its site's icon before its title.
- Icons come from Chrome's local icon cache; parkd stores nothing new.
- Adds the `favicon` permission, covered by `tabs`, so no new warning.

## Why

A list of titles is slow to scan. A site's icon finds a tab at a glance.

## What Changes

- Tab rows on the list page show a 16px icon.
- A tab Chrome has no icon for shows Chrome's fallback.

## Non-goals

- Storing icons.
- Icons in export.
- Icons in group headers.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: tab rows show site icons.

## Impact

List page only. Adds `favicon`: Chrome serves its cached icons to an extension only with it. Chrome hides its warning when `tabs` is held, so updating shows no prompt.
