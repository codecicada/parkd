# parkd

Park your tabs. Come back later.

parkd is a Chrome extension that saves every open tab in a window to a list, closes them,
and lets you restore them when you need them again. Nothing more.

## Install

Get parkd from the
[Chrome Web Store](https://chromewebstore.google.com/detail/parkd/flhndmklpddhnhlnoepaaelgmkoejeme).

## What it does

- **Save** — one click parks all tabs of the current window as a dated group. Select two or
  more tabs first (Shift-click, or Ctrl-click; ⌘-click on a Mac) to park only those.
  **Alt+Shift+Period** (Option+Shift+Period on a Mac) does the same as the click; change or
  set it at `chrome://extensions/shortcuts`.
- **Park one tab** — right-click the parkd icon and choose **Park this tab** to park only the
  current tab as a group of its own; the window's other tabs stay open.
- **Count** — the toolbar icon shows how many tabs are parked. Turn it off in parkd's
  **Options** (right-click the icon).
- **Tab groups** — turn on **Keep Chrome tab groups when parking** in the **Options** to park
  each Chrome tab group as its own group, with its name and colour, and get it back as a tab
  group when you restore it. Off by default; Chrome asks for the tab groups permission when
  you turn it on.
- **Restore** — reopen one tab, one group, or everything.
- **New window** — open a group in a new window of its own, apart from the tabs already open.
- **Icons** — each parked tab shows its site's icon, taken from Chrome's own icon cache; parkd
  stores no icon and asks no website for one.
- **Filter** — type in the search field (or press `/`) to show only the tabs whose title, URL or
  group name contains the text; Escape clears it.
- **Rename** — give a group a name, shown before its date; empty the name to clear it.
- **Keep** — a kept group stays in the list after you restore it, for tabs you open often.
- **Reorder** — drag a tab to a new place or another group, or press Alt+Up / Alt+Down.
- **Undo** — after deleting a tab or a group, press Undo within 5 seconds to put it back.
- **Import / export** — plain text in a simple form, so your list is never locked in.

## Import and export

Open **Import / export** from the list page. Export shows every parked tab as text you can
copy; Import takes the same text back. One tab per line, a blank line between groups, and
a `# name` line first for a named group:

```text
# Reading
https://example.com/ | Example
https://example.org/docs | Docs

https://example.net/
```

A line without ` | title` uses the URL as its title. Only `http`, `https`, `file` and `ftp`
links are imported; other lines are skipped and counted. Imported groups are dated at the
time of import.

## What it does not do

No account, no cloud sync, no analytics, no ads. Your tabs stay in your browser.

## Permissions

| Permission | Why |
|---|---|
| `tabs` | Read the URL and title of the tabs you park, and close and reopen them. |
| `storage` | Keep your parked tabs and your options in the browser's local extension storage, and your latest delete in session storage so it can be undone. |
| `contextMenus` | Add **Park this tab** to the right-click menu of the parkd icon. Chrome shows no warning for it. |
| `favicon` | Show each parked tab's site icon from Chrome's own icon cache. Chrome shows no extra warning for it, since `tabs` already covers it. |
| `tabGroups` (optional) | Asked for only when you turn on keeping tab groups: read a tab group's name and colour when you park, and set them again when you restore. Turning the option off gives it back. |

No host permissions. parkd never reads page content and never makes a network request.
See the [privacy policy](PRIVACY.md).

## Build and load locally

Needs Node 24 (see `.nvmrc`).

```sh
npm ci
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and
pick the `dist/` folder. After a rebuild, click the reload icon on the parkd card.

`npm test` runs the unit tests, `npm run typecheck` the type checks.
`npm run package` builds and writes `parkd-<version>.zip`, the file the Chrome Web Store takes.

## License

[MIT](LICENSE)
