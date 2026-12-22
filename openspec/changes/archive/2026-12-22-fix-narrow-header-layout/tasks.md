# Tasks

## 1. Group header

- [x] 1.1 Wrap the group buttons. In `renderGroup` (`src/list/render.ts`), append the Rename, Keep, New window, Restore and Delete buttons to a `div.group-actions` and append that div after the title. Add a test in `src/list/render.test.ts` that each `.group-head` has exactly two children, `.group-title` and `.group-actions`, and that `.group-actions` holds the five buttons in that order.
  - tdd: yes — the wrapper is DOM structure jsdom can see.
  - Acceptance: the new test passes; every existing render test passes unchanged.
  - Verify: `npx vitest run src/list/render.test.ts`.
  - red: `npx vitest run src/list/render.test.ts` → `AssertionError: expected [ 'group-title', …(5) ] to deeply equal [ 'group-title', 'group-actions' ]`
  - verified: 32 of 32 render tests pass.
- [x] 1.2 Let the group header wrap. In `src/list/list.css`: `.group-head` gets `flex-wrap: wrap`; `.group-title` and `.group-rename` get `flex: 1 1 15rem`; `.group-actions` is a wrapping flex row with an 8px gap; `.group-date`, `.group-count` and `.action` get `white-space: nowrap`.
  - tdd: no — jsdom does no layout; checked by measurement in 3.1.
  - Acceptance: at 440px no title text overlaps a button and the date and every button sit on one line; at 960px and 1280px the header is 49px high, as before.
  - Verify: the headless Chrome measurement in 3.1.
  - verified: at 440px no overlap and one line each; head 114px (title line, then the buttons on two lines). At 960px and 1280px the head is 49px and every title and button keeps its position and width.

## 2. Page header

- [x] 2.1 Let the page header wrap. In `list.html`, put the filter, Import / export and Restore all in a `div.bar-actions`. In `src/list/list.css`: `.bar` gets `flex-wrap: wrap` and an 8px row gap; `.bar-actions` is a wrapping flex row with the bar's 16px column gap and baseline alignment; `.nav-link` and `#restore-all` get `white-space: nowrap`. The summary takes `flex: 1 1 auto` and `.bar-actions` grows and aligns right, so the controls move below the summary instead of squeezing it; the filter takes `flex: 1 1 8rem` up to 220px, so Restore all fits beside it at 440px.
  - tdd: no — markup and layout only; no script reads the bar's structure (`list.ts` finds its controls by id).
  - Acceptance: at 440px the summary, Import / export and Restore all each sit on one line and nothing overlaps; at 960px and 1280px the bar is 59px high, as before.
  - Verify: the headless Chrome measurement in 3.1.
  - verified: at 440px `parkd` and the summary on line one, the filter, Import / export and Restore all on line two (bar 93px), no overlap, no horizontal scroll (before: 519px of content in 440px). At 960px and 1280px the bar is 59px and `parkd`, the filter and the link keep their positions and the filter its 220px; only the summary's empty box is narrower.

## 3. Checks

- [x] 3.1 Integration gate. Run `npm run typecheck`, `npm test` and `npm run package`, and the headless Chrome measurement of a static copy of the list page at 440, 600, 700, 960 and 1280px.
  - tdd: no — runs existing checks.
  - Acceptance: all three commands pass; the measurement reports no problem at any width, where before the change it reported overlaps at 440px and broken lines at 440, 600 and 700px.
  - Verify: the commands' exit codes and the measurement output, recorded here.
  - verified: `npm run typecheck` exit 0; `npm test` 18 files, 248 tests pass; `npm run package` exit 0, `parkd-0.1.0.zip: 16 files`, `dist/list.html` holds `.bar-actions`. Measurement before: overlaps and broken lines at 440px (date on 5 lines over Rename), broken lines at 600px and 700px, none at 960px and 1280px. After: no problem at 440, 600, 700, 960 or 1280px.
  - verified again after merging `origin/main` at `a96e810` (add-favicons): `npm run typecheck` exit 0; `npm test` 19 files, 250 tests pass; `npm run package` exit 0, 16 files; the measurement, with a favicon in each row, reports no problem and no horizontal scroll at any of the five widths, and the same header heights as before the merge.
- [x] 3.2 Manual check in Chrome. Load the unpacked `dist/` build, open the list beside DevTools at about 440px wide, then in a wide window.
  - tdd: no — needs a person looking at Chrome.
  - Acceptance: the user confirms that at 440px nothing overlaps, the buttons sit on their own line and the date reads on one line, and that the wide layout looks as before.
  - Verify: the user's answer, recorded here.
  - verified: the user checked the `dist/` build of `6a5470e` (main at `a96e810` merged in) in Chrome, narrow beside DevTools and wide, and answered "It passed".

## Workflow follow-up

- Open the pull request, verify CI green against the head SHA, archive the change with `openspec archive fix-narrow-header-layout --skip-specs` (no delta, so `openspec validate` reports none), verify the apply, merge only on explicit request.
