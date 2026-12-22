# add-park-shortcut

## Why

Parking is the core action and it takes a mouse trip to the toolbar. A keyboard
shortcut makes it one keystroke.

## What

- Add `commands` to `public/manifest.json` with `_execute_action` and a suggested key,
  for example `Alt+Shift+P`. Chrome fires `action.onClicked` for it, so the existing
  listener in `src/background.ts` runs unchanged.
- With `add-park-selected-tabs` merged first, the shortcut parks the selection too.
- README: name the shortcut and point to `chrome://extensions/shortcuts` to change it.
- Spec: ADD `Park from the keyboard` to `tab-parking`.
- Permissions: none. `commands` is a manifest key with no install warning.

## Open questions

- Which default key is free in Chrome on Windows, macOS and Linux? Check for clashes
  before picking.
- The test: manifest test that the command exists; the key press itself cannot be driven
  headless.
