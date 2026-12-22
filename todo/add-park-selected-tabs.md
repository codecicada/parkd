# add-park-selected-tabs

## Why

Sometimes only some tabs of a window should be parked. Today the choice is all or
nothing, so users move tabs to a new window first. Chrome already lets users select
several tabs with Ctrl- or Shift-click.

## What

- When the user has two or more tabs highlighted in the window, the toolbar click parks
  only those tabs. With one or no tab selected, it parks the whole window as today.
- `parkWindow` in `src/chrome/park.ts` queries `{ windowId, highlighted: true }` first.
  Pinned and internal tabs are still skipped by `isParkable`.
- The list page opens or focuses as today. The unselected tabs stay open.
- Spec: MODIFY `Park a window from the toolbar` in `tab-parking`.
- Permissions: none. `tabs` already covers `highlighted`.

## Open questions

- Should the toolbar title change ("Park selected tabs") when several tabs are selected?
  That needs a `tabs.onHighlighted` listener; it may not be worth it.
- Is the list tab itself ever highlighted with others, and is it always excluded?
