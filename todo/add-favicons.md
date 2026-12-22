# add-favicons

## Why

The list shows text only. A site's icon next to each tab makes the list faster to scan
than reading titles.

## What

- Each tab row in `src/list/render.ts` shows a 16px icon from
  `chrome.runtime.getURL("/_favicon/?pageUrl=<url>&size=16")`, with a plain fallback.
- Icons come from Chrome's local favicon cache. parkd stores nothing new and makes no
  network request.
- Spec: MODIFY `Show parked groups` in `tab-parking`.
- Permissions: ADD `favicon`, to read Chrome's cached favicons.

## Open questions

- Confirm `_favicon` never fetches from the network, so the local-only rule holds.
- Does `favicon` show an install warning?
- Imported tabs never visited have no cached icon: is the fallback good enough?
