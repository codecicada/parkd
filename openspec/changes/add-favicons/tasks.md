# Tasks

## 1. Icon address

- [x] 1.1 Add `faviconUrl(pageUrl, base)` to a new `src/list/favicon.ts`, with tests in `src/list/favicon.test.ts`; verify with `npx vitest run src/list/favicon.test.ts`
  - tdd: yes — the module does not exist yet
  - red: Error: Cannot find module './favicon' imported from src/list/favicon.test.ts
  - Accept: `faviconUrl("https://a.test/x?y=1&z=2", "chrome-extension://id/_favicon/")` gives `chrome-extension://id/_favicon/?pageUrl=https%3A%2F%2Fa.test%2Fx%3Fy%3D1%26z%3D2&size=16`, the page URL kept whole ("Site icon", "No network request")

## 2. List page

- [x] 2.1 In `renderGroup` in `src/list/render.ts`, put an `<img class="favicon">` before each `.tab-link`, its `src` from `faviconUrl(tab.url, chrome.runtime.getURL("/_favicon/"))`, with `alt=""`, `width` and `height` 16, `draggable="false"` and `loading="lazy"`; style it in `src/list/list.css`; with tests in `src/list/render.test.ts`; verify with `npx vitest run src/list`
  - tdd: yes — rows have no image today
  - red: AssertionError: expected [ 'tab-link', 'tab-link' ] to deeply equal [ 'favicon', 'favicon' ]
  - Accept: each tab row's first child before the link is an image whose `src` names that tab's URL and `size=16`, with an empty `alt` and `draggable="false"`; the link text, title attribute and restore on click are unchanged ("Site icon", "No cached icon")
- [x] 2.2 Add `favicon` to `permissions` in `public/manifest.json`; verify with `npm run package` and that `dist/manifest.json` has `permissions` `["tabs", "storage", "favicon"]`
  - tdd: no — manifest entry; its effect is checked in Chrome in 3.2
  - Accept: the built manifest names `favicon` and no `web_accessible_resources`
  - verified: package exits 0; `dist/manifest.json` has `permissions` `["tabs","storage","favicon"]`, `optional_permissions` `["tabGroups"]` and no `web_accessible_resources`
- [x] 2.3 Describe the icons and the `favicon` permission in `README.md`, `store/listing.md` and `PRIVACY.md`, including their permission tables and the store's justification; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each says the icons come from Chrome's local cache, that parkd stores no icon and makes no request, and why `favicon` is needed
  - verified: README's Icons bullet and `favicon` row, the store's description bullet, permission count and justification row, and the privacy policy's `favicon` bullet each name Chrome's icon cache, say parkd stores no icon and asks no website for one, and say what `favicon` is for

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate add-favicons --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
  - verified: typecheck 0, 249 tests passed, package 0, validate passed; `dist/manifest.json` has `permissions` `["tabs","storage","favicon"]` and the list page bundle builds the `_favicon` address
- [x] 3.2 In Chrome, update the installed parkd by reloading `dist/` unpacked over it, then open the list page with DevTools' Network panel open: check the icons of parked tabs, import a URL of a site never visited and check its row, and check the Network panel and the extension's state; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - Accept: parked tabs show their site icons; the never-visited tab shows Chrome's fallback icon; the Network panel lists no request outside parkd's own origin; parkd stays enabled with no new permission prompt
  - verified: on 2026-12-22 the user reloaded `dist/` over the installed parkd and reported it passed; screenshots show 11 parked tabs with their site icons, the imported `https://never-visited-example.test/` with Chrome's globe icon, and the Network panel (All) listing 18 requests, every one under the extension's own origin: `list.html`, its scripts and stylesheet, 13 `_favicon/?pageUrl=…` images and `48.png`
