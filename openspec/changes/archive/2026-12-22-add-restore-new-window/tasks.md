# Tasks

## 1. Restore action

- [x] 1.1 Accept an optional `newWindow` on `restoreGroup` in `Action` and `isAction` in `src/chrome/actions.ts`, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — `isAction` has no `newWindow` check today, so a `newWindow: "yes"` action is accepted
  - red: `npx vitest run src/chrome/actions.test.ts -t newWindow` → `AssertionError: expected true to be false // Object.is equality` (`newWindow: "yes"` was accepted)
  - Accept: `restoreGroup` with no `newWindow` or `newWindow: true` is accepted; `newWindow: "yes"` or `newWindow: false` is rejected
- [x] 1.2 Add `windows.create` to the fake Chrome in `test/fake-chrome.ts`, rejecting the URLs `failOpening` names; open a `newWindow` restore in a new window from the first tab that opens, then the rest through `openTabs` into it, and pass the opened flags to `removeOpened`, in `src/chrome/actions.ts`, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — `restoreGroup` opens every tab in the current window today
  - red: `npx vitest run src/chrome/actions.test.ts` → `AssertionError: expected [] to deeply equal [ 2 ]` (4 failed: every tab opened in the current window)
  - Accept: a group holding A and B opens in one new window in saved order, with no tab added to window 1, and is removed; a kept group opens the same way and stays whole; with B unopenable, the window holds A and the group holds B; with every tab unopenable, no window is created and the group is whole ("Restore a group in a new window", "Restore a kept group in a new window", "A tab fails to open in a new window", "No tab opens in a new window")

## 2. List page

- [x] 2.1 Add a New window button between Keep and Restore in `renderGroup` in `src/list/render.ts`, styled `action subtle new-window`, dispatching `{ type: "restoreGroup", groupId, newWindow: true }`, with a tooltip that says whether the group is removed or stays; give it the neutral hover in `src/list/list.css`; tests in `src/list/render.test.ts`; verify with `npx vitest run src/list/render.test.ts`
  - tdd: yes — there is no New window button today
  - red: `npx vitest run src/list/render.test.ts` → `AssertionError: expected [] to deeply equal [ …(2) ]` (2 failed: no New window button)
  - Accept: clicking New window dispatches the action with `newWindow: true`; a kept group's tooltip says the group stays; header buttons read Rename, Keep, New window, Restore, Delete ("Restore a group in a new window")
- [x] 2.2 Describe New window in `README.md` and `store/listing.md`; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each says a group can open in a new window of its own, and nothing more

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-restore-new-window --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 3.2 Reload `dist/` unpacked in Chrome: restore a group in a new window, restore a kept group in a new window, and check the list window keeps its tabs; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - Accept: each step matches its scenario
  - verified: the user ran each step in Chrome on 2026-12-22 and reported it passed
