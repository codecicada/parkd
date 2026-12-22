# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking` design: pure core, thin Chrome adapter. Each decision below is a short ADR.

Seam: `parkWindow` in `src/chrome/park.ts`, and the parkable rule in `src/core/parkable.ts`.

## 1. One pure rule picks the tabs to park

**Context.** `parkWindow` queries the window's tabs and filters them with `isParkable`. Chrome marks the current tab as highlighted, so every click sees at least one highlighted tab.

**Decision.** `TabInfo` in `src/core/types.ts` gains an optional `highlighted?: boolean`. A new `tabsToPark(tabs, listUrl)` in `src/core/parkable.ts` returns, in window order, the highlighted tabs when two or more are highlighted, and all tabs otherwise, then keeps only the parkable ones. `parkWindow` calls it in place of its own `isParkable` filter; a selection with nothing parkable returns an empty list and reaches the existing "nothing to park" path.

**Consequences.** "Selected tabs", "One selected tab" and "Selection with nothing parkable" are unit tests in Node. `isParkable` is unchanged, so pinned and internal tabs stay open inside a selection too.

**Alternatives.** Query `{ windowId, highlighted: true }` first and fall back to a second query: two calls, and the rule lives in the adapter where it cannot be tested without the fake.

## 2. Read the selection before the list page takes focus

**Context.** `openOrFocusList` makes the list tab active, which changes which tabs Chrome reports as highlighted.

**Decision.** Keep the order `parkWindow` already has: query the tabs, pick them with `tabsToPark`, and only then call `openOrFocusList`. `test/fake-chrome.ts` gains a `highlighted` field on its tabs, set by `addTab` and cleared on the window's other tabs when a tab is made active, as Chrome does.

**Consequences.** A test in `src/chrome/park.test.ts` that selects two tabs and parks the window fails if the query ever moves after the list page opens.

**Alternatives.** Pass the selection from `action.onClicked`: its `tab` argument is only the current tab, not the selection.
