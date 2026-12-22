import { cleanName } from "./groups";
import type { TabGroupColor, TabInfo } from "./types";

/** What Chrome reports for one tab group. */
export interface TabGroupInfo {
  title?: string;
  color: TabGroupColor;
}

/** Tabs to park together, with the name and colour of the tab group they came from. */
export interface TabBlock<T> {
  name?: string;
  color?: TabGroupColor;
  tabs: T[];
}

/**
 * Splits tabs into one block per Chrome tab group, in the order each group first appears,
 * then one block of the tabs in no known group. A title is cleaned like any group name, and
 * a blank one gives no name. A group missing from `info` counts as no group.
 */
export function splitByTabGroup<T extends TabInfo>(
  tabs: T[],
  info: ReadonlyMap<number, TabGroupInfo>,
): TabBlock<T>[] {
  const grouped = new Map<number, TabBlock<T>>();
  const loose: T[] = [];
  for (const tab of tabs) {
    const group = tab.groupId === undefined ? undefined : info.get(tab.groupId);
    if (!group) {
      loose.push(tab);
      continue;
    }
    let block = grouped.get(tab.groupId!);
    if (!block) {
      const name = cleanName(group.title ?? "");
      block = { ...(name === undefined ? {} : { name }), color: group.color, tabs: [] };
      grouped.set(tab.groupId!, block);
    }
    block.tabs.push(tab);
  }
  const blocks = [...grouped.values()];
  return loose.length > 0 ? [...blocks, { tabs: loose }] : blocks;
}
