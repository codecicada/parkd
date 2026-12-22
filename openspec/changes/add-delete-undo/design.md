# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking` design: pure core, thin Chrome adapter, background worker as the only writer. Each decision below is a short ADR.

Seam: the worker's action protocol, `Action` and `runAction` in `src/chrome/actions.ts`.

## 1. Undo reinserts; it never rewinds

**Context.** The list can change between a delete and its undo: another window is parked, a tab is moved. The empty-group rule removes a group with its last tab.

**Decision.** Two pure functions in `src/core/groups.ts`. `reinsertTab(state, group, index, tab)` puts `tab` back at `index` in the group with `group.id`, clamped to its length; if that group is gone, it adds a group with the original `id`, `createdAt` and only that tab. `reinsertGroup(state, group)` adds the group back whole. Both return `state` unchanged (same object) when the tab or group id is already listed. Groups are shown sorted by `createdAt`, so a reinserted group lands in its old place without storing an array index.

**Consequences.** "Other changes are kept", "Position no longer exists" and "Undo pressed twice" are unit tests in Node. Returning the same object lets the worker skip the write.

**Alternatives.** Store the whole list before the delete and write it back: loses every change made in the 5 seconds.

## 2. The worker keeps one undo record in session storage

**Context.** Chrome may stop the worker at any time, so a record kept in memory can vanish inside the 5 seconds. Pages must not be able to add tabs through undo.

**Decision.** `deleteTab` and `deleteGroup` write, in the same serialized mutation as the delete, one record to `chrome.storage.session` under the key `parkd-undo`: `{ token, expiresAt, deleted }`. `token` is `crypto.randomUUID()`, `expiresAt` is `now + 6000` (the bar's 5 seconds plus 1 second for the message to arrive), and `deleted` holds the tab with its group's `id`, `createdAt` and index, or the whole group. A new record replaces the old one. `readUndo`, `writeUndo` and `clearUndo` join `readState` and `writeState` in `src/chrome/store.ts`, and `test/fake-chrome.ts` gains `storage.session`.

**Consequences.**
- "Newer delete replaces the older" and "Browser restart" follow from one key in session storage, which Chrome clears when the browser closes.
- `storage.session` is covered by the existing `storage` permission. No new permission.
- The list page already ignores changes outside the `local` area, so writing the record causes no re-render.

**Alternatives.** The page keeps the deleted data and sends it back on undo: the worker would accept whole groups from a message and have to validate them like an import. Rejected while exploring.

## 3. Delete replies with a receipt; undo sends only the token

**Context.** Today the page ignores the worker's reply to every action except import.

**Decision.** A delete that removed something replies `{ token, count }`, where `count` is the number of tabs removed; a delete that found nothing replies `undefined` and writes no record. A new action `{ type: "undo", token }` (`isAction` checks `token` is a string) reapplies the record only when its token matches and `now <= expiresAt`, then clears it. Any other undo changes nothing.

**Consequences.** "Undo from an older list page" and "Undo too late" are action tests. A page can only ever ask to put back what the worker itself deleted.

**Alternatives.** An undo action with no token: a page whose bar is stale would undo another page's delete.

## 4. The bar lives outside the list and owns its timer

**Context.** `render` replaces every child of `#groups` on each storage change, and keeps focus only for a focused tab inside it.

**Decision.** `list.html` gets `<div id="undo">` with a message and an Undo button, outside `#groups`. The message is a `role="status"` element that is always rendered and empty while idle, and the bar is drawn only while it has a message, because a live region that appears from `hidden` is often not announced. A small module, `src/list/undo-bar.ts`, needed by "Delete a tab" and "Bar goes away", exports `showUndo(bar, receipt, onUndo)`. It sets "Deleted 1 tab" or "Deleted N tabs", shows the bar, focuses the button and hides the bar after 5000 ms; a second call restarts the timer with the new receipt. In `src/list/list.ts`, `dispatch` awaits the worker's reply for `deleteTab` and `deleteGroup` and calls `showUndo` with the receipt; Undo dispatches `{ type: "undo", token }` and hides the bar. When the bar hides while its button has focus, focus moves to the list's first tab link, or to `#summary` when the list is empty, so it never drops to the page body.

**Consequences.** Re-renders never remove the bar or steal its focus. The always-present `role="status"` message makes screen readers announce each delete. The timer is a jsdom test with fake timers.

**Alternatives.** Draw the bar inside `render`: it would be rebuilt on every storage change, and the timer and focus would reset with it.
