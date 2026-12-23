# Changelog

Notable changes to parkd, newest first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-23

### Added

- Undo: deleting a tab or a group from the list can be undone for a few seconds.
- Park only some tabs: select two or more tabs first, and only those are parked.
- A keyboard shortcut, Alt+Shift+Period (Option+Shift+Period on a Mac), parks like a click
  on the icon; change it at `chrome://extensions/shortcuts`.
- Name a group with **Rename**; the name is shown before its date and kept in exports.
- **Keep** a group: it stays in the list after you restore it, for tabs you open often.
- **New window** restores a group in a window of its own.
- Filter the list by title, URL or group name; press `/` to search and Escape to clear.
- The toolbar icon shows how many tabs are parked, with an options page to turn the count
  off.
- An option, off by default, keeps Chrome tab groups: each is parked as its own group with
  its name and colour, and restored as a tab group.
- Each parked tab shows its site's icon, read from Chrome's own icon cache.
- **Park this tab** in the parkd icon's right-click menu parks the current tab alone.

### Fixed

- Group and page headers wrap cleanly on narrow pages instead of overlapping.

### Permissions

- `favicon`, to show site icons, and `contextMenus`, for **Park this tab**. Chrome shows no
  new warning for either: `contextMenus` has none, and `tabs` already covers `favicon`'s.
- `tabGroups` is optional: Chrome asks for it only when you turn on keeping tab groups.

## [0.1.0] - 2026-10-29

### Added

- Park every tab of the current window as a dated group with one click.
- Restore one tab, one group, or everything.
- Reorder parked tabs by drag and drop, or with Alt+Up / Alt+Down.
- Import and export the list as plain `URL | title` text.
