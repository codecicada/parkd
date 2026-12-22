import { describe, expect, it } from "vitest";
import { badgeText } from "./badge";
import type { Group, ParkdState } from "./types";

const group = (id: string, count: number): Group => ({
  id,
  createdAt: 1,
  tabs: Array.from({ length: count }, (_, i) => ({ id: `${id}${i}`, url: `https://${id}${i}.test/`, title: "" })),
});
const state = (...groups: Group[]): ParkdState => ({ version: 1, groups });

describe("badgeText", () => {
  it("is empty when nothing is parked", () => {
    expect(badgeText(state())).toBe("");
    expect(badgeText(state(group("g", 0)))).toBe("");
  });

  it("counts the tabs of every group", () => {
    expect(badgeText(state(group("a", 5), group("b", 7)))).toBe("12");
  });

  it("caps the count at 999+", () => {
    expect(badgeText(state(group("g", 999)))).toBe("999");
    expect(badgeText(state(group("g", 1000)))).toBe("999+");
  });
});
