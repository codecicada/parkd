import { badgeText } from "../core/badge";
import { loadSettings, SETTINGS_KEY } from "../core/settings";
import { readState, STORAGE_KEY } from "./store";

/** parkd green, the list page's accent, with white text. */
const BADGE_COLOR = "#266354";
const BADGE_TEXT_COLOR = "#ffffff";

/** Sets the badge from what is stored now: the count, or nothing when the user turned it off. */
async function showCount(): Promise<void> {
  const [state, stored] = await Promise.all([readState(), chrome.storage.local.get(SETTINGS_KEY)]);
  const text = loadSettings(stored[SETTINGS_KEY]).showBadge ? badgeText(state) : "";
  await Promise.all([
    chrome.action.setBadgeText({ text }),
    chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR }),
    chrome.action.setBadgeTextColor({ color: BADGE_TEXT_COLOR }),
  ]);
}

function refresh(): void {
  showCount().catch((error) => console.error("parkd: badge update failed", error));
}

/**
 * Keeps the toolbar badge on the parked count. Every write to the list and to the settings
 * goes through `storage.local`, so one listener follows them all. `onStartup` also wakes the
 * worker when the browser starts, so the badge is set before the list next changes. Call once
 * per worker start.
 */
export function watchBadge(): void {
  refresh();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && (STORAGE_KEY in changes || SETTINGS_KEY in changes)) refresh();
  });
  chrome.runtime.onStartup.addListener(refresh);
  chrome.runtime.onInstalled.addListener(refresh);
}
