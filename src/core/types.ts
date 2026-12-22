export interface ParkedTab {
  id: string;
  url: string;
  title: string;
}

/** The colours Chrome offers for a tab group. */
export const TAB_GROUP_COLORS = [
  "grey",
  "blue",
  "red",
  "yellow",
  "green",
  "pink",
  "purple",
  "cyan",
  "orange",
] as const;
export type TabGroupColor = (typeof TAB_GROUP_COLORS)[number];

export interface Group {
  id: string;
  /** Epoch milliseconds of the save. */
  createdAt: number;
  /** Set by the user; a group with no name has no key. */
  name?: string;
  /** Restore opens the tabs and leaves them listed; a group that is not kept has no key. */
  keep?: true;
  /** The colour of the Chrome tab group it was parked from; a group from no tab group has no key. */
  color?: TabGroupColor;
  tabs: ParkedTab[];
}

export interface ParkdState {
  version: 1;
  groups: Group[];
}

/** What one delete removed: a tab with where it sat, or a whole group. */
export type Deleted =
  | { kind: "tab"; group: Pick<Group, "id" | "createdAt" | "name" | "keep" | "color">; index: number; tab: ParkedTab }
  | { kind: "group"; group: Group };

/** The latest delete, kept so it can be undone until `expiresAt` (epoch ms). */
export interface UndoRecord {
  token: string;
  expiresAt: number;
  deleted: Deleted;
}

/** The subset of a browser tab the core needs. */
export interface TabInfo {
  url?: string;
  title?: string;
  pinned: boolean;
  /** Selected in the tab strip; Chrome always counts the current tab. */
  highlighted?: boolean;
  /** The Chrome tab group it sits in; -1 or no key for none. */
  groupId?: number;
}

export const emptyState = (): ParkdState => ({ version: 1, groups: [] });
