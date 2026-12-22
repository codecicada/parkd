# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking` design. Each decision below is a short ADR.

Seam: `src/background.ts`, the service worker that already registers parkd's listeners, and `chrome.storage.onChanged`, which every write to the list and to the settings goes through.

## 1. A pure `badgeText` in `src/core/badge.ts`

**Context.** The count and its cap are the only logic; the badge calls are plain Chrome API.

**Decision.** A new module, needed by "Tabs are parked", "Nothing is parked" and "More than 999 tabs": `badgeText(state)` returns `""` for no tabs, the count up to 999, and `"999+"` above.

**Consequences.** The cap is tested without Chrome. `""` is what `setBadgeText` takes to clear the badge.

**Alternatives.** Computing the text inside the Chrome module: the cap would only be testable through the fake.

## 2. `watchBadge` in `src/chrome/badge.ts` follows storage

**Context.** The list changes from park, restore, delete, undo, move and import. All of them end in `chrome.storage.local.set` on the `parkd` key.

**Decision.** A new module, needed by "After a park", "After a restore", "Browser restart" and the options scenarios: `watchBadge()` reads the list and the settings from storage and sets the badge once, then again on every `storage.onChanged` in `local` that touches the `parkd` key or the `parkd-settings` key, and on `runtime.onStartup` and `runtime.onInstalled`. Each update sets the text, empty when the count is off, the background `#266354` and the text colour `#ffffff`. `src/background.ts` calls `watchBadge()` at top level, so the listeners are registered every time the worker starts.

**Consequences.**
- One listener covers every action, present and future, that writes the list.
- Registering `onStartup` wakes the worker when the browser starts, so the badge is set before anything is clicked.
- Setting the colours on every update needs no separate first-run step.
- The fake Chrome in `test/fake-chrome.ts` gains `action.setBadgeText`, `setBadgeBackgroundColor` and `setBadgeTextColor`, which record their last value, and listener lists for `storage.onChanged`, `runtime.onStartup` and `runtime.onInstalled`. Its `storage.local.set` fires `onChanged` as Chrome does.

**Alternatives.** Updating the badge after each action in `runAction`: every new writer would have to remember it, and a write from another extension page would be missed.

## 3. One setting on an options page

**Context.** A count someone cannot turn off is noise for those who park on purpose. A setting needs its own place, and the list page header already holds the filter, Import / export and Restore all.

**Decision.** A new page, needed by "Turn the count off" and "Turn the count back on": `options.html`, declared with `options_ui` and `open_in_tab: false`, holds one checkbox, "Show the number of parked tabs on the toolbar icon". Chrome then offers it as **Options** in the toolbar icon's menu and on the extension's details page. `vite.config.ts` builds it like the list and transfer pages, and it reuses `src/list/list.css`.

**Consequences.**
- No permission: `options_ui` needs none.
- Later settings have a place, but each still needs its own case.

**Alternatives.** A checkbox in the list page header: no new page, but a crowded header for something set once. A separate change after this one: the badge would ship with no way to hide it.

## 4. Settings are their own key, written by the options page

**Context.** `loadState` empties the list on any other version, so a field added to the stored list would need care. The options page is shown inside `chrome://extensions` with no tab, and the worker accepts messages only from tabs.

**Decision.** A new key, needed by "On by default" and "Turn the count off": `parkd-settings` in `chrome.storage.local`, holding `{ showBadge: boolean }`. A pure `loadSettings(raw)` in `src/core/settings.ts` returns `{ showBadge: true }` for anything missing or malformed. The options page reads it, and writes it directly when the checkbox changes; the worker stays the only writer of the list.

**Consequences.**
- The stored list stays `version: 1` and is untouched.
- Export and import carry no settings.

**Alternatives.** A field on the stored list: tied to its version and its validation. A message to the worker: rejected for a page with no tab, and a new action for one boolean.
