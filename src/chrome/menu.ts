import { parkTab } from "./park";

const PARK_TAB = "park-tab";

/**
 * Clears parkd's menu items and adds "Park this tab" to the menu of the toolbar icon.
 * Clearing first keeps one item whether or not Chrome kept it across a restart.
 */
async function buildMenu(): Promise<void> {
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({ id: PARK_TAB, title: "Park this tab", contexts: ["action"] }, () => {
    if (chrome.runtime.lastError) {
      console.error("parkd: adding the menu item failed", chrome.runtime.lastError.message);
    }
  });
}

/**
 * Builds the icon menu on install, update and start-up, and parks the tab "Park this tab"
 * was chosen from. Called at the top level of the worker, so a click wakes it and is handled.
 */
export function watchMenu(): void {
  const rebuild = () => {
    buildMenu().catch((error) => console.error("parkd: building the menu failed", error));
  };
  chrome.runtime.onInstalled.addListener(rebuild);
  chrome.runtime.onStartup.addListener(rebuild);
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== PARK_TAB || !tab) return;
    parkTab(tab).catch((error) => console.error("parkd: park failed", error));
  });
}
