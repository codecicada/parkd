# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking` and `add-park-selected-tabs` designs. Each decision below is a short ADR.

Seam: the toolbar action, `action` in `public/manifest.json` and its `action.onClicked` listener in `src/background.ts`.

## 1. The shortcut is the action's own command

**Context.** Chrome reserves the `_execute_action` command for an extension's toolbar action. It dispatches no `commands.onCommand` event, and with no popup it triggers the action as a click does. parkd's action has no popup, and `action.onClicked` already parks the window or its selection.

**Decision.** Add `"commands": { "_execute_action": { "suggested_key": { "default": "Alt+Shift+Period" } } }` to `public/manifest.json`. No code in `src/` changes.

**Consequences.**
- "Shortcut parks the window" and "Shortcut parks the selection" hold by construction: the key press reaches the same listener as a click.
- `commands` is a manifest key, not a permission, so there is no install warning.
- Chrome uses the suggestion only when nothing else holds the key, and its docs do not say whether an update that adds the command assigns it. The README points users to `chrome://extensions/shortcuts` either way.

**Alternatives.** Alt+Shift+P, the first choice: in a manual check Chrome kept it for its tab-group menu, which also takes Alt+Shift+C and Alt+Shift+W, so the suggestion was left unassigned. Alt+Shift with a letter is Chrome's tab-group space; Period is outside it. A named command handled in `commands.onCommand`: a second entry point that calls `parkWindow` itself, and needs the current window looked up. An install-time `commands.getAll` check that warns when the key is unassigned: code for a case the README already covers.

## 2. A manifest test guards the key

**Context.** A suggested key with a wrong modifier set or a miscased key name is a manifest error that stops the extension from installing, and nothing headless can press the key.

**Decision.** A new `test/manifest.test.ts`, needed by "Suggested key", reads `public/manifest.json` and checks that `_execute_action` suggests `Alt+Shift+Period` by default, and that every suggested key holds `Ctrl` or `Alt` but not both, optionally `Shift`, and one key from Chrome's allowed list.

**Consequences.** A typo fails `npm test` and CI instead of the install. The key press itself is a manual check.

**Alternatives.** Check the manifest by eye: the failure would only show when someone loads the extension.
