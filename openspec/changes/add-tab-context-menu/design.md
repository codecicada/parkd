# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking`, `add-park-selected-tabs` and `keep-tab-groups` designs. Each decision below is a short ADR.

Seam: `src/chrome/park.ts`, a new `src/chrome/menu.ts`, and `src/background.ts`, which wires them.

## 1. `parkTab` shares the save and close of `parkWindow`

**Context.** `parkWindow` reads the window's tabs, keeps the parkable ones with `tabsToPark`, shows the list page so the window survives, splits the tabs by Chrome tab group when that option is on, saves the groups in one write, then closes the tabs.

**Decision.** Needed by "Park the current tab", "Tab that cannot be parked" and "Tab in a Chrome tab group": the part after choosing the tabs, splitting, saving and closing, moves into one private function both callers use. `parkTab(tab, now)` reads the tab's window, finds the tab in it, and returns doing nothing when it is gone or `isParkable` rejects it. It shows the list page only when the tab is the window's only tab ("Last tab of the window"), then saves and closes it.

**Consequences.**
- A tab parked alone follows every rule a park does: pinned and browser pages stay, and a tab in a Chrome tab group keeps its name and colour when that option is on.
- No list page opens otherwise, so the user stays in the window; the count on the icon shows the park.
- `parkWindow` behaves exactly as before.

**Alternatives.** Opening the list page every time: it takes the user away from the page they were on, which is what this item is for.

## 2. One menu item on the icon, registered on install and on start-up

**Context.** `chrome.contextMenus.create` with an `id` that already exists fails, and Chrome's reference does not say whether items survive a restart. The `action` context puts an item in the menu of the extension's toolbar icon, which holds at most 6 extension items.

**Decision.** Needed by "Item always present" and "Park the current tab": a new `watchMenu()` in `src/chrome/menu.ts`, called at the top level of `src/background.ts`, adds `contextMenus.onClicked` and, on `runtime.onInstalled` and `runtime.onStartup`, calls `contextMenus.removeAll()` then creates `{ id: "park-tab", title: "Park this tab", contexts: ["action"] }`. A click on that id with a tab parks it with `parkTab`; a failure is logged.

**Consequences.**
- The item appears once after install, update or restart, whichever way Chrome keeps menus.
- The listener is added every time the worker starts, so a click wakes the worker and is handled.
- The page and tab strip menus are untouched.

**Alternatives.** Creating only on install: relies on persistence the reference does not state. Catching the duplicate-id error: hides other failures.

## 3. The `contextMenus` permission

**Context.** Chrome's permissions list gives `contextMenus` no install warning.

**Decision.** Needed by "Item always present": add `contextMenus` to `permissions` in `public/manifest.json`.

**Consequences.**
- No new install warning, so an update does not disable parkd; the manual check confirms it.

**Alternatives.** None: Chrome offers no other way to add a menu item.
