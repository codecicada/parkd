import { addGroup, buildGroup } from "../core/groups";
import { tabsToPark } from "../core/parkable";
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
