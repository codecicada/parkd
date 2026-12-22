# Tasks

## 1. Core

- [x] 1.1 Add `badgeText(state)` to a new `src/core/badge.ts`, with tests in `src/core/badge.test.ts`; verify with `npx vitest run src/core/badge.test.ts`
  - tdd: yes — the module does not exist yet, so the tests fail first
  - red: `npx vitest run src/core/badge.test.ts` → `Error: Cannot find module './badge' imported from …/src/core/badge.test.ts`
  - Accept: an empty list gives `""`; 12 tabs across groups give `"12"`; 999 give `"999"`; 1000 give `"999+"` ("Tabs are parked", "Nothing is parked", "More than 999 tabs")

## 2. Badge

- [x] 2.1 Give the fake Chrome in `test/fake-chrome.ts` `action.setBadgeText`, `setBadgeBackgroundColor` and `setBadgeTextColor` that record their last value, and listener lists for `storage.onChanged`, `runtime.onStartup` and `runtime.onInstalled`, with `storage.local.set` firing `onChanged`; add `watchBadge()` to a new `src/chrome/badge.ts`, with tests in `src/chrome/badge.test.ts`; verify with `npx vitest run src/chrome/badge.test.ts`
  - tdd: yes — `watchBadge` does not exist yet
  - red: `npx vitest run src/chrome/badge.test.ts` → `Error: Cannot find module './badge' imported from …/src/chrome/badge.test.ts`
  - Accept: after `watchBadge()` with 4 stored tabs the badge reads "4" in `#266354` with `#ffffff` text; parking 2 more tabs makes it "6"; a restore that empties the list clears it; firing `onStartup` sets it again from storage; a change to another storage key leaves it alone ("After a park", "After a restore", "Browser restart")
- [x] 2.2 Call `watchBadge()` at top level in `src/background.ts`; verify with `npm run typecheck` and `npm run package`, and that `dist/background.js` contains `setBadgeText`
  - tdd: no — one call in the worker's entry, which has no test harness; its effect is checked in Chrome in 3.2
  - Accept: the worker registers the badge listeners on every start
- [x] 2.3 Describe the badge in `README.md` and `store/listing.md`; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each says the toolbar icon shows how many tabs are parked, and nothing more

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-badge-count --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 3.2 Reload `dist/` unpacked in Chrome: check the badge with tabs parked, park a window, restore a group, empty the list, and restart Chrome with tabs parked; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - Accept: each step matches its scenario
  - verified: the user ran each step in Chrome on 2026-12-22 and reported it passed

## 4. Options page

- [x] 4.1 Add `loadSettings(raw)` and `SETTINGS_KEY = "parkd-settings"` to a new `src/core/settings.ts`, with tests in `src/core/settings.test.ts`; verify with `npx vitest run src/core/settings.test.ts`
  - tdd: yes — the module does not exist yet
  - red: `npx vitest run src/core/settings.test.ts` → `Error: Cannot find module './settings' imported from …/src/core/settings.test.ts`
  - Accept: `undefined`, `null`, `{}` and `{ showBadge: "no" }` give `{ showBadge: true }`; `{ showBadge: false }` gives `{ showBadge: false }` ("On by default")
- [x] 4.2 Make `watchBadge` in `src/chrome/badge.ts` read the settings with the list, clear the text when `showBadge` is false, and update on `storage.onChanged` for `parkd-settings` as well as `parkd`, with tests in `src/chrome/badge.test.ts`; verify with `npx vitest run src/chrome/badge.test.ts`
  - tdd: yes — `watchBadge` ignores settings today
  - red: `npx vitest run src/chrome/badge.test.ts` → `AssertionError: expected '4' to be '' // Object.is equality` (the count showed while turned off)
  - Accept: with `showBadge: false` stored the badge is empty and stays empty after a park and after `onStartup`; writing `showBadge: true` brings back the count; with no settings stored the count shows ("Turn the count off", "Turn the count back on", "On by default")
- [x] 4.3 Add `options.html` and `src/options/options.ts` with one checkbox, "Show the number of parked tabs on the toolbar icon", that reads `parkd-settings` and writes it on change; add the page to `vite.config.ts` and `options_ui` with `open_in_tab: false` to `public/manifest.json`; verify with `npm run typecheck`, `npm run package`, and that `dist/manifest.json` names `options.html`
  - tdd: no — page wiring with no test harness; its behavior is checked in Chrome in 4.5
  - Accept: the page reuses `src/list/list.css`; the manifest adds no permission
- [x] 4.4 Say in `README.md`, `store/listing.md` and `PRIVACY.md` that the count can be turned off in the options, and that `storage` also keeps this setting; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each names the option once, and the storage permission line mentions the setting
- [x] 4.5 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-badge-count --strict`, then reload `dist/` unpacked in Chrome: open Options from the toolbar icon's menu, untick the box, park a window, restart Chrome, tick it again; verify every command exits 0 and each step matches its scenario
  - tdd: no — integration check and real browser
  - Accept: all four commands pass; the badge stays empty while the box is unticked and shows the count once it is ticked
  - verified: all four commands exit 0; the user ran each Chrome step on 2026-12-22 and reported it passed
