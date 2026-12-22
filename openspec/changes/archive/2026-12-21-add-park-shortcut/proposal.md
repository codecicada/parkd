# Proposal

- Alt+Shift+Period parks, exactly as a toolbar click does.
- Users can change or set the key in Chrome's own shortcut settings.
- No new Chrome permission.

## Why

Parking, the core action, takes a mouse trip to the toolbar.

## What Changes

- The manifest suggests Alt+Shift+Period for the toolbar action.
- The shortcut parks the window, or only the selected tabs when two or more are selected.
- README and store text name the shortcut and where to change it.

## Non-goals

- Other shortcuts, such as restoring from the keyboard.
- A settings screen in parkd for the key.
- Checking at install whether Chrome assigned the key.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: adds parking from the keyboard.

## Impact

Manifest, a manifest test, README and store texts. The `commands` manifest key needs no permission.
