# Tasks

## 1. Core

- [x] 1.1 Add `TabGroupColor` and `color?: TabGroupColor` to `Group` in `src/core/types.ts`; keep a valid colour and drop any other in `loadState` and `loadUndo` in `src/core/state.ts`; carry `color` in the tab undo record through `reinsertTab` in `src/core/groups.ts` and `findDeleted` in `src/chrome/actions.ts`, with tests in `src/core/state.test.ts`, `src/core/groups.test.ts` and `src/chrome/actions.test.ts`; verify with `npx vitest run src/core src/chrome/actions.test.ts`
  - tdd: yes — `loadState` passes any `color` through and `reinsertTab` drops it today
  - red: AssertionError: expected undefined to be 'blue' // Object.is equality
  - Accept: a stored `color: "blue"` loads; `color: "teal"` or `color: 3` loads with no `color` key and the group kept; deleting the only tab of a blue group and undoing brings it back blue ("Undo keeps the colour")
- [x] 1.2 Add `splitByTabGroup(tabs, info)` to a new `src/core/tab-groups.ts` and `groupId?: number` to `TabInfo`, with tests in `src/core/tab-groups.test.ts`; verify with `npx vitest run src/core/tab-groups.test.ts`
  - tdd: yes — the module does not exist yet
  - red: Error: Cannot find module './tab-groups' imported from src/core/tab-groups.test.ts
  - Accept: tabs in groups 7 ("Work", blue) and 9 ("", red) and loose tabs give, in window order of first appearance, a block named "Work" coloured blue, an unnamed red block, then the loose tabs; a group id missing from `info` counts as loose; a title is cleaned with `cleanName`, so "  Deep   work " names "Deep work" and a blank one names nothing; no loose tabs gives no loose block ("Park tab groups")
- [x] 1.3 Add `keepTabGroups` to `Settings` in `src/core/settings.ts`, `false` unless a stored `true`, and `updateSettings(stored, change)` that changes one choice and keeps the rest, used by the badge box in `src/options/options.ts`, with tests in `src/core/settings.test.ts`; verify with `npx vitest run src/core/settings.test.ts`
  - tdd: yes — `loadSettings` has no such field today
  - red: AssertionError: expected { showBadge: true } to deeply equal { showBadge: true, …(1) }
  - Accept: missing, `null` or `"yes"` give `false`; `true` gives `true`; `showBadge` reads as before; `updateSettings({ showBadge: false }, { keepTabGroups: true })` keeps `showBadge: false` ("Off by default")

## 2. Park and restore

- [x] 2.1 Give the fake Chrome in `test/fake-chrome.ts` a `groupId` on tabs (default `-1`), `tabGroups.get` and `update`, `tabs.group`, and `permissions.contains`, `request` and `remove` over a granted set; make `parkWindow` in `src/chrome/park.ts` split with `splitByTabGroup` when `keepTabGroups` is on and `tabGroups` is granted, with tests in `src/chrome/park.test.ts`; verify with `npx vitest run src/chrome/park.test.ts`
  - tdd: yes — `parkWindow` saves one group today
  - red: AssertionError: expected [ { name: undefined, …(3) } ] to deeply equal [ { name: 'Work', …(3) }, …(2) ]
  - Accept: with the option on and the permission granted, a window with a blue "Work" group, a red unnamed group and a loose tab saves three groups as in "Park tab groups", in that order, and closes every parked tab; with the option off, or the permission missing, it saves one group ("Off by default", "Park tab groups")
- [x] 2.2 Make `openTabs` and `openInNewWindow` in `src/chrome/actions.ts` return opened tab ids, and regroup a coloured group after `restoreGroup` (current or new window) and each group of `restoreAll` when `tabGroups` is granted, with `chrome.tabs.group` and `chrome.tabGroups.update({ title, color, collapsed: false })`; never in `restoreTab`, with tests in `src/chrome/actions.test.ts`; verify with `npx vitest run src/chrome/actions.test.ts`
  - tdd: yes — restore never groups today
  - red: AssertionError: expected [] to deeply equal [ { title: 'Work', …(4) } ]
  - Accept: restoring a blue "Work" group holding A and B makes one expanded tab group titled "Work", blue, holding both, in the current or the new window; restoring A alone groups nothing; without the permission nothing is grouped and the group leaves the list as before; an unnamed coloured group gets an empty title ("Restore a tab group", "Restore one tab of a tab group", "Permission removed")

## 3. Options page

- [x] 3.1 Add `optional_permissions: ["tabGroups"]` to `public/manifest.json`; in `options.html` and `src/options/options.ts` add a "Keep Chrome tab groups when parking" checkbox that requests the permission from its `change` handler, saves `true` only if granted and unticks otherwise, and on untick saves `false` and removes the permission; save through `updateSettings`; verify with `npm run typecheck`, `npm run package`, and that `dist/manifest.json` names `tabGroups` only under `optional_permissions`
  - tdd: no — page wiring with no test harness; checked in Chrome in 4.2
  - Accept: `permissions` stays `["tabs", "storage"]`; ticking one box does not change the other ("Turn the option on", "Refuse the permission")
  - verified: typecheck and package exit 0; `dist/manifest.json` has `permissions` `["tabs","storage"]` and `optional_permissions` `["tabGroups"]`; `dist/options.html` holds the `keep-tab-groups` box
- [x] 3.2 Describe the option and the optional `tabGroups` permission in `README.md`, `store/listing.md` and `PRIVACY.md`, including their permission tables; verify by reading each against the spec
  - tdd: no — documentation
  - Accept: each says the option is off by default, asks for `tabGroups` only when turned on, and what the permission is used for
  - verified: README feature bullet and permission row, store description, permission bullet and justification row, and the privacy policy's stored options and permission bullet each say it is off by default, asked for only when turned on, and used to read and set a tab group's name and colour

## 4. Integration

- [x] 4.1 Run `npm run typecheck`, `npm test`, `npm run package` and `openspec validate keep-tab-groups --strict`; verify every command exits 0
  - tdd: no — integration check
  - Accept: all four pass on the final tree
  - verified: typecheck 0, 247 tests passed, package 0, validate passed; `dist/manifest.json` keeps `permissions` `["tabs","storage"]` with `optional_permissions` `["tabGroups"]`, and the module worker `dist/background.js` imports the `tab-groups` chunk
- [x] 4.2 Reload `dist/` unpacked in Chrome: park a window with tab groups while the option is off; tick it and decline, then tick it and accept; park a window with two tab groups and a loose tab; restore each group, one in a new window; restore one tab of a coloured group; remove the permission in `chrome://extensions` and restore a coloured group; delete a coloured group's last tab and undo; verify by eye against the spec scenarios
  - tdd: no — needs a real browser
  - Accept: each step matches its scenario
  - verified: the user ran each Chrome step on 2026-12-22 (option off, deny then allow, park with two tab groups and a loose tab, restore in the current and a new window, restore one tab, permission removed, undo) and reported it passed
