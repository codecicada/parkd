# Tasks

## 1. Core

- [x] 1.1 Add `keep?: true` to `Group` in `src/core/types.ts` and `setKeep(state, groupId, keep)` to `src/core/groups.ts`, with tests in `src/core/groups.test.ts`; verify with `npx vitest run src/core/groups.test.ts`
  - tdd: yes — `setKeep` does not exist yet, so the tests fail first
  - red: `npx vitest run src/core/groups.test.ts` → `TypeError: setKeep is not a function`
  - Accept: `setKeep(…, true)` stores `keep: true`; `setKeep(…, false)` leaves no `keep` key; an unknown group id returns the state itself ("Turn Keep on", "Turn Keep off")
- [x] 1.2 Make `loadState` in `src/core/state.ts` keep `keep: true` and drop any other `keep` value without dropping its group, with tests in `src/core/state.test.ts`; verify with `npx vitest run src/core/state.test.ts`
  - tdd: yes — `loadState` passes any `keep` value through today
  - red: `npx vitest run src/core/state.test.ts` → `AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]` (the `keep: "yes"` and `keep: false` groups kept their value)
  - Accept: a stored group with `keep: true` loads kept; one with `keep: "yes"` or `keep: false` loads with no `keep` key; a group with no `keep` loads unchanged
- [x] 1.3 Add `keep` to the tab undo record's group in `src/core/types.ts`, pass it through `reinsertTab` in `src/core/groups.ts`, accept a missing or `true` value in `loadUndo` in `src/core/state.ts`, and record it in `deleteWithUndo` in `src/chrome/actions.ts`, with tests in `src/core/groups.test.ts`, `src/core/state.test.ts` and `src/chrome/actions.test.ts`; verify with `npx vitest run src/core src/chrome/actions.test.ts`
  - tdd: yes — `reinsertTab` rebuilds the group without `keep` today
  - red: `npx vitest run src/core src/chrome/actions.test.ts` → `AssertionError: expected undefined to be true // Object.is equality` (3 failed: `reinsertTab`, the undo action and `loadUndo`)
  - Accept: deleting the only tab of a kept group and undoing brings it back kept; an undo record with `keep: "yes"` is rejected ("Undo keeps Keep")

## 2. Restore and the action

- [x] 2.1 Make `removeOpened` in `src/chrome/actions.ts` leave a kept group unchanged, and route `restoreTab` through it, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — restore removes the tabs of every group today
  - red: `npx vitest run src/chrome/actions.test.ts` → `AssertionError: expected [] to deeply equal [ { id: 'g', createdAt: 1, …(2) } ]` (3 failed: restore removed the kept group's tabs)
  - Accept: restoring a kept group opens A and B and leaves it holding A and B; restoring one of its tabs leaves it whole; restore all opens both groups' tabs and leaves only the kept group; a group that is not kept restores as before ("Restore a kept group", "Restore one tab of a kept group", "Restore all with a kept group", "Restore a group")
- [x] 2.2 Add the `setKeep` action to `Action`, `ACTION_TYPES` and `isAction` in `src/chrome/actions.ts`, applied with `setKeep`, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — `isAction` rejects the type today
  - red: `npx vitest run src/chrome/actions.test.ts -t setKeep` → `AssertionError: expected undefined to be true // Object.is equality` (and `isAction` rejecting the type)
  - Accept: the action turns Keep on and off in storage; an action with a non-boolean `keep` or no `groupId` is rejected

## 3. List page

- [x] 3.1 Add a Keep button after Rename in `renderGroup` in `src/list/render.ts`, with `aria-pressed` from `group.keep`, class `on` while kept, and a click that dispatches `setKeep` with the opposite value; say in the Restore tooltip that a kept group stays; style it in `src/list/list.css`; tests in `src/list/render.test.ts`; verify with `npx vitest run src/list/render.test.ts`
  - tdd: yes — there is no Keep button today
  - red: `npx vitest run src/list/render.test.ts` → `TypeError: Cannot read properties of undefined (reading 'getAttribute')` (3 failed: no Keep button)
  - Accept: a kept group's Keep button has `aria-pressed="true"` and dispatches `{ type: "setKeep", groupId, keep: false }`; an unkept one has `aria-pressed="false"` and dispatches `keep: true`; header buttons read Rename, Keep, Restore, Delete ("Turn Keep on", "Turn Keep off")
- [x] 3.2 Describe Keep in `README.md` and `store/listing.md`; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each says a kept group stays in the list after restore, and nothing more

## 4. Integration

- [x] 4.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-group-lock --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 4.2 Reload `dist/` unpacked in Chrome: turn Keep on and off, restore a kept group, restore one of its tabs, restore all with one kept and one unkept group, delete a kept group's last tab and undo; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - Accept: each step matches its scenario
  - verified: the user ran each step in Chrome on 2026-12-22 and reported it passed
