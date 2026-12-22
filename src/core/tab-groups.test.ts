import { describe, expect, it } from "vitest";
import { splitByTabGroup, type TabGroupInfo } from "./tab-groups";
import type { TabInfo } from "./types";

const tab = (url: string, groupId?: number): TabInfo => ({
  url: `https://${url}.test/`,
  title: url,
  pinned: false,
  ...(groupId === undefined ? {} : { groupId }),
});

const info = new Map<number, TabGroupInfo>([
  [7, { title: "Work", color: "blue" }],
  [9, { title: "", color: "red" }],
]);

describe("splitByTabGroup", () => {
  it("makes one block per tab group in window order, then the loose tabs", () => {
    const a = tab("a", 7);
    const b = tab("b", -1);
    const c = tab("c", 9);
    const d = tab("d", 7);
    const e = tab("e");

    expect(splitByTabGroup([a, b, c, d, e], info)).toEqual([
      { name: "Work", color: "blue", tabs: [a, d] },
      { color: "red", tabs: [c] },
      { tabs: [b, e] },
    ]);
  });

  it("counts a tab group missing from the info as loose tabs", () => {
    const a = tab("a", 11);
    const b = tab("b", 7);

    expect(splitByTabGroup([a, b], info)).toEqual([
      { name: "Work", color: "blue", tabs: [b] },
      { tabs: [a] },
    ]);
  });

  it("cleans a title as a group name, and a blank one gives no name", () => {
    const titled = new Map<number, TabGroupInfo>([
      [1, { title: "  Deep   work ", color: "green" }],
      [2, { title: "   ", color: "grey" }],
    ]);
    const a = tab("a", 1);
    const b = tab("b", 2);

    expect(splitByTabGroup([a, b], titled)).toEqual([
      { name: "Deep work", color: "green", tabs: [a] },
      { color: "grey", tabs: [b] },
    ]);
  });

  it("gives no loose block when every tab is in a tab group", () => {
    const a = tab("a", 9);

    expect(splitByTabGroup([a], info)).toEqual([{ color: "red", tabs: [a] }]);
  });

  it("gives one loose block when no tab is in a tab group", () => {
    const a = tab("a");
    const b = tab("b", -1);

    expect(splitByTabGroup([a, b], info)).toEqual([{ tabs: [a, b] }]);
  });
});
