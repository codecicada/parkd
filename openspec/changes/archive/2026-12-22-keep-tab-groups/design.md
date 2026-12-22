# Design

Motivation: see proposal.md. Behavior: see specs/tab-parking/spec.md. Builds on the `add-tab-parking`, `add-group-names`, `add-restore-new-window` and `add-badge-count` designs. Each decision below is a short ADR.

Seam: `parkWindow` in `src/chrome/park.ts` and the restore cases of `apply` in `src/chrome/actions.ts`, with the `Group` type in `src/core/types.ts` and the settings in `src/core/settings.ts`.

## 1. Colour is an optional field on the group

**Context.** A parkd group already has an optional `name`, which a tab group's title fills. Only the colour is new. `loadState` empties the list on any version but 1.

**Decision.** Needed by "Park tab groups" and "Undo keeps the colour": `Group` gets `color?: TabGroupColor`, a union of Chrome's nine colours (`grey`, `blue`, `red`, `yellow`, `green`, `pink`, `purple`, `cyan`, `orange`). `loadState` keeps a valid colour and drops any other value without dropping the group. The tab undo record's group carries `color`, and `reinsertTab` puts it back. A group with a colour is one that came from a tab group.

**Consequences.**
- Stored data stays `version: 1`; lists saved before this change load with no colours.
- Export writes names as today and no colour, so an imported group restores ungrouped.

**Alternatives.** A separate `tabGroup: { title, color }` object: a second name field next to `name`.

## 2. A pure split of parked tabs by tab group

**Context.** `parkWindow` builds one group from every parkable tab. Chrome reports each tab's `groupId`, `-1` for none; the title and colour come from `chrome.tabGroups.get`.

**Decision.** A new module, needed by "Park tab groups": `splitByTabGroup(tabs, info)` in `src/core/tab-groups.ts` takes the tabs to park and a map from group id to `{ title, color }`, and returns blocks in the order each first appears in the window: one per tab group, named after a non-empty title and coloured, then one block of loose tabs. `TabInfo` gains `groupId?: number`. `parkWindow` uses it only when the option is on and `chrome.permissions.contains({ permissions: ["tabGroups"] })` holds; it builds a group per block with one `createdAt`, stores them in one write, and closes the tabs as before. A tab group whose `get` fails is parked as loose tabs.

**Consequences.**
- "Off by default" holds: with the option off, `parkWindow` is unchanged.
- Groups from one park share a save time, and the list keeps their window order, since `sortedGroups` sorts stably.
- Parking selected tabs splits the same way.

**Alternatives.** Splitting inside `parkWindow`: the ordering rules would only be testable through the fake.

## 3. Restore regroups a coloured group

**Context.** `openTabs` and `openInNewWindow` return, per tab, whether it opened; `removeOpened` then updates the list. `chrome.tabs.group` needs no permission, but titling and colouring with `chrome.tabGroups.update` need `tabGroups`.

**Decision.** Needed by "Restore a tab group", "Restore one tab of a tab group" and "Permission removed": `openTabs` and `openInNewWindow` return the opened tab's id, or `undefined`, per tab; the opened flags are derived from it. After `restoreGroup` (current or new window) or each group of `restoreAll` opens, a group with a `color` is regrouped when `tabGroups` is granted: `chrome.tabs.group({ tabIds, createProperties: { windowId } })`, then `chrome.tabGroups.update(id, { title: name ?? "", color, collapsed: false })`. A failure there is logged and the tabs stay open. `restoreTab` never groups.

**Consequences.**
- The list changes exactly as before; grouping happens after the tabs are open and never decides what leaves the list.
- Without the permission, a coloured group opens ungrouped, so revoking it in `chrome://extensions` is safe.
- A kept group is regrouped on every restore.

**Alternatives.** Grouping without the permission and leaving title and colour unset: an unnamed grey group, which reads as a bug.

## 4. The option asks for the permission

**Context.** As a required permission, `tabGroups` shows "View and manage your tab groups" at install, and Chrome disables an extension whose update adds a warning until the user accepts it. The options page from `add-badge-count` holds one checkbox and writes `{ showBadge }` over the whole settings object.

**Decision.** Needed by "Off by default", "Turn the option on" and "Refuse the permission": `optional_permissions: ["tabGroups"]` in the manifest. `Settings` gains `keepTabGroups`, `false` unless a stored `true`. A second checkbox, "Keep Chrome tab groups when parking", calls `chrome.permissions.request` straight from its `change` handler, as the user gesture requires, saves `true` only if granted and unticks otherwise. Unticking saves `false` and calls `chrome.permissions.remove`. Both boxes write by reading the stored settings and changing one field, so neither erases the other.

**Consequences.**
- No install warning and no disabled extension on update.
- The setting and the grant can disagree, for example after a revoke; park and restore check both.

**Alternatives.** A required permission: the warning and the disabled update above. Asking at park time: a prompt in the middle of parking, from a toolbar click.
