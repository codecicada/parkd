# Chrome Web Store listing

Text for each field of the store dashboard. Keep it in step with the README and
`public/manifest.json`; change it here first, then paste.

## Store listing tab

**Name**

parkd

**Short description** (from `manifest.json`, at most 132 characters)

Park your tabs. Come back later.

**Detailed description**

```text
parkd saves every tab of a window to a list, closes them, and gives them back when you need them.

Click the parkd button: the tabs of the current window are parked as one dated group, and the window is free again. Select two or more tabs first (Shift-click, or Ctrl-click; ⌘-click on a Mac) to park only those. Alt+Shift+Period (Option+Shift+Period on a Mac) does the same from the keyboard; change it at chrome://extensions/shortcuts. Right-click the parkd icon and choose "Park this tab" to park only the current tab, leaving the rest of the window open. The toolbar icon shows how many tabs are parked; turn the count off in the options. Turn on "Keep Chrome tab groups when parking" in the options to park each tab group as its own group, with its name and colour, and get it back as a tab group when you restore it. It is off by default.

From the list you can:
• Restore one tab, one group, or everything.
• Open a group in a new window of its own.
• Filter the list by title, URL or group name to find a tab fast.
• Spot a tab at a glance by its site icon, read from Chrome's own icon cache.
• Rename a group so a long list is easy to scan.
• Keep a group you open often: it stays in the list after you restore it.
• Drag a tab to a new place or into another group, or move it with Alt+Up / Alt+Down.
• Remove a tab or a group you no longer need, and undo it within 5 seconds.

Import / export turns your list into plain text, one "URL | title" per line, with a blank line between groups and a "# name" line first for a named group. Copy it out to keep a backup or move to another browser; paste the same text back in to import it. Lists in that common format from other tab savers import too.

parkd stays small on purpose:
• No account, no sync, no analytics, no ads.
• No network requests. Your list lives in your browser's local storage.
• Four permissions: tabs, storage, favicon for the site icons, and contextMenus for "Park this tab". Tab groups is asked for only if you turn that option on.

parkd is open source under the MIT license: https://github.com/codecicada/parkd
```

**Category**

Productivity → Workflow & Planning

**Language**

English

**Graphics**

- Store icon: `public/icons/128.png`
- Screenshots (1280×800): `store/screenshots/list.png`, `store/screenshots/transfer.png`
- Small promo tile (440×280): `store/promo-small.png`

**Homepage URL**

https://github.com/codecicada/parkd

**Support URL**

https://github.com/codecicada/parkd/issues

## Privacy practices tab

**Single purpose**

parkd saves the open tabs of a window to a local list and restores them later.

**Permission justification**

| Permission | Justification |
|---|---|
| `tabs` | Reads the URL and title of each tab in the window the user parks, closes those tabs, and opens them again when the user restores them. |
| `storage` | Keeps the list of parked tabs, and the user's two options (show the count on the toolbar icon, keep Chrome tab groups), in `chrome.storage.local` on the user's device so it survives a browser restart, and the latest deleted tab or group in `chrome.storage.session` so the user can undo the delete. |
| `contextMenus` | Adds one item, "Park this tab", to the right-click menu of the extension's toolbar icon. Choosing it parks the current tab alone. No item is added to page or tab menus. |
| `favicon` | Shows the site icon of each parked tab on the list page, read from Chrome's own icon cache through the extension's `_favicon` address. parkd stores no icon and requests none from a website. |
| `tabGroups` (optional) | Requested only when the user turns on "Keep Chrome tab groups when parking" in the options, and removed when they turn it off. Reads the name and colour of the tab groups in the window the user parks, and sets them on the tabs the user restores. |

**Remote code**

No, I am not using remote code. All JavaScript ships in the package.

**Data usage**

parkd handles the URL and title of the tabs a user parks. They stay in local extension
storage, and the latest deleted tab or group in session storage until the next delete,
an undo or the browser closing. Nothing is ever sent off the device. The form asks which data types are
collected; declaring **Web history** is the cautious answer, since parkd keeps a list of
visited addresses, even though nothing leaves the browser. Leave every other type
unchecked.

Certify all three statements:

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

**Privacy policy URL**

https://github.com/codecicada/parkd/blob/main/PRIVACY.md
