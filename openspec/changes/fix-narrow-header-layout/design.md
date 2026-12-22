# Design

Motivation: see proposal.md. No behavior changes, so no spec delta. Each decision below is a short ADR.

Seam: the `.bar`, `.group-head` and `.group-title` rules in `src/list/list.css`, the `<header class="bar">` in `list.html`, and the `head.append(...)` call in `renderGroup` in `src/list/render.ts`.

## 1. The group header wraps its buttons as one block

**Context.** `.group-head` is a single flex line: the title (`flex: 1; min-width: 0`) and five buttons that take about 380px. Below about 700px the title shrinks to almost nothing, and its date and count, which can still wrap word by word, spill over Rename.

**Decision.** `renderGroup` puts the five buttons in a `div.group-actions`. `.group-head` wraps (`flex-wrap: wrap`). The title takes `flex: 1 1 15rem`, so the buttons move to the next line once the title would get less than 15rem. `.group-actions` is itself a wrapping flex row, so on very narrow pages the buttons wrap among themselves. The date, the count and every button are `white-space: nowrap`; the name keeps its ellipsis. The rename input takes the same `flex` as the title, so opening it does not move the buttons.

**Consequences.**
- At 960px and wider, nothing moves: the title still fills the space left of the buttons.
- The buttons wrap as a block, never one by one next to a squeezed title, so a named group keeps room for its name.
- Tests that find buttons with `.group-head button` still match.

**Alternatives.** Wrapping the buttons without a wrapper: Rename and Keep stay beside the title, which is then left with 15rem, enough for the date but not for a name. A media query: it would guess the width at which the buttons stop fitting, and that width changes with the name, the count and Keep's bold state.

## 2. The page header wraps its controls as one block

**Context.** `.bar` is one flex line: `parkd`, the summary (`flex: 1`), the filter (220px), Import / export and Restore all. Below about 700px the summary and the link break into one word per line.

**Decision.** `list.html` puts the filter, Import / export and Restore all in a `div.bar-actions`. `.bar` wraps; `.bar-actions` is a wrapping flex row with the bar's gap, and `.nav-link` and `#restore-all` are `white-space: nowrap`. The row gap is 8px.

**Consequences.**
- Wide pages look as before: the summary still takes the free space.
- Narrow pages show `parkd` and the summary on one line, the controls on the next.
- The `transfer.html` bar gains `flex-wrap` and nothing else; it has no `.bar-actions`.

**Alternatives.** A grid inside the existing 600px media query: the summary breaks between 600px and 700px already, so the breakpoint would have to be guessed again.

## 3. Layout is checked in a real browser, not in jsdom

**Context.** jsdom does no layout, so a unit test cannot see an overlap.

**Decision.** The wrapper in decision 1 gets a render test. The layout is checked by measuring a static copy of the page in headless Chrome at 440, 600, 700, 960 and 1280px (overlaps between title text and buttons, lines per date, count, button and bar item), before and after the CSS change, and then by the user in Chrome beside DevTools. The measuring script stays out of the repository.

**Consequences.** The measurement is evidence for this change, not a regression guard. A later change that breaks the layout is caught only by eye.

**Alternatives.** Adding a browser test runner: a new dependency and CI cost for one layout.
