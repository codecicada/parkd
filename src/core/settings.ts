/** Where the options page keeps its choices, apart from the list so its version stays 1. */
export const SETTINGS_KEY = "parkd-settings";

export interface Settings {
  /** Show the number of parked tabs on the toolbar icon. */
  showBadge: boolean;
}

/** Reads stored settings; anything missing or malformed falls back to the default. */
export function loadSettings(raw: unknown): Settings {
  const showBadge = (raw as Partial<Settings> | null | undefined)?.showBadge;
  return { showBadge: typeof showBadge === "boolean" ? showBadge : true };
}
