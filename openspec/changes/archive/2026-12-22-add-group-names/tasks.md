# Tasks

## 1. Core

- [x] 1.1 Add `cleanName(text)` and `renameGroup(state, groupId, name)` to `src/core/groups.ts`, and `name?: string` to `Group` in `src/core/types.ts`, with tests in `src/core/groups.test.ts`; verify with `npx vitest run src/core/groups.test.ts`
  - tdd: yes — neither function exists yet, so the tests fail first
  - red: `npx vitest run src/core/groups.test.ts` → `TypeError: cleanName is not a function`
  - Accept: `  Trip   plans  ` cleans to `Trip plans`; 150 characters clean to the first 100; empty or blank input clears the name and leaves no `name` key; an unknown group id leaves the state unchanged ("Whitespace in a name", "Long name", "Clear a name")
- [x] 1.2 Make `loadState` in `src/core/state.ts` keep a string `name` and drop a non-string one without dropping its group, with tests in `src/core/state.test.ts`; verify with `npx vitest run src/core/state.test.ts`
  - tdd: yes — `isGroup` ignores `name` today, so a number `name` survives and the test fails
  - red: `npx vitest run src/core/state.test.ts` → `AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]` (the `name: 7` group kept its name)
  - Accept: a stored group with `name: "Trip"` loads named; one with `name: 7` loads with no name; a group with no `name` loads unchanged
- [x] 1.3 Widen the tab undo record's group to include `name` in `src/core/types.ts`, pass it through `reinsertTab` in `src/core/groups.ts`, accept it in `loadUndo` in `src/core/state.ts`, and record it in `deleteWithUndo` in `src/chrome/actions.ts`, with tests in `src/core/groups.test.ts`, `src/core/state.test.ts` and `src/chrome/actions.test.ts`; verify with `npx vitest run src/core src/chrome/actions.test.ts`
  - tdd: yes — `reinsertTab` rebuilds the group without a name today
  - red: `npx vitest run src/core src/chrome/actions.test.ts` → `AssertionError: expected undefined to be 'Trip' // Object.is equality` (and the undo action test, and `loadUndo` accepting `name: 7`)
  - Accept: deleting the only tab of a group named `Trip` and undoing brings back the group named `Trip`; an undo record with no `name` still loads ("Undo keeps the name")

## 2. Text format

- [x] 2.1 Make `formatExport` in `src/core/transfer.ts` write `# name` as a named group's first line, with tests in `src/core/transfer.test.ts`; verify with `npx vitest run src/core/transfer.test.ts`
  - tdd: yes — export writes no name line today
  - red: `npx vitest run src/core/transfer.test.ts` → `AssertionError: expected 'https://a.test/ | A\n\nhttps://b.test…' to be '# Trip\nhttps://a.test/ | A\n\nhttps:…' // Object.is equality`
  - Accept: a group named `Trip` with tab A exports as `# Trip` then the A line; an unnamed group exports as before ("Named group export", "Export")
- [x] 2.2 Make `parseImport` in `src/core/transfer.ts` read `#` lines as names, end a block on one, and count a name with no tab as skipped; change `ParsedImport.blocks` to `{ name?, tabs }[]` and pass the name to `addGroup` in the `importText` action in `src/chrome/actions.ts`, with tests in `src/core/transfer.test.ts` and `src/chrome/actions.test.ts`; verify with `npx vitest run src/core/transfer.test.ts src/chrome/actions.test.ts`
  - tdd: yes — a `#` line is counted as skipped and names nothing today
  - red: `npx vitest run src/core/transfer.test.ts src/chrome/actions.test.ts` → `AssertionError: expected [ undefined ] to deeply equal [ 'Trip' ]` (12 failed, including `expected [ Array(1) ] to deeply equal [ { name: 'Trip plans', …(1) } ]`)
  - Accept: `# Trip` then A imports one group named `Trip`; A, `# Work`, B imports an unnamed group with A and a `Work` group with B; `# Trip`, a blank line, A imports one unnamed group and reports one skipped; an export of named groups imports back to the same names ("Named group", "Name line inside a block", "Name line with no tabs")

## 3. Rename on the list page

- [x] 3.1 Add the `renameGroup` action to `Action`, `ACTION_TYPES` and `isAction` in `src/chrome/actions.ts`, applied with `renameGroup`, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — `isAction` rejects the type today
  - red: `npx vitest run src/chrome/actions.test.ts -t renameGroup` → `AssertionError: expected undefined to be 'Trip plans' // Object.is equality` (and `isAction` rejecting the type)
  - Accept: the action names the group in storage, cleans the name, and clears it on an empty name; an action with a non-string `name` is rejected
- [x] 3.2 Show the name in a `group-name` span before the date and count in `renderGroup` in `src/list/render.ts`, styled in `list.css`, with tests in `src/list/render.test.ts`; verify with `npx vitest run src/list/render.test.ts`
  - tdd: yes — the header has no name span today
  - red: `npx vitest run src/list/render.test.ts` → `AssertionError: expected [ 'group-date', 'group-count' ] to deeply equal [ 'group-name', 'group-date', …(1) ]`
  - Accept: a group named `Trip` shows `Trip`, then the date and count; an unnamed group's header is unchanged ("Named group", "Two groups")
- [x] 3.3 Add the Rename button and in-place `<input maxlength="100">` to `renderGroup`: Enter dispatches `renameGroup`, Escape and blur restore the title, Escape focuses Rename; tests in `src/list/render.test.ts`; verify with `npx vitest run src/list/render.test.ts`
  - tdd: yes — there is no Rename button today
  - red: `npx vitest run src/list/render.test.ts` → `TypeError: Cannot read properties of undefined (reading 'click')` (6 failed: no Rename button)
  - Accept: Rename then `Trip` and Enter dispatches `{ type: "renameGroup", groupId, name: "Trip" }`; Escape dispatches nothing and restores the title; the box starts with the current name ("Name a group", "Cancel a rename", "Clear a name")
- [x] 3.4 Describe naming and the `# name` line in `README.md`, `store/listing.md` and the format hint in `transfer.html`; verify by reading each against the specs
  - tdd: no — documentation
  - Accept: each says a group can be renamed from the list page and that a named group's block starts with `# name`, and nothing more

## 4. Integration

- [x] 4.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-group-names --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 4.2 Reload `dist/` unpacked in Chrome: rename a group, cancel a rename, clear a name, delete a named group's last tab and undo, then export and re-import a named group; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - verified: the user ran each step in Chrome on 2026-12-22 and reported it passed
  - Accept: each step matches its scenario
