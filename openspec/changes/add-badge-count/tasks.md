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
