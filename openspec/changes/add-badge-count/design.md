# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking` design. Each decision below is a short ADR.

Seam: `src/background.ts`, the service worker that already registers parkd's listeners, and `chrome.storage.onChanged` for the `parkd` key, which every write to the list goes through.

## 1. A pure `badgeText` in `src/core/badge.ts`

**Context.** The count and its cap are the only logic; the badge calls are plain Chrome API.

**Decision.** A new module, needed by "Tabs are parked", "Nothing is parked" and "More than 999 tabs": `badgeText(state)` returns `""` for no tabs, the count up to 999, and `"999+"` above.

**Consequences.** The cap is tested without Chrome. `""` is what `setBadgeText` takes to clear the badge.

**Alternatives.** Computing the text inside the Chrome module: the cap would only be testable through the fake.

## 2. `watchBadge` in `src/chrome/badge.ts` follows storage

**Context.** The list changes from park, restore, delete, undo, move and import. All of them end in `chrome.storage.local.set` on the `parkd` key.

**Decision.** A new module, needed by "After a park", "After a restore" and "Browser restart": `watchBadge()` sets the badge from `readState()` once, then again on every `storage.onChanged` for `parkd` in `local`, using the new value through `loadState`, and on `runtime.onStartup` and `runtime.onInstalled`. Each update sets the text, the background `#266354` and the text colour `#ffffff`. `src/background.ts` calls `watchBadge()` at top level, so the listeners are registered every time the worker starts.

**Consequences.**
- One listener covers every action, present and future, that writes the list.
- Registering `onStartup` wakes the worker when the browser starts, so the badge is set before anything is clicked.
- Setting the colours on every update needs no separate first-run step.
- The fake Chrome in `test/fake-chrome.ts` gains `action.setBadgeText`, `setBadgeBackgroundColor` and `setBadgeTextColor`, which record their last value, and listener lists for `storage.onChanged`, `runtime.onStartup` and `runtime.onInstalled`. Its `storage.local.set` fires `onChanged` as Chrome does.

**Alternatives.** Updating the badge after each action in `runAction`: every new writer would have to remember it, and a write from another extension page would be missed.

## 3. No setting

**Context.** Some people dislike badges. A setting needs a reason tied to save, restore or import/export.

**Decision.** Ship the badge with no way to hide it.

**Consequences.** If people ask, a setting is a later change with its own case.

**Alternatives.** An options page with one toggle: a new screen for a preference nobody has asked for yet.
