# Privacy policy

Effective 28 October 2026. Applies to the parkd Chrome extension.

## In short

parkd keeps your parked tabs in your own browser. It sends nothing anywhere, and nobody,
including the developer, can see what you park.

## What parkd stores

When you park a window, parkd saves, for each tab:

- its address (URL),
- its title,
- the date and time you parked it.

These are kept in Chrome's local extension storage (`chrome.storage.local`) on your
device. parkd does not read the content of any page. The same storage keeps two options:
whether the toolbar icon shows how many tabs are parked, and whether parking keeps Chrome
tab groups (off by default). With that second option on, a group parked from a Chrome tab group also keeps
the tab group's colour.

When you delete a tab or a group from the list page, parkd keeps that one deletion in
Chrome's session storage (`chrome.storage.session`) so you can undo it. Session storage is
held in memory on your device. The deletion stays there until your next delete, until you
undo it, or until Chrome closes, whichever comes first.

## What parkd does not do

- It makes no network request. There is no server.
- It has no account, no sync, no analytics, no crash reporting and no ads.
- It does not sell, share or transfer your data, and does not use it for anything other
  than showing and restoring your parked tabs.

Chrome's own sync does not carry parkd's list: local extension storage stays on the
device where it was written.

## Export and clipboard

Export shows your list as text on a parkd page. Only when you press **Copy** does parkd
put that text on your clipboard. Where you paste it is up to you.

## Permissions

- `tabs`: read the URL and title of the tabs you park, close them, and reopen them.
- `storage`: keep your parked tabs and your options in local extension storage, and your
  latest delete in session storage so it can be undone.
- `contextMenus`: add **Park this tab** to the right-click menu of the parkd icon, to park
  only the current tab.
- `favicon`: show each parked tab's site icon on the list page, read from Chrome's own icon
  cache. parkd stores no icon and asks no website for one.
- `tabGroups` (optional): asked for only when you turn on keeping tab groups, to read a tab
  group's name and colour when you park and set them again when you restore. Turning the
  option off gives it back.

## Deleting your data

Restoring a tab or a group removes it from the list, and so does deleting it from the list
page; a deleted tab or group then stays in session storage only as described above.
Removing the extension makes Chrome delete everything parkd stored.

## Changes

A change to this policy is made in this file, in the public repository, and its history
is kept by git.

## Questions

Open an issue at <https://github.com/codecicada/parkd/issues>.
