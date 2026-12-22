# Tasks

## 1. Reinsert in the core

- [x] 1.1 Add `reinsertTab(state, group, index, tab)` to `src/core/groups.ts`, with tests in `src/core/groups.test.ts`; verify with `npx vitest run src/core/groups.test.ts`
  - tdd: yes — pure function, the scenarios map to unit tests
  - red: `npx vitest run src/core/groups.test.ts` → `TypeError: reinsertTab is not a function`
  - Accept: the tab returns at its index; an index past the end clamps to the end ("Position no longer exists"); a missing group comes back with its original `id` and `createdAt` ("Undo a group's last tab"); a tab id already listed returns the same `state` object ("Undo pressed twice"); other groups are untouched ("Other changes are kept")
- [x] 1.2 Add `reinsertGroup(state, group)` to `src/core/groups.ts`, with tests in `src/core/groups.test.ts`; verify with `npx vitest run src/core/groups.test.ts`
  - tdd: yes — pure function
  - red: `npx vitest run src/core/groups.test.ts` → `TypeError: reinsertGroup is not a function`
  - Accept: the group is listed again between its neighbours by `createdAt` ("Undo a group"); a group id already listed returns the same `state` object

## 2. Undo record in session storage

- [x] 2.1 Add `storage.session` (`get`, `set`, `remove`) to `test/fake-chrome.ts`, kept apart from `storage.local`; verify with `npm test` (existing tests still pass)
  - tdd: no — test helper; tasks 2.2 and 3.x exercise it
  - Accept: a value set in `session` is not visible through `local`, and the reverse
- [x] 2.2 Add `readUndo`, `writeUndo` and `clearUndo` for the `parkd-undo` key to `src/chrome/store.ts`, with tests in `src/chrome/store.test.ts`; verify with `npx vitest run src/chrome/store.test.ts`
  - tdd: yes — storage adapter with a fake
  - red: `npx vitest run src/chrome/store.test.ts` → `TypeError: writeUndo is not a function`
  - Accept: a written record reads back; a malformed or missing record reads as `undefined`; `clearUndo` removes it; nothing is written to `storage.local`

## 3. Worker actions

- [x] 3.1 In `src/chrome/actions.ts`, make `deleteTab` and `deleteGroup` write the undo record in the same serialized mutation and reply `{ token, count }`, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — action behaviour through the fake
  - red: `npx vitest run src/chrome/actions.test.ts -t "delete receipt"` → `AssertionError: expected undefined to deeply equal { token: Any<String>, count: 1 }`
  - Accept: the reply counts 1 for a tab and the group's tab count for a group ("Delete a tab", "Delete a group"); `expiresAt` is `now + 6000`; a delete of an unknown id replies `undefined` and keeps any existing record; a second delete replaces the record ("Newer delete replaces the older")
- [x] 3.2 Add the `{ type: "undo", token }` action to `Action`, `ACTION_TYPES`, `isAction` and `runAction` in `src/chrome/actions.ts`, using `reinsertTab` and `reinsertGroup`, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — action behaviour through the fake
  - red: `npx vitest run src/chrome/actions.test.ts -t "undo"` → `AssertionError: expected [] to deeply equal [ 'g:a,b,c' ]`
  - Accept: a matching token within `expiresAt` puts the tab or group back and clears the record ("Undo a tab", "Undo a group"); a wrong token changes nothing ("Undo from an older list page"); a token after `expiresAt` changes nothing ("Undo too late"); a second undo with the same token lists the tab once ("Undo pressed twice"); `isAction` rejects an undo whose `token` is not a string

## 4. Undo bar on the list page

- [x] 4.1 Add `<div id="undo" role="status" hidden>` with a message and an Undo button to `list.html`, outside `#groups`; give `#summary` `tabindex="-1"`; style the bar in `src/list/list.css`; verify with `npm run build` and by opening `dist/list.html`
  - tdd: no — markup and styling
  - Accept: the bar is hidden by default and sits outside `#groups`; it does not cover the last group when shown
- [x] 4.2 Add `showUndo(bar, receipt, onUndo)` in a new `src/list/undo-bar.ts`, with jsdom tests and fake timers in `src/list/undo-bar.test.ts`; verify with `npx vitest run src/list/undo-bar.test.ts`
  - tdd: yes — DOM behaviour testable in jsdom
  - red: `npx vitest run src/list/undo-bar.test.ts` → `Error: Failed to resolve import "./undo-bar" from "src/list/undo-bar.test.ts". Does the file exist?`
  - Accept: shows "Deleted 1 tab" or "Deleted N tabs" and focuses the button ("Delete a tab", "Delete a group"); hides after 5000 ms ("Bar goes away"); a second call restarts the timer with the new receipt; pressing Undo calls `onUndo` with the token and hides the bar; when the bar hides with focus on its button, focus moves to the first `.tab-link`, or to `#summary` when none
- [x] 4.3 In `src/list/list.ts`, await the worker's reply for `deleteTab` and `deleteGroup` and call `showUndo` with the receipt; Undo dispatches `{ type: "undo", token }`; verify with `npm run typecheck` and `npm test`
  - tdd: no — page glue with no logic of its own; the logic is tested in 3.x and 4.2, the wiring in 5.2
  - Accept: no other action awaits a reply; a reply of `undefined` shows no bar
- [x] 4.4 Add Undo to "What it does" in `README.md`, and say in `PRIVACY.md` and `store/listing.md` that the latest delete is kept in `chrome.storage.session` until the next delete, an undo or the browser closing; verify by reading all three against the spec
  - tdd: no — documentation
  - Accept: README says a delete can be undone for 5 seconds; the privacy policy and the store's `storage` justification and data usage name session storage and when it is cleared; no text claims more. The changelog entry is left to the next version bump, because `v0.1.0` is tagged and the release test requires the newest entry to match the package version

## 5. Integration

- [x] 5.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-delete-undo --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 5.2 Load `dist/` unpacked in Chrome, then delete a tab, a group and a group's last tab, and press Undo for each; also let one bar time out; verify by eye against the spec scenarios
  - tdd: no — manual check; toolbar parking cannot be driven headless
  - Accept: each undo puts back exactly what was deleted; a timed-out bar is gone and its delete stays deleted
  - verified: by the maintainer in Chrome on 2026-12-21, unpacked from `dist/`; all checks passed

## Workflow follow-up

- Open the pull request, and archive the change once CI is verified green against the head SHA.
- Verify the archived spec, then merge only when a human asks.
