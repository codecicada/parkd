# add-badge-count

## Why

Parked tabs are out of sight, so they are easy to forget. A count on the toolbar icon
shows at a glance how many are waiting.

## What

- The background sets `chrome.action.setBadgeText` to the number of parked tabs, and
  clears it when the list is empty.
- It updates on start-up and on `chrome.storage.onChanged` for the `parkd` key, in
  `src/background.ts`. The count logic is a pure function with a unit test.
- Above 999 the badge shows `999+`.
- Spec: ADD `Show the parked count` to `tab-parking`.
- Permissions: none.

## Open questions

- Some users dislike badges. Is a count worth a setting to hide it? The rule says no
  setting without need: ship it without one and see.
- Badge colour: neutral grey, or the icon's colour?
