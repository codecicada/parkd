import type { Group, ParkdState, ParkedTab, TabInfo } from "./types";

/** Builds a group from tabs in window order. Tabs without a URL are dropped. */
export function buildGroup(tabs: TabInfo[], now: number, newId: () => string): Group {
  return {
    id: newId(),
    createdAt: now,
    tabs: tabs
      .filter((tab) => tab.url)
      .map((tab) => ({ id: newId(), url: tab.url!, title: tab.title || tab.url! })),
  };
}

export function addGroup(state: ParkdState, group: Group): ParkdState {
  if (group.tabs.length === 0) return state;
  return { ...state, groups: [...state.groups, group] };
}

/** Removes one tab; a group left empty is removed with it. */
export function removeTab(state: ParkdState, groupId: string, tabId: string): ParkdState {
  const groups = state.groups
    .map((group) =>
      group.id === groupId
        ? { ...group, tabs: group.tabs.filter((tab) => tab.id !== tabId) }
        : group,
    )
    .filter((group) => group.tabs.length > 0);
  return { ...state, groups };
}

/**
 * Moves one tab to `toIndex` in `toGroupId`, counted after the tab is taken out.
 * A group left empty is removed. Unknown ids or a move in place return `state` itself.
 */
export function moveTab(
  state: ParkdState,
  fromGroupId: string,
  tabId: string,
  toGroupId: string,
  toIndex: number,
): ParkdState {
  const from = findGroup(state, fromGroupId);
  const to = findGroup(state, toGroupId);
  const fromIndex = from?.tabs.findIndex((tab) => tab.id === tabId) ?? -1;
  if (!from || !to || fromIndex < 0) return state;

  const tab = from.tabs[fromIndex]!;
  const rest = (group: Group) => group.tabs.filter((t) => t.id !== tabId);
  const index = Math.min(Math.max(0, toIndex), rest(to).length);
  if (from === to && index === fromIndex) return state;

  const groups = state.groups
    .map((group) => {
      if (group !== from && group !== to) return group;
      const tabs = rest(group);
      if (group === to) tabs.splice(index, 0, tab);
      return { ...group, tabs };
    })
    .filter((group) => group.tabs.length > 0);
  return { ...state, groups };
}

export type Direction = "up" | "down";

/**
 * Where a keyboard move sends a tab, over groups in display order: one place up or down,
 * or across into the next group at an edge. `undefined` at the top or bottom of the list.
 */
export function keyboardTarget(
  groups: Group[],
  groupId: string,
  tabId: string,
  direction: Direction,
): { toGroupId: string; toIndex: number } | undefined {
  const g = groups.findIndex((group) => group.id === groupId);
  const index = groups[g]?.tabs.findIndex((tab) => tab.id === tabId) ?? -1;
  if (index < 0) return undefined;
  const group = groups[g]!;

  if (direction === "up") {
    if (index > 0) return { toGroupId: group.id, toIndex: index - 1 };
    const above = groups[g - 1];
    return above && { toGroupId: above.id, toIndex: above.tabs.length };
  }
  if (index < group.tabs.length - 1) return { toGroupId: group.id, toIndex: index + 1 };
  const below = groups[g + 1];
  return below && { toGroupId: below.id, toIndex: 0 };
}

/** Longest group name, in UTF-16 code units like an input's `maxlength`. */
export const NAME_MAX = 100;

/**
 * Trims a group name, turns each run of whitespace into one space and keeps the first
 * `NAME_MAX` code units, without a surrogate half at the cut. Blank gives `undefined`.
 */
export function cleanName(text: string): string | undefined {
  let name = text.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  if (/[\uD800-\uDBFF]$/.test(name)) name = name.slice(0, -1);
  name = name.trim();
  return name === "" ? undefined : name;
}

/** Sets a group's cleaned name, or removes it when blank. An unknown id returns `state` itself. */
export function renameGroup(state: ParkdState, groupId: string, text: string): ParkdState {
  if (!findGroup(state, groupId)) return state;
  const name = cleanName(text);
  const groups = state.groups.map((group) => {
    if (group.id !== groupId) return group;
    const { name: _old, ...rest } = group;
    return name === undefined ? rest : { ...rest, name };
  });
  return { ...state, groups };
}

/** Keeps a group after restore, or stops keeping it. An unknown id returns `state` itself. */
export function setKeep(state: ParkdState, groupId: string, keep: boolean): ParkdState {
  if (!findGroup(state, groupId)) return state;
  const groups = state.groups.map((group) => {
    if (group.id !== groupId) return group;
    const { keep: _old, ...rest } = group;
    return keep ? { ...rest, keep: true as const } : rest;
  });
  return { ...state, groups };
}

export function removeGroup(state: ParkdState, groupId: string): ParkdState {
  return { ...state, groups: state.groups.filter((group) => group.id !== groupId) };
}

const listsTab = (state: ParkdState, tabId: string) =>
  state.groups.some((group) => group.tabs.some((tab) => tab.id === tabId));

/**
 * Puts a deleted tab back at `index` in its group, clamped to the group's length.
 * A group that was removed with its last tab comes back with its `id`, `createdAt`, `name`
 * and `keep`.
 * A tab already listed returns `state` itself.
 */
export function reinsertTab(
  state: ParkdState,
  group: Pick<Group, "id" | "createdAt" | "name" | "keep" | "color">,
  index: number,
  tab: ParkedTab,
): ParkdState {
  if (listsTab(state, tab.id)) return state;
  if (!findGroup(state, group.id)) {
    const { id, createdAt, name, keep, color } = group;
    return addGroup(state, {
      id,
      createdAt,
      ...(name === undefined ? {} : { name }),
      ...(keep ? { keep } : {}),
      ...(color ? { color } : {}),
      tabs: [tab],
    });
  }
  const groups = state.groups.map((g) => {
    if (g.id !== group.id) return g;
    const tabs = [...g.tabs];
    tabs.splice(Math.min(Math.max(0, index), tabs.length), 0, tab);
    return { ...g, tabs };
  });
  return { ...state, groups };
}

/** Puts a deleted group back whole. A group already listed returns `state` itself. */
export function reinsertGroup(state: ParkdState, group: Group): ParkdState {
  return findGroup(state, group.id) ? state : addGroup(state, group);
}

export function clearAll(state: ParkdState): ParkdState {
  return { ...state, groups: [] };
}

export function findGroup(state: ParkdState, groupId: string): Group | undefined {
  return state.groups.find((group) => group.id === groupId);
}

/** Newest group first. */
export function sortedGroups(state: ParkdState): Group[] {
  return [...state.groups].sort((a, b) => b.createdAt - a.createdAt);
}
