import { describe, expect, it } from "vitest";
import { loadSettings } from "./settings";

describe("loadSettings", () => {
  it("shows the badge unless it was turned off", () => {
    for (const raw of [undefined, null, {}, "x", { showBadge: "no" }, { showBadge: 0 }]) {
      expect(loadSettings(raw)).toEqual({ showBadge: true });
    }
  });

  it("keeps a stored choice", () => {
    expect(loadSettings({ showBadge: false })).toEqual({ showBadge: false });
    expect(loadSettings({ showBadge: true })).toEqual({ showBadge: true });
  });
});
