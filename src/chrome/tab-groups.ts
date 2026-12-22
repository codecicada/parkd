import { loadSettings, SETTINGS_KEY } from "../core/settings";
import type { TabGroupInfo } from "../core/tab-groups";
import { TAB_GROUP_COLORS, type Group, type TabGroupColor } from "../core/types";

export const TAB_GROUPS: chrome.permissions.Permissions = { permissions: ["tabGroups"] };

/** Whether the optional `tabGroups` permission is granted now; it can be removed at any time. */
export async function tabGroupsGranted(): Promise<boolean> {
  try {
    return await chrome.permissions.contains(TAB_GROUPS);
  } catch {
    return false;
  }
}

/** Whether parking should keep tab groups: the option is on and the permission granted. */
export async function keepsTabGroups(): Promise<boolean> {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return loadSettings(stored[SETTINGS_KEY]).keepTabGroups && (await tabGroupsGranted());
}

const isColor = (value: unknown): value is TabGroupColor =>
  (TAB_GROUP_COLORS as readonly unknown[]).includes(value);

/** Title and colour of each tab group in `ids`; a group Chrome cannot read is left out. */
export async function readTabGroups(ids: Iterable<number>): Promise<Map<number, TabGroupInfo>> {
  const unique = [...new Set(ids)].filter((id) => id >= 0);
  const results = await Promise.allSettled(unique.map((id) => chrome.tabGroups.get(id)));
  const info = new Map<number, TabGroupInfo>();
  results.forEach((result, i) => {
    if (result.status !== "fulfilled" || !isColor(result.value.color)) return;
    info.set(unique[i]!, { title: result.value.title, color: result.value.color });
  });
  return info;
}

/**
 * Puts restored tabs back into one expanded Chrome tab group with the group's name and
 * colour. Only a coloured group, with `tabGroups` granted, is regrouped. A failure is logged
 * and the tabs stay open as they are.
 */
export async function regroup(
  group: Pick<Group, "name" | "color">,
  tabIds: number[],
  windowId: number,
): Promise<void> {
  const [first, ...rest] = tabIds;
  if (!group.color || first === undefined || !(await tabGroupsGranted())) return;
  try {
    const id = await chrome.tabs.group({ tabIds: [first, ...rest], createProperties: { windowId } });
    await chrome.tabGroups.update(id, { title: group.name ?? "", color: group.color, collapsed: false });
  } catch (error) {
    console.error("parkd: regrouping restored tabs failed", error);
  }
}
