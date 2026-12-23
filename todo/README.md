# Feature roadmap

Deferred change plans for parkd. Each `todo/<slug>.md` file is one OpenSpec change,
picked up by `/start-change <slug>` and then explored, proposed and applied as usual.
Run them in this order: later changes build on earlier ones, and each touches the
files the one before it just changed.

| # | Change | Phase | New permission |
|---|---|---|---|
| 1 | add-delete-undo — done, archived as `2026-12-21-add-delete-undo` | Safety | none |
| 2 | add-park-selected-tabs — done, archived as `2026-12-21-add-park-selected-tabs` | Faster save | none |
| 3 | add-park-shortcut — done, archived as `2026-12-21-add-park-shortcut` (Alt+Shift+Period) | Faster save | none (`commands` key) |
| 4 | add-group-names — done, archived as `2026-12-22-add-group-names` | Organize | none |
| 5 | add-group-lock — done, archived as `2026-12-22-add-group-lock` | Organize | none |
| 6 | add-restore-new-window — done, archived as `2026-12-22-add-restore-new-window` | Organize | none |
| 7 | add-list-search — done, archived as `2026-12-22-add-list-search` | Organize | none |
| 8 | add-badge-count — done, archived as `2026-12-22-add-badge-count` | Organize | none |
| 9 | keep-tab-groups — done, archived as `2026-12-22-keep-tab-groups` | Fidelity | `tabGroups` |
| 10 | add-favicons — done, archived as `2026-12-22-add-favicons` | Fidelity | `favicon` |
| 11 | add-tab-context-menu — done, archived as `2026-12-22-add-tab-context-menu` | Maybe | `contextMenus` |

## Rules every plan keeps

- **Stored data stays `version: 1`.** `loadState` in `src/core/state.ts` turns any other
  version into an empty list, so a version bump would wipe every user's parked tabs.
  New fields are optional and validated, and old data loads unchanged.
- **Export stays readable by other tab savers.** Anything parkd adds to the text format
  must be a line that `URL | title` importers can skip.
- **No network.** Nothing here fetches a page, an icon or a script.
- **Each permission is named and justified in its proposal**, against the core loop.

## Not planned

Cloud sync and share links (break local-only), auto-park on idle (a setting and timers
outside the core loop), and restoring tabs unloaded (`chrome.tabs.create` cannot open a
discarded tab).
