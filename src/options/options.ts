import { loadSettings, SETTINGS_KEY, type Settings } from "../core/settings";

const showBadge = document.getElementById("show-badge") as HTMLInputElement;

// The page writes its own key; the background worker stays the only writer of the list.
showBadge.addEventListener("change", () => {
  const settings: Settings = { showBadge: showBadge.checked };
  chrome.storage.local
    .set({ [SETTINGS_KEY]: settings })
    .catch((error) => console.error("parkd: saving options failed", error));
});

// The box stays disabled until the stored choice is shown, so a click cannot save a stale one.
chrome.storage.local.get(SETTINGS_KEY).then(
  (stored) => {
    showBadge.checked = loadSettings(stored[SETTINGS_KEY]).showBadge;
    showBadge.disabled = false;
  },
  (error) => console.error("parkd: reading options failed", error),
);
