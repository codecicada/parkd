export interface ParkedTab {
  id: string;
  url: string;
  title: string;
}

export interface Group {
  id: string;
  /** Epoch milliseconds of the save. */
  createdAt: number;
  /** Set by the user; a group with no name has no key. */
  name?: string;
  tabs: ParkedTab[];
}

export interface ParkdState {
  version: 1;
  groups: Group[];
}

/** What one delete removed: a tab with where it sat, or a whole group. */
export type Deleted =
  | { kind: "tab"; group: Pick<Group, "id" | "createdAt" | "name">; index: number; tab: ParkedTab }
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
}

export const emptyState = (): ParkdState => ({ version: 1, groups: [] });
