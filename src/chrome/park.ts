import { addGroup, buildGroup } from "../core/groups";
import { isParkable, tabsToPark } from "../core/parkable";
import { splitByTabGroup, type TabBlock } from "../core/tab-groups";
import type { Group } from "../core/types";
import { listUrl, openOrFocusList } from "./list-tab";
import { readState, serialize, writeState } from "./store";
import { keepsTabGroups, readTabGroups } from "./tab-groups";

/**
 * Parks the selected tabs of a window when two or more are selected, and every parkable
 * tab otherwise. The selection is read before the list page takes focus, which changes
 * it. The list page is shown first so the window survives, and tabs are closed only once
 * their group is stored. With the option on and `tabGroups` granted, each Chrome tab group
 * becomes its own group, saved in one write with one save time.
 */
export async function parkWindow(windowId: number, now = Date.now()): Promise<void> {
  const url = listUrl();
  const all = (await chrome.tabs.query({ windowId })).filter((tab) => tab.id !== undefined);
  const tabs = tabsToPark(all, url);

  await openOrFocusList(windowId);
  await saveAndClose(tabs, now);
}

/**
 * Parks one tab as a new group and closes it, leaving the window's other tabs open. The
 * list page opens first only when the tab is the window's only one, so the window survives.
 * A tab that is gone or cannot be parked is left alone.
 */
export async function parkTab(
  tab: Pick<chrome.tabs.Tab, "id" | "windowId">,
  now = Date.now(),
): Promise<void> {
  if (tab.id === undefined || tab.windowId === undefined) return;
  const all = await chrome.tabs.query({ windowId: tab.windowId });
  const current = all.find((t) => t.id === tab.id);
  if (!current || !isParkable(current, listUrl())) return;

  if (all.length === 1) await openOrFocusList(tab.windowId);
  await saveAndClose([current], now);
}

/**
 * Saves the tabs, split by Chrome tab group when that option is on and `tabGroups` is
 * granted, in one write with one save time, then closes them once they are stored.
 */
async function saveAndClose(tabs: chrome.tabs.Tab[], now: number): Promise<void> {
  if (tabs.length === 0) return;

  const blocks = await blocksToPark(tabs);
  const newId = () => crypto.randomUUID();
  const groups = blocks.map(({ name, color, tabs: block }): Group => ({
    ...buildGroup(block, now, newId),
    ...(name === undefined ? {} : { name }),
    ...(color === undefined ? {} : { color }),
  }));
  await serialize(async () => writeState(groups.reduce(addGroup, await readState())));

  await closeTabs(tabs.map((tab) => tab.id!));
}

async function blocksToPark(tabs: chrome.tabs.Tab[]): Promise<TabBlock<chrome.tabs.Tab>[]> {
  if (!(await keepsTabGroups())) return [{ tabs }];
  return splitByTabGroup(tabs, await readTabGroups(tabs.map((tab) => tab.groupId)));
}

async function closeTabs(ids: number[]): Promise<void> {
  try {
    await chrome.tabs.remove(ids);
  } catch {
    // One tab was closed during the save; close the others one by one.
    await Promise.allSettled(ids.map((id) => chrome.tabs.remove(id)));
  }
}
