import { describe, expect, it } from "vitest";
import { loadSettings, updateSettings } from "./settings";

describe("loadSettings", () => {
  it("shows the badge and does not keep tab groups unless told otherwise", () => {
    for (const raw of [undefined, null, {}, "x", { showBadge: "no", keepTabGroups: "yes" }, { showBadge: 0, keepTabGroups: 1 }]) {
      expect(loadSettings(raw)).toEqual({ showBadge: true, keepTabGroups: false });
    }
  });

  it("keeps a stored choice", () => {
    expect(loadSettings({ showBadge: false })).toEqual({ showBadge: false, keepTabGroups: false });
    expect(loadSettings({ showBadge: true })).toEqual({ showBadge: true, keepTabGroups: false });
    expect(loadSettings({ keepTabGroups: true })).toEqual({ showBadge: true, keepTabGroups: true });
    expect(loadSettings({ showBadge: false, keepTabGroups: true })).toEqual({
      showBadge: false,
      keepTabGroups: true,
    });
  });
});

describe("updateSettings", () => {
  it("changes one choice and keeps the other", () => {
    expect(updateSettings({ showBadge: false }, { keepTabGroups: true })).toEqual({
      showBadge: false,
      keepTabGroups: true,
    });
    expect(updateSettings({ keepTabGroups: true }, { showBadge: false })).toEqual({
      showBadge: false,
      keepTabGroups: true,
    });
  });

  it("starts from the defaults when nothing valid is stored", () => {
    expect(updateSettings(undefined, { showBadge: false })).toEqual({
      showBadge: false,
      keepTabGroups: false,
    });
  });
});
