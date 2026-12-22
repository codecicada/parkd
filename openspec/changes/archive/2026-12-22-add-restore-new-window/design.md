# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking` and `add-group-lock` designs. Each decision below is a short ADR.

Seam: the `restoreGroup` case of `apply` in `src/chrome/actions.ts`, with `openTabs` and `removeOpened`, the steps every restore already goes through.

## 1. A flag on `restoreGroup`, not a new action

**Context.** `restoreGroup` finds the group, opens its tabs and calls `removeOpened`. The new-window restore differs only in where the tabs open.

**Decision.** `restoreGroup` takes an optional `newWindow: true`. `isAction` accepts the action when `newWindow` is missing or `true`, and rejects any other value. No new action type, so `ACTION_TYPES` is unchanged.

**Consequences.**
- Removal after a new-window restore is the same code as after Restore, so a kept group stays whole ("Restore a kept group in a new window").
- An old page that sends `restoreGroup` without the flag restores as before.

**Alternatives.** A `restoreGroupInNewWindow` action: a second case that repeats the find, open and remove steps.

## 2. The window opens with the first tab that opens

**Context.** `chrome.windows.create({ url: [...] })` opens every URL in one call. One URL it cannot open would fail the whole call, so a tab could not stay listed alone. `chrome.windows.create` with no URL opens a New Tab page that would have to be closed again.

**Decision.** Try `chrome.windows.create({ url, focused: true })` with each tab in saved order until one succeeds; a tab whose attempt throws counts as not opened. The remaining tabs then go through `openTabs` into the new window's id, inactive. If no tab opens, no window exists. The opened flags then go to `removeOpened`.

**Consequences.**
- "A tab fails to open in a new window" and "No tab opens in a new window" follow from the per-tab flags that `removeOpened` already reads.
- The window and its first tab take focus; the window showing the list does not change.
- `chrome.windows.create` needs no permission, so the manifest stays `["tabs", "storage"]`.
- The fake Chrome in `test/fake-chrome.ts` gains `windows.create`, which rejects for the URLs `tabs.create` already rejects.

**Alternatives.** One `windows.create` with every URL: all or nothing. An empty window, then closing its New Tab page: one more call that can fail and leave a stray tab.

## 3. A button before Restore

**Context.** The group header holds Rename, Keep, Restore and Delete. Restore is the one primary button.

**Decision.** A New window button between Keep and Restore, styled `action subtle` like Rename and Keep, with the neutral hover. Its tooltip says whether the group is removed or stays, as the Restore tooltip does for a kept group.

**Consequences.**
- The header holds five buttons. Restore stays the only primary one.
- The render wiring test, which picks header buttons by position, changes to Rename, Keep, New window, Restore, Delete.

**Alternatives.** Shift+click on Restore: no extra button, but hidden until the tooltip is read.

## 4. Restore all and single tabs stay in the current window

**Context.** Restore all opens every group; a single tab opens beside the list.

**Decision.** Neither gets a new-window option.

**Consequences.** Opening each group in its own window, or a tab alone in a window, is a later change if asked for.

**Alternatives.** One window per group on Restore all: many windows from one click, with no undo.
