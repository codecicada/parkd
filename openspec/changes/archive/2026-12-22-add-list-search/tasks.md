# Tasks

## 1. Core

- [x] 1.1 Add `filterGroups(groups, query)` to a new `src/core/filter.ts`, returning `{ group, shown }` per group with something to show, with tests in `src/core/filter.test.ts`; verify with `npx vitest run src/core/filter.test.ts`
  - tdd: yes — the module does not exist yet, so the tests fail first
  - red: `npx vitest run src/core/filter.test.ts` → `Error: Cannot find module './filter' imported from …/src/core/filter.test.ts`
  - Accept: "doc" shows only the "Docs" tab of a group; "EXAMPLE" matches a URL; a group named "Trip" shows whole for "trip"; groups with no match are left out; an empty or blank query returns every group whole; `group` is always the whole group ("Match by title", "Match by URL", "Group name matches", "Hide groups without a match")

## 2. List page

- [x] 2.1 Give `render` in `src/list/render.ts` a `query` argument and draw from `filterGroups`: shown tabs only, "2 of 5 tabs" for a partly shown group, "3 of 40 tabs match" in the summary, Restore all hidden and "No tabs match." when nothing shows, with tests in `src/list/render.test.ts`; verify with `npx vitest run src/list/render.test.ts`
  - tdd: yes — `render` draws every tab today
  - red: `npx vitest run src/list/render.test.ts` → `AssertionError: expected [ 'alpha', 'beta', 'bravo', …(3) ] to deeply equal [ 'beta', 'bravo' ]` (3 failed: every tab drawn, Restore all shown)
  - Accept: a filtered render shows only matching rows with the counts above; Restore all is hidden while the query holds text; a group's Restore still dispatches `restoreGroup` for the whole group; an empty list still says "Nothing is parked." ("Match by title", "Hide groups without a match", "Nothing matches", "Group actions while filtered", "Restore all while filtered")
- [x] 2.2 While the query holds text, draw tabs with `draggable="false"`, skip the Alt+Up/Down handler and ignore drops in `src/list/render.ts`, with tests in `src/list/render.test.ts`; verify with `npx vitest run src/list/render.test.ts`
  - tdd: yes — moves work whatever the list shows today
  - red: `npx vitest run src/list/render.test.ts` → `AssertionError: expected 'true' to be 'false' // Object.is equality` (rows stayed draggable while filtered)
  - Accept: while filtered, Alt+ArrowDown on a tab dispatches nothing and rows are not draggable; with an empty query, moves work as before ("Moves while filtered")
- [x] 2.3 Add the search field to the header in `list.html` and style it in `src/list/list.css`; in `src/list/list.ts`, keep the last state, redraw with the field's text on `input` and on storage changes, focus the field on `/` outside text fields and without modifiers, and clear it on Escape; verify with `npm run typecheck` and by reading the wiring against the spec
  - tdd: no — page wiring with no test harness for `list.ts`; its behavior is checked in Chrome in 3.2
  - Accept: the field is outside `#groups`; storage changes redraw with the current text; `/` in the rename box types a slash ("Focus with slash", "Clear with Escape", "Filter stays when the list changes", "Filter resets on reload")
- [x] 2.4 Describe the search field in `README.md` and `store/listing.md`; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each says the list can be filtered by title, URL or group name, and nothing more

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-list-search --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 3.2 Reload `dist/` unpacked in Chrome: filter by title, by URL and by group name; type text nothing matches; restore a partly shown group; try to drag and Alt+Down while filtered; press `/` then Escape; park another window while filtered; reload the page; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - Accept: each step matches its scenario
  - verified: the user ran each step in Chrome on 2026-12-22 and reported it passed
