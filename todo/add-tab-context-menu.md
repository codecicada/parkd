# add-tab-context-menu

## Why

A right-click "Park this tab" would park one tab without leaving the page. It is the
weakest plan here: `add-park-selected-tabs` and `add-park-shortcut` cover most of the
need without a new permission.

## What

- A "Park this tab" entry in the page context menu, via `chrome.contextMenus` in
  `src/background.ts`. The tab joins a new group, or the newest one.
- Spec: ADD `Park one tab from the menu` to `tab-parking`.
- Permissions: ADD `contextMenus`.

## Open questions

- Decide after changes 2 and 3 ship: is this still needed? Drop it if not.
- New group per tab, or add to the newest group?
