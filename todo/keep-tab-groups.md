# keep-tab-groups

## Why

Users who organize tabs into Chrome tab groups lose that structure on park: the
group's name, colour and grouping are gone after restore. Saving them makes park and
restore faithful.

## What

- On park, tabs in a Chrome tab group become their own parkd group, named after the
  tab group's title (`add-group-names` first), with its colour stored as optional
  `color?: string`. Ungrouped tabs form one group as today.
- On restore, a group with a colour is recreated as a Chrome tab group with
  `chrome.tabs.group` and `chrome.tabGroups.update`.
- Read with `chrome.tabGroups.get`; code in `src/chrome/park.ts` and
  `src/chrome/actions.ts`, mapping logic in `src/core/` with unit tests.
- Specs: MODIFY `Park a window from the toolbar` and `Restore removes from the list`.
- Permissions: ADD `tabGroups`, to read a tab group's title and colour and to set them
  on restore. The proposal must justify it against the core loop.

## Open questions

- Does `tabGroups` show an install warning? It decides whether this is worth it.
- Collapsed state: store and restore it, or always restore expanded?
- Is the colour exported? Probably not: export stays tabs and group names.
