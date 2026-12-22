# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md and specs/tab-transfer/spec.md. Builds on the `add-tab-parking`, `add-tab-import-export` and `add-delete-undo` designs. Each decision below is a short ADR.

Seam: the `Group` type in `src/core/types.ts`, read by `renderGroup` in `src/list/render.ts` and written by `formatExport` and `parseImport` in `src/core/transfer.ts`.

## 1. The name is an optional field on the group

**Context.** `loadState` empties the list on any version other than 1, so the name cannot come with a version bump. Old data has no name and must load unchanged.

**Decision.** Add `name?: string` to `Group`. A new `cleanName` in `src/core/groups.ts`, needed by "Whitespace in a name" and "Long name", trims, turns each run of whitespace into one space and cuts to 100 characters; it returns `undefined` for an empty result. `renameGroup(state, groupId, name)` sets the cleaned name or deletes the key. `loadState` keeps a group whose `name` is missing or a string, and drops a `name` of any other type without dropping the group.

**Consequences.**
- Stored data stays `version: 1`, and a list saved before this change loads as it was.
- A group that is never named stores no `name` key, so its stored shape does not change.
- Cutting by UTF-16 code units can split a surrogate pair at character 100; the cut drops a trailing lone surrogate.

**Alternatives.** Storing an empty string for no name: two values for one state. A separate `names` map by group id: a second structure to keep in step on delete, move and undo.

## 2. Rename is a background action; the list page edits in place

**Context.** Every write goes through an action handled in `src/chrome/actions.ts`, and the list page redraws from storage on each change.

**Decision.** Add `{ type: "renameGroup"; groupId: string; name: string }` to `Action`, checked by `isAction`, applied with `renameGroup`, which cleans the name again: the page is not trusted to have done it. In `renderGroup`, a Rename button between the title and Restore swaps the title for an `<input maxlength="100">` holding the current name. Enter dispatches `renameGroup`; Escape and blur put the title back without dispatching, and Escape returns focus to Rename. The title shows the name in a `group-name` span before the date and count when there is one.

**Consequences.**
- "Name a group", "Cancel a rename" and "Clear a name" are one action and two key handlers.
- A redraw while the box is open, for example when another window is parked, discards the unsaved text; the proposal names this as a non-goal.
- Rename sends no reply, so `dispatch` keeps reading replies for deletes only.

**Alternatives.** Click on the title to edit: nothing shows it can be edited, and a heading is not reachable from the keyboard. Saving on blur: a click elsewhere would save a half-typed name. A dialog: a second screen for one text field.

## 3. Undo carries the name

**Context.** Deleting a group's last tab removes the group. The undo record keeps only the group's id and save time, and `reinsertTab` rebuilds the group from them.

**Decision.** Widen the tab record's group to `Pick<Group, "id" | "createdAt" | "name">`. `deleteWithUndo` records the name, `reinsertTab` passes it to the rebuilt group, and `loadUndo` accepts a missing or string `name`. Needed by "Undo keeps the name".

**Consequences.** An undo record written before this change has no name and still loads. A whole-group delete already stores the full group, so its undo keeps the name with no change.

**Alternatives.** Look the name up at undo time: the group is gone by then.

## 4. A `# name` line marks a named block

**Context.** The text format must stay readable by `URL | title` importers, and a parkd export must import back to the same groups.

**Decision.** `formatExport` writes `# ` and the name as the first line of a named group's block. `parseImport` treats a line starting with `#` as a name line: if the current block has tabs it ends there, and the rest of the line, cleaned with `cleanName`, names the next block. A name line whose block gets no tab is counted in `skipped`. `ParsedImport.blocks` becomes `{ name?: string; tabs: ImportedTab[] }[]`, and the `importText` action passes the name to `addGroup`.

**Consequences.**
- `new URL` rejects a line starting with `#`, so a name line can never be read as a tab, and parkd before this change imports the tabs and reports the name line as skipped.
- A name made only of whitespace exports as a group with no name line, since `cleanName` never stores one.
- How other tab savers treat the line is up to them; parkd only guarantees it is not a URL.

**Alternatives.** `## name`: Markdown heading level with no meaning here. A name in a `URL | title` shaped line such as `parkd:name | Trip`: other importers would read it as a broken tab. A JSON export: breaks the one-line text format.
