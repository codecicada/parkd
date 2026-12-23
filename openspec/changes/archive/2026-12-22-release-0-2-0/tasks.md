# Tasks

## 1. Version

- [x] 1.1 Set the version to 0.2.0 in `package.json`, the two root entries of `package-lock.json` (its top-level `version` and `packages[""].version`, no dependency entry) and `public/manifest.json`; add a `## [0.2.0] - 2026-12-23` entry to `CHANGELOG.md` listing what changed since 0.1.0 under Added and Fixed, with the permissions 0.2.0 adds, and date the 0.1.0 entry `2026-10-29`; verify with `npx vitest run test/release.test.ts`, after first watching it fail with only the version files bumped
  - tdd: no — no new behavior; the existing version check in `test/release.test.ts` is the guard, and it is seen failing before the changelog entry lands
  - verified: with only the version files at 0.2.0, `npx vitest run test/release.test.ts` failed: AssertionError: expected 'CHANGELOG.md\'s newest entry is 0.1.0…' to be undefined; with the 0.2.0 entry it passes 7 of 7; `package-lock.json` changes only its two root version lines
  - Accept: `package.json`, `package-lock.json`'s root entries and `public/manifest.json` say 0.2.0 and nothing else in the lockfile changes; the newest changelog entry is 0.2.0 and names undo, parking selected tabs, the shortcut, group names, Keep, New window, the filter, the count and its option, keeping Chrome tab groups, site icons and Park this tab, and the narrow header fix; it says `favicon` and `contextMenus` are added and `tabGroups` is optional; 0.1.0 reads `2026-10-29`

## 2. Store material

- [x] 2.1 Retake `store/screenshots/list.png` and `store/screenshots/transfer.png` as `store/README.md` describes: the packaged build loaded unpacked in headless Chrome at 1280×800, light scheme, device scale 1, with sample tabs on `example.com`, `example.org` and `example.net` only, written straight into `chrome.storage.local`; keep the capture script outside the repository; verify with `file store/screenshots/*.png` and by eye
  - tdd: no — images
  - verified: both captured from the 0.2.0 `dist/` in Chrome for Testing 151, headless, 1280×800, light, scale 1, UTC, en-US, scrollbars hidden; `file` reports 1280 x 800 PNG for each; checked by eye: the list shows a named group, a kept group (Keep highlighted) and an unnamed one, Chrome's fallback icons (a fresh profile has no icon cache), the filter field and the Rename, Keep, New window, Restore and Delete buttons; only `example.com`, `example.org` and `example.net` URLs appear
  - Accept: both are 1280×800 PNGs; the list shows named and unnamed groups, a kept group, site icons or Chrome's fallback icons, the filter field and the group buttons; no real browsing data appears
- [x] 2.2 Read `store/listing.md` and `store/README.md` against the 0.2.0 features and fix anything stale, such as the screenshot captions or the description; verify by reading both against `CHANGELOG.md`
  - tdd: no — documentation
  - verified: read `store/listing.md` against `CHANGELOG.md` 0.2.0: each feature is described once, the 5-second undo matches `UNDO_SHOWN_MS` in `src/list/undo-bar.ts`, "Four permissions" and the five justification rows match `public/manifest.json` (`tabs`, `storage`, `favicon`, `contextMenus`; `tabGroups` optional); nothing in it needed changing; `store/README.md` gained the launch flags and the fallback-icon note for the next retake; the changelog's undo line now says 5 seconds, as the listing does
  - Accept: the listing describes every 0.2.0 feature once, its permission count and justification rows match `public/manifest.json`, and `store/README.md` still matches how the images were made

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate release-0-2-0 --strict`; check that `parkd-0.2.0.zip` exists, its `manifest.json` says 0.2.0, and it holds only build output; verify every command exits 0
  - tdd: no — integration check
  - verified: on 2026-12-22, `npm run typecheck` 0; `npm test` 258 passed in 20 files; `npm run package` 0; `openspec validate release-0-2-0 --strict` 0; `parkd-0.2.0.zip` holds 16 entries, none a source map, TypeScript file or dotfile; its `manifest.json` says version 0.2.0, `permissions` `["tabs","storage","favicon","contextMenus"]`, `optional_permissions` `["tabGroups"]`
  - Accept: all four pass; the zip's manifest names version 0.2.0 and `permissions` `["tabs","storage","favicon","contextMenus"]` with `optional_permissions` `["tabGroups"]`
- [x] 3.2 In Chrome, load the unzipped `parkd-0.2.0.zip` with Load unpacked and check that `chrome://extensions` shows version 0.2.0 and the list page opens; verify by eye
  - tdd: no — needs a real browser
  - Accept: version 0.2.0 shows and parkd works as before
  - verified: on 2026-12-22 the user loaded the unzipped `parkd-0.2.0.zip` with Load unpacked; `chrome://extensions` shows "parkd 0.2.0"; parking a window of 11 tabs opened the list page with one dated group, each tab with its site icon, the filter field, and the Rename, Keep, New window, Restore and Delete buttons, and the toolbar icon showed the count 11

## Workflow follow-up

- After the merge, and only on the user's go-ahead: tag `v0.2.0` on the merge commit and create a GitHub release with `parkd-0.2.0.zip` attached. Uploading to the Chrome Web Store stays with the user.
