# Proposal

- A "Park this tab" item in the parkd icon's right-click menu parks the current tab alone.
- Today parkd cannot park one tab: with one tab selected, it parks the whole window.
- Adds `contextMenus`, which shows no install warning.

## Why

Parking one tab means losing it or parking the whole window.

## What Changes

- The icon menu gains "Park this tab".
- The tab becomes a new group of one; the others stay open.

## Non-goals

- Items in the page or tab strip menus.
- Adding to an existing group.
- Parking a link without opening it.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `tab-parking`: park one tab from the icon menu.

## Impact

Background worker only. Adds `contextMenus`, needed to add a menu item; Chrome lists no warning for it, so updating shows no prompt.
