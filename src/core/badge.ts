import type { ParkdState } from "./types";

/** The badge holds about four characters; beyond this the count reads "999+". */
const BADGE_MAX = 999;

/** Text for the toolbar badge: the number of parked tabs, or "" to clear it. */
export function badgeText(state: ParkdState): string {
  const count = state.groups.reduce((n, group) => n + group.tabs.length, 0);
  if (count === 0) return "";
  return count > BADGE_MAX ? `${BADGE_MAX}+` : String(count);
}
