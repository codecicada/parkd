# Tasks

## 1. Selection rule in the core

- [x] 1.1 Add optional `highlighted?: boolean` to `TabInfo` in `src/core/types.ts`, and `tabsToPark(tabs, listUrl)` to `src/core/parkable.ts`, with tests in `src/core/parkable.test.ts`; verify with `npx vitest run src/core/parkable.test.ts`
  - tdd: yes — pure function, the scenarios map to unit tests
  - red: `npx vitest run src/core/parkable.test.ts` → `TypeError: tabsToPark is not a function`
  - Accept: two or more highlighted tabs return only the highlighted parkable ones, in window order ("Selected tabs"); one highlighted tab, or none, returns every parkable tab ("One selected tab"); a selection of only pinned or internal tabs returns an empty list ("Selection with nothing parkable"); `isParkable` is unchanged

## 2. Parking follows the selection

- [x] 2.1 Give tabs in `test/fake-chrome.ts` a `highlighted` field: `addTab` accepts it, and making a tab active highlights it and clears the window's other tabs, as Chrome does; verify with `npm test` (existing tests still pass)
  - tdd: no — test helper; task 2.2 exercises it
  - Accept: `tabs.query` returns `highlighted` for each tab; activating the list tab leaves only it highlighted
- [x] 2.2 Make `parkWindow` in `src/chrome/park.ts` pick its tabs with `tabsToPark`, replacing its own `isParkable` filter, with tests in `src/chrome/park.test.ts`; verify with `npx vitest run src/chrome/park.test.ts`
  - tdd: yes — adapter behaviour through the fake
  - red: `npx vitest run src/chrome/park.test.ts` → `AssertionError: expected [ 'A', 'B', 'C', 'D' ] to deeply equal [ 'B', 'D' ]`
  - Accept: with B and D of A, B, C, D highlighted, the stored group holds B and D, B and D are closed, A and C stay open, and the list page is shown ("Selected tabs"); a selection of two pinned tabs stores nothing and closes nothing ("Selection with nothing parkable"); the existing parking tests pass unchanged
  - Refactors the owner: the filter in `parkWindow` moves into `tabsToPark` rather than being duplicated
- [x] 2.3 Say in the "Save" line of `README.md` and in the toolbar paragraph of `store/listing.md` that selected tabs park on their own; verify by reading both against the spec
  - tdd: no — documentation
  - Accept: both say two or more selected tabs park alone and anything else parks the window, and nothing more

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-park-selected-tabs --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 3.2 Load `dist/` unpacked in Chrome, Ctrl-click two tabs of a window and click the toolbar icon; then click it again with no extra tab selected; verify by eye against the spec scenarios
  - tdd: no — manual check; toolbar parking cannot be driven headless
  - Accept: the first click parks only the two selected tabs and leaves the others open; the second parks the rest of the window
  - verified: by the maintainer in Chrome on 2026-12-21, unpacked from `dist/`; both clicks behaved as specified

## Workflow follow-up

- Open the pull request, and archive the change once CI is verified green against the head SHA.
- Verify the archived spec, then merge only when a human asks.
