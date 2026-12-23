# Tasks

## 1. Park one tab

- [x] 1.1 Add `parkTab(tab, now)` to `src/chrome/park.ts`, sharing the split, save and close with `parkWindow`, with tests in `src/chrome/park.test.ts`; verify with `npx vitest run src/chrome/park.test.ts`
  - tdd: yes — `parkTab` does not exist yet
  - red: TypeError: parkTab is not a function
  - Accept: with tabs A, B and C, parking B saves one group holding only B, closes B, leaves A and C, and opens no list page; parking the window's only tab saves it and leaves the list page open in that window; a pinned tab or a `chrome://settings/` tab saves and closes nothing; with "Keep Chrome tab groups" on and granted, a tab in a blue "Work" group gives a group named "Work", coloured blue; every `parkWindow` test still passes ("Park the current tab", "Last tab of the window", "Tab that cannot be parked", "Tab in a Chrome tab group")

## 2. Icon menu

- [x] 2.1 Give the fake Chrome in `test/fake-chrome.ts` `contextMenus.create`, `removeAll` and `onClicked`; add `watchMenu()` in a new `src/chrome/menu.ts` that rebuilds the "park-tab" item on install and on start-up and parks the clicked tab, with tests in `src/chrome/menu.test.ts`; verify with `npx vitest run src/chrome/menu.test.ts`
  - tdd: yes — the module does not exist yet
  - red: Error: Cannot find module './menu' imported from src/chrome/menu.test.ts
  - red: with `removeAll` taken out, the start-up test fails: AssertionError: expected [ Array(1) ] to deeply equal []
  - Accept: after install, and again after a start-up, exactly one item exists with id "park-tab", title "Park this tab" and contexts `["action"]`; clicking it from tab B parks B alone; a click with no tab or another item id parks nothing ("Item always present", "Park the current tab")
- [x] 2.2 Call `watchMenu()` at the top level of `src/background.ts` and add `contextMenus` to `permissions` in `public/manifest.json`; verify with `npm run typecheck`, `npm run package`, that `dist/manifest.json` has `permissions` `["tabs", "storage", "favicon", "contextMenus"]`, and that `dist/background.js` creates the "park-tab" item
  - tdd: no — wiring and manifest entry; checked in Chrome in 3.2
  - Accept: the build passes and names the permission and the item
  - verified: typecheck and package exit 0; `dist/manifest.json` has `permissions` `["tabs","storage","favicon","contextMenus"]`; `dist/background.js` holds the `park-tab` id, the "Park this tab" title and the `contextMenus.removeAll` call
- [x] 2.3 Describe "Park this tab" and the `contextMenus` permission in `README.md`, `store/listing.md` and `PRIVACY.md`, including their permission tables and the store's justification; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each says the item is in the parkd icon's right-click menu, parks only the current tab, and why `contextMenus` is needed
  - verified: README's Park one tab bullet and `contextMenus` row, the store's description sentence, permission count and justification row, and the privacy policy's `contextMenus` bullet each place the item in the icon's right-click menu, say it parks only the current tab, and say what `contextMenus` is for

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-tab-context-menu --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
  - verified: typecheck 0, 258 tests passed, package 0, validate passed; `dist/manifest.json` has `permissions` `["tabs","storage","favicon","contextMenus"]` and `optional_permissions` `["tabGroups"]`
- [x] 3.2 In Chrome, reload `dist/` unpacked over the installed parkd; right-click the icon and use "Park this tab" on a tab among others, on a window's only tab, on a pinned tab and on `chrome://settings/`; restart Chrome and check the item again; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - Accept: parkd stays enabled with no new permission prompt; each step matches its scenario; after the restart the menu shows the item once
  - verified: on 2026-12-22 the user ran each step (update over the installed parkd, a tab among others, a window's only tab, a pinned tab, `chrome://settings/`, a Chrome restart) and reported it passed; the screenshot shows the parkd icon's menu with "Park this tab" once, above Chrome's own items
