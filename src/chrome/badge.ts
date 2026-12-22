import { badgeText } from "../core/badge";
import { loadState } from "../core/state";
import type { ParkdState } from "../core/types";
import { readState, STORAGE_KEY } from "./store";

/** parkd green, the list page's accent, with white text. */
const BADGE_COLOR = "#266354";
const BADGE_TEXT_COLOR = "#ffffff";

async function showCount(state: ParkdState): Promise<void> {
  await Promise.all([
    chrome.action.setBadgeText({ text: badgeText(state) }),
    chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR }),
    chrome.action.setBadgeTextColor({ color: BADGE_TEXT_COLOR }),
  ]);
}

function refresh(): void {
  readState()
    .then(showCount)
    .catch((error) => console.error("parkd: badge update failed", error));
}

/**
 * Keeps the toolbar badge on the parked count. Every write to the list goes through
 * `storage.local`, so one listener follows them all. `onStartup` also wakes the worker when
 * the browser starts, so the badge is set before the list next changes. Call once per worker start.
 */
export function watchBadge(): void {
  refresh();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !(STORAGE_KEY in changes)) return;
    showCount(loadState(changes[STORAGE_KEY]?.newValue)).catch((error) =>
      console.error("parkd: badge update failed", error),
    );
  });
  chrome.runtime.onStartup.addListener(refresh);
  chrome.runtime.onInstalled.addListener(refresh);
}
