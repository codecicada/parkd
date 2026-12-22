# Tasks

## 1. The shortcut

- [x] 1.1 Add `test/manifest.test.ts` that reads `public/manifest.json` and checks `commands._execute_action.suggested_key.default` is `Alt+Shift+Period`, and that every suggested key has `Ctrl` or `Alt` (not both), optional `Shift`, and one allowed key; verify with `npx vitest run test/manifest.test.ts`
  - tdd: yes — the manifest entry does not exist yet, so the test fails first
  - red: `npx vitest run test/manifest.test.ts` → `AssertionError: expected undefined to be 'Alt+Shift+P' // Object.is equality`
  - red (key moved to Alt+Shift+Period after Alt+Shift+P clashed with Chrome's tab-group menu): `npx vitest run test/manifest.test.ts` → `AssertionError: expected 'Alt+Shift+P' to be 'Alt+Shift+Period' // Object.is equality`
  - Accept: the test fails while the manifest has no `commands`; a key such as `Ctrl+Alt+P` or `alt+shift+p` is rejected by the same check ("Suggested key")
- [x] 1.2 Add `"commands": { "_execute_action": { "suggested_key": { "default": "Alt+Shift+Period" } } }` to `public/manifest.json`; verify with `npx vitest run test/manifest.test.ts` and `npm run build`
  - tdd: no — the test from 1.1 is its red
  - Accept: the manifest test passes; `dist/manifest.json` carries the command; `permissions` is unchanged
- [x] 1.3 Name the shortcut in the "Save" line of `README.md` and in the toolbar paragraph of `store/listing.md`, with `chrome://extensions/shortcuts` as the place to change or set it; verify by reading both against the spec
  - tdd: no — documentation
  - Accept: both say Alt+Shift+Period parks like a click and where to change it, and nothing more

## 2. Integration

- [x] 2.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-park-shortcut --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
- [x] 2.2 Reload `dist/` unpacked in Chrome, open `chrome://extensions/shortcuts`, then press Alt+Shift+Period in a window, and again with two tabs selected; verify by eye against the spec scenarios
  - tdd: no — manual check; key presses cannot be driven headless
  - Accept: the settings list Alt+Shift+Period for parkd, or it is set there by hand if Chrome did not assign it on reload; the first press parks the window, the second only the selected tabs
  - verified: by the maintainer in Chrome on 2026-12-21; Alt+Shift+P was first found held by Chrome's tab-group menu, and after the switch Alt+Shift+Period showed in the shortcut settings and parked the window and a selection

## Workflow follow-up

- Open the pull request, and archive the change once CI is verified green against the head SHA.
- Verify the archived spec, then merge only when a human asks.
