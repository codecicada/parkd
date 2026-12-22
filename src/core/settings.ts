/** Where the options page keeps its choices, apart from the list so its version stays 1. */
export const SETTINGS_KEY = "parkd-settings";

export interface Settings {
  /** Show the number of parked tabs on the toolbar icon. */
  showBadge: boolean;
  /** Park each Chrome tab group as its own group; needs the optional `tabGroups` permission. */
  keepTabGroups: boolean;
}

/** Reads stored settings; anything missing or malformed falls back to the default. */
export function loadSettings(raw: unknown): Settings {
  const stored = raw as Partial<Settings> | null | undefined;
  return {
    showBadge: typeof stored?.showBadge === "boolean" ? stored.showBadge : true,
    keepTabGroups: stored?.keepTabGroups === true,
  };
}

/** The stored settings with one choice changed, so a page saving one box keeps the others. */
export function updateSettings(raw: unknown, change: Partial<Settings>): Settings {
  return { ...loadSettings(raw), ...change };
}
