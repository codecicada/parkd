# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking`, `add-delete-undo` and `add-group-names` designs. Each decision below is a short ADR.

Seam: `removeOpened` in `src/chrome/actions.ts`, the one step after restore that takes opened tabs off the list, and the `Group` type in `src/core/types.ts`.

## 1. Keep is an optional flag on the group

**Context.** `loadState` empties the list on any version other than 1, so the flag cannot come with a version bump. The UI calls it Keep; the change keeps its planned slug, `add-group-lock`, so archive finds `todo/add-group-lock.md`.

**Decision.** Add `keep?: true` to `Group`. A new `setKeep(state, groupId, keep)` in `src/core/groups.ts`, needed by "Turn Keep on" and "Turn Keep off", sets `keep: true` or deletes the key. `loadState` keeps `keep: true` and drops any other value without dropping the group, the way it treats a malformed `name`.

**Consequences.**
- Stored data stays `version: 1`; a list saved before this change loads as it was, with nothing kept.
- A group that is not kept stores no `keep` key, so `false` and missing are one state.

**Alternatives.** `keep: boolean` stored on every group: two values for "not kept". A separate set of kept ids: a second structure to keep in step on delete, move and undo.

## 2. Restore skips removal for a kept group

**Context.** `restoreGroup` and `restoreAll` open tabs and then call `removeOpened`, which removes only the tabs that opened. `restoreTab` calls `removeTab` itself.

**Decision.** `removeOpened` returns `state` unchanged when the group is kept, and `restoreTab` goes through `removeOpened` too. No other restore path changes, so "Restore a kept group", "Restore one tab of a kept group" and "Restore all with a kept group" hold by one check.

**Consequences.**
- A tab of a kept group that fails to open stays listed, as it would in any group.
- Restore all leaves kept groups listed, so the Restore all button, which shows while any tab is parked, stays visible.
- Restoring a kept group twice opens its tabs twice; parkd does not track what is open.

**Alternatives.** Re-adding the group after removing it: a new id and position for no gain. A separate restore action for kept groups: two paths to keep in step.

## 3. A Keep toggle in the group header

**Context.** The header holds Rename, Restore and Delete, built in `renderGroup` in `src/list/render.ts`.

**Decision.** Add a Keep button after Rename, with `aria-pressed` set from `group.keep` and a class `on` while kept, dispatching a new `{ type: "setKeep"; groupId: string; keep: boolean }` action with the opposite value. `isAction` checks `groupId` is a string and `keep` a boolean. The Restore button's tooltip says the group stays when it is kept.

**Consequences.** One action covers both scenarios, and the page sends the value it wants rather than "toggle", so a repeated click after a redraw cannot flip it back.

**Alternatives.** A checkbox: a form control in a row of buttons. A lock icon: an icon needs a label anyway, and "lock" suggests the group cannot change.

## 4. Undo carries Keep

**Context.** The tab undo record keeps the group's `id`, `createdAt` and `name`, and `reinsertTab` rebuilds a group removed with its last tab from them.

**Decision.** Add `keep` to that record's group in `src/core/types.ts`, record it in `deleteWithUndo`, pass it through `reinsertTab`, and accept a missing or `true` `keep` in `loadUndo`. Needed by "Undo keeps Keep".

**Consequences.** Older undo records have no `keep` and still load. A whole-group delete already stores the full group, so its undo keeps `keep` with no change.

**Alternatives.** None that survive the group's removal.

## 5. Keep stays out of the text format

**Context.** Export is a plain list of tabs other tab savers can read.

**Decision.** `formatExport` and `parseImport` do not change; an imported group starts unkept.

**Consequences.** A list moved through export loses its Keep settings, as the proposal's non-goals say.

**Alternatives.** A `#keep` marker on the name line: a second meaning for `#` lines, for a setting that takes one click to set again.
