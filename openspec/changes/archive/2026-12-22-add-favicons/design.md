# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking` design. Each decision below is a short ADR.

Seam: `renderGroup` in `src/list/render.ts`, which builds each tab row, and a new `src/list/favicon.ts`.

## 1. Icons from Chrome's `_favicon` endpoint

**Context.** Chrome serves its cached site icons to an extension at `chrome-extension://<id>/_favicon/?pageUrl=<url>&size=<px>` once the extension holds the `favicon` permission. The alternative source, a tab's `favIconUrl` saved at park time, points at the website itself, so showing it would be a network request, which the local-only rule forbids.

**Decision.** Needed by "Site icon" and "No network request": a pure `faviconUrl(pageUrl, base)` in `src/list/favicon.ts` returns `base` with `pageUrl` and `size=16` set as query parameters, `base` being `chrome.runtime.getURL("/_favicon/")`. Nothing is stored.

**Consequences.**
- The image loads from parkd's own origin, so the page's default content security policy already allows it and no `web_accessible_resources` entry is needed.
- That Chrome answers from its local cache and never fetches is not stated in Chrome's documentation; the manual check in Chrome confirms it on the Network panel before the change ships.
- Stored data and export do not change.

**Alternatives.** Saving `favIconUrl` at park time: a remote request on every list render. Saving icons as data URLs at park time: fetching them is a network request too, and it grows storage.

## 2. A decorative image in the row

**Context.** A row holds the drag handle behaviour, the title link that restores on click, and the remove button. The filter matches title and URL text.

**Decision.** Needed by "Site icon" and "No cached icon": `renderGroup` puts an `<img class="favicon">` before the `.tab-link`, with `alt=""`, `width` and `height` 16, `draggable="false"` and `loading="lazy"`. A tab with no cached icon shows whatever Chrome returns for it, expected to be its default icon; the manual check confirms it. `list.css` keeps the icon from shrinking and spaces it from the title.

**Consequences.**
- Screen readers still read only the title; the link stays the row's one focus stop.
- Dragging, restore on click, Alt+Up / Alt+Down and filtering do not change.
- A long list loads icons as rows scroll into view.

**Alternatives.** A parkd placeholder on `error`: only worth adding if the manual check finds that Chrome answers a missing icon with an error rather than its default icon.

## 3. The `favicon` permission is required

**Context.** Chrome's guide says the `favicon` warning, "Read the icons of the websites you visit", is not shown when a permission that supersedes it, such as `tabs`, is held. parkd holds `tabs`.

**Decision.** Needed by "Site icon": add `favicon` to `permissions` in `public/manifest.json`.

**Consequences.**
- No new install warning, so an update does not disable parkd; the manual check confirms it.
- No setting: icons always show.

**Alternatives.** An optional permission behind an option, as for tab groups: a setting and a prompt against a warning that does not appear.
