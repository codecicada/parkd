# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking`, `add-tab-drag-reorder` and `add-group-names` designs. Each decision below is a short ADR.

Seam: `render` in `src/list/render.ts`, which draws the whole list on every storage change, and its caller in `src/list/list.ts`.

## 1. A pure filter in `src/core/filter.ts`

**Context.** Matching is the part with edge cases: case, group names, empty text. `render` is DOM code and harder to test for them.

**Decision.** A new module, needed by "Match by title", "Match by URL", "Group name matches" and "Hide groups without a match": `filterGroups(groups, query)` returns, for each group with something to show, `{ group, shown }`, where `shown` is the group's tabs that match, or all of them when the name matches. The query is trimmed and compared lower-cased with `includes`. An empty query returns every group whole.

**Consequences.**
- The filter is tested without a DOM.
- `group` stays the whole group, so the buttons drawn from it act on every tab ("Group actions while filtered").

**Alternatives.** Hiding rows with CSS after drawing them: the counts and the "No tabs match" message would need a second pass over the DOM.

## 2. The query lives in the search field, and `render` takes it

**Context.** `render` replaces the children of `#groups` on every storage change. The header is outside `#groups`.

**Decision.** `list.html` puts `<input type="search" id="filter" aria-label="Filter tabs">` in the header. `render` gains a `query` argument. `list.ts` keeps the last state it drew and calls `render` again on the field's `input` event and on every storage change, reading the field each time. Nothing is written to storage.

**Consequences.**
- The field keeps its text and focus across redraws ("Filter stays when the list changes").
- A reload starts with an empty field ("Filter resets on reload").

**Alternatives.** Storing the query in `chrome.storage.session`: a stored setting the proposal rules out.

## 3. What the page shows while filtered

**Context.** A partly shown group still restores whole, and Restore all would open tabs the user cannot see.

**Decision.** While the query is not empty, a partly shown group's count reads "2 of 5 tabs", the summary reads "3 of 40 tabs match", and Restore all is hidden. With no match, `#groups` holds "No tabs match." An empty list still says "Nothing is parked."

**Consequences.** The count says what Restore and Delete will act on ("Group actions while filtered", "Restore all while filtered", "Nothing matches").

**Alternatives.** Restore all opening only the shown tabs: a new action, and a button whose meaning shifts with the filter.

## 4. Moves are off while filtered

**Context.** `keyboardTarget` and the drop index count every tab of a group, shown or not, so a move could land between hidden tabs.

**Decision.** While the query is not empty, `render` draws tabs with `draggable="false"`, skips the Alt+Up/Down handler and does not accept drops.

**Consequences.** "Moves while filtered" holds. A plain click still restores a tab and × still deletes it.

**Alternatives.** Moving among the shown tabs only: a second index mapping in the drop and keyboard code for a rare need.

## 5. `/` and Escape

**Context.** The page already handles keys in the rename box and on tab links.

**Decision.** `list.ts` listens for `/` on `document` and focuses the field, unless the event's target is an `input`, `textarea` or editable element, or a modifier key is held. Escape in the field clears it and redraws.

**Consequences.** Typing `/` in the rename box or the field types a slash ("Focus with slash", "Clear with Escape").

**Alternatives.** Ctrl+F: taken by the browser's own find.
