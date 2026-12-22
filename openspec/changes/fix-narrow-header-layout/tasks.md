# Tasks

## 1. Group header

- [x] 1.1 Wrap the group buttons. In `renderGroup` (`src/list/render.ts`), append the Rename, Keep, New window, Restore and Delete buttons to a `div.group-actions` and append that div after the title. Add a test in `src/list/render.test.ts` that each `.group-head` has exactly two children, `.group-title` and `.group-actions`, and that `.group-actions` holds the five buttons in that order.
  - tdd: yes — the wrapper is DOM structure jsdom can see.
  - Acceptance: the new test passes; every existing render test passes unchanged.
  - Verify: `npx vitest run src/list/render.test.ts`.
  - red: `npx vitest run src/list/render.test.ts` → `AssertionError: expected [ 'group-title', …(5) ] to deeply equal [ 'group-title', 'group-actions' ]`
  - verified: 32 of 32 render tests pass.
- [ ] 1.2 Let the group header wrap. In `src/list/list.css`: `.group-head` gets `flex-wrap: wrap`; `.group-title` and `.group-rename` get `flex: 1 1 15rem`; `.group-actions` is a wrapping flex row with an 8px gap; `.group-date`, `.group-count` and `.action` get `white-space: nowrap`.
  - tdd: no — jsdom does no layout; checked by measurement in 3.1.
  - Acceptance: at 440px no title text overlaps a button and the date and every button sit on one line; at 960px and 1280px the header is 49px high, as before.
  - Verify: the headless Chrome measurement in 3.1.

## 2. Page header

- [ ] 2.1 Let the page header wrap. In `list.html`, put the filter, Import / export and Restore all in a `div.bar-actions`. In `src/list/list.css`: `.bar` gets `flex-wrap: wrap` and an 8px row gap; `.bar-actions` is a wrapping flex row with the bar's 16px column gap and baseline alignment; `.nav-link` and `#restore-all` get `white-space: nowrap`.
  - tdd: no — markup and layout only; no script reads the bar's structure (`list.ts` finds its controls by id).
  - Acceptance: at 440px the summary, Import / export and Restore all each sit on one line and nothing overlaps; at 960px and 1280px the bar is 59px high, as before.
  - Verify: the headless Chrome measurement in 3.1.

## 3. Checks

- [ ] 3.1 Integration gate. Run `npm run typecheck`, `npm test` and `npm run package`, and the headless Chrome measurement of a static copy of the list page at 440, 600, 700, 960 and 1280px.
  - tdd: no — runs existing checks.
  - Acceptance: all three commands pass; the measurement reports no problem at any width, where before the change it reported overlaps at 440px and broken lines at 440, 600 and 700px.
  - Verify: the commands' exit codes and the measurement output, recorded here.
- [ ] 3.2 Manual check in Chrome. Load the unpacked `dist/` build, open the list beside DevTools at about 440px wide, then in a wide window.
  - tdd: no — needs a person looking at Chrome.
  - Acceptance: the user confirms that at 440px nothing overlaps, the buttons sit on their own line and the date reads on one line, and that the wide layout looks as before.
  - Verify: the user's answer, recorded here.

## Workflow follow-up

- Open the pull request, verify CI green against the head SHA, archive the change with `openspec archive fix-narrow-header-layout --skip-specs` (no delta, so `openspec validate` reports none), verify the apply, merge only on explicit request.
