import { loadSettings, SETTINGS_KEY, updateSettings, type Settings } from "../core/settings";
import { TAB_GROUPS, tabGroupsGranted } from "../chrome/tab-groups";

const showBadge = document.getElementById("show-badge") as HTMLInputElement;
const keepTabGroups = document.getElementById("keep-tab-groups") as HTMLInputElement;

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

// Turning tab groups on asks for `tabGroups`, and is saved only once Chrome grants it.
// Turning it off gives the permission back. Chrome accepts the request only during the
// click, so it is the first call of the handler.
keepTabGroups.addEventListener("change", () => {
  const turnOn = keepTabGroups.checked;
  const done = turnOn
    ? chrome.permissions.request(TAB_GROUPS).then(async (granted) => {
        keepTabGroups.checked = granted;
        if (granted) await save({ keepTabGroups: true });
      })
    : save({ keepTabGroups: false }).then(() => chrome.permissions.remove(TAB_GROUPS));
  done.catch((error) => {
    console.error("parkd: saving options failed", error);
  });
});

// The boxes stay disabled until the stored choices are shown, so a click cannot save a stale
// one. Tab groups show as on only while the permission is still granted.
Promise.all([chrome.storage.local.get(SETTINGS_KEY), tabGroupsGranted()]).then(
  ([stored, granted]) => {
    const settings = loadSettings(stored[SETTINGS_KEY]);
    showBadge.checked = settings.showBadge;
    keepTabGroups.checked = settings.keepTabGroups && granted;
    showBadge.disabled = false;
    keepTabGroups.disabled = false;
  },
  (error) => console.error("parkd: reading options failed", error),
);
