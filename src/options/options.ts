import { loadSettings, SETTINGS_KEY, updateSettings, type Settings } from "../core/settings";

const showBadge = document.getElementById("show-badge") as HTMLInputElement;

// The page writes its own key; the background worker stays the only writer of the list.
// Each box changes only its own choice, so saving one never resets another.
async function save(change: Partial<Settings>): Promise<void> {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  await chrome.storage.local.set({ [SETTINGS_KEY]: updateSettings(stored[SETTINGS_KEY], change) });
}

showBadge.addEventListener("change", () => {
  save({ showBadge: showBadge.checked }).catch((error) =>
    console.error("parkd: saving options failed", error),
  );
});

// The box stays disabled until the stored choice is shown, so a click cannot save a stale one.
chrome.storage.local.get(SETTINGS_KEY).then(
  (stored) => {
    showBadge.checked = loadSettings(stored[SETTINGS_KEY]).showBadge;
    showBadge.disabled = false;
  },
  (error) => console.error("parkd: reading options failed", error),
);
