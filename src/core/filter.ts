import type { Group, ParkedTab } from "./types";

/** A group with the tabs the filter lets through; `group` is always the whole group. */
export interface FilteredGroup {
  group: Group;
  shown: ParkedTab[];
}

/**
 * Keeps the tabs whose title or URL contains `query`, ignoring case, and every tab of a group
 * whose name contains it. Groups with nothing to show are left out; a blank query keeps all.
 */
export function filterGroups(groups: Group[], query: string): FilteredGroup[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return groups.map((group) => ({ group, shown: group.tabs }));
  const has = (text: string | undefined) => !!text && text.toLowerCase().includes(needle);
  const result: FilteredGroup[] = [];
  for (const group of groups) {
    const shown = has(group.name) ? group.tabs : group.tabs.filter((tab) => has(tab.title) || has(tab.url));
    if (shown.length > 0) result.push({ group, shown });
  }
  return result;
}
