import { describe, expect, it } from "vitest";
import {
  addGroup,
  buildGroup,
  clearAll,
  cleanName,
  keyboardTarget,
  moveTab,
  removeGroup,
  reinsertGroup,
  reinsertTab,
  removeTab,
  renameGroup,
  setKeep,
  sortedGroups,
} from "./groups";
import { emptyState, type Group, type ParkdState } from "./types";

const counter = () => {
  let n = 0;
  return () => `id${++n}`;
};

const group = (id: string, createdAt: number, tabIds: string[]): Group => ({
  id,
  createdAt,
  tabs: tabIds.map((tabId) => ({ id: tabId, url: `https://${tabId}.test/`, title: tabId })),
});

describe("buildGroup", () => {
  it("keeps window order, URL, title and save time", () => {
    const g = buildGroup(
      [
        { url: "https://a.test/", title: "A", pinned: false },
        { url: "https://b.test/", title: "B", pinned: false },
      ],
      1234,
      counter(),
    );
    expect(g.createdAt).toBe(1234);
    expect(g.tabs.map((t) => [t.url, t.title])).toEqual([
      ["https://a.test/", "A"],
      ["https://b.test/", "B"],
    ]);
    expect(new Set([g.id, ...g.tabs.map((t) => t.id)]).size).toBe(3);
  });

  it("falls back to the URL when a tab has no title", () => {
    const g = buildGroup([{ url: "https://a.test/", title: "", pinned: false }], 0, counter());
    expect(g.tabs[0]?.title).toBe("https://a.test/");
  });
});

describe("addGroup", () => {
  it("adds a group", () => {
    const state = addGroup(emptyState(), group("g", 1, ["t"]));
    expect(state.groups).toHaveLength(1);
  });

  it("never stores an empty group", () => {
    const state = emptyState();
    expect(addGroup(state, group("g", 1, []))).toBe(state);
  });
});

describe("removeTab", () => {
  it("removes one tab and keeps the rest", () => {
    const state = addGroup(emptyState(), group("g", 1, ["a", "b"]));
    const next = removeTab(state, "g", "a");
    expect(next.groups[0]?.tabs.map((t) => t.id)).toEqual(["b"]);
  });

  it("removes a group whose last tab goes", () => {
    const state = addGroup(emptyState(), group("g", 1, ["a"]));
    expect(removeTab(state, "g", "a").groups).toEqual([]);
  });

  it("leaves other groups alone", () => {
    let state = addGroup(emptyState(), group("g1", 1, ["a"]));
    state = addGroup(state, group("g2", 2, ["a"]));
    expect(removeTab(state, "g1", "a").groups.map((g) => g.id)).toEqual(["g2"]);
  });
});

describe("moveTab", () => {
  const ids = (state: ParkdState) =>
    state.groups.map((g) => `${g.id}:${g.tabs.map((t) => t.id).join(",")}`);

  it("moves a tab within its group", () => {
    const state = addGroup(emptyState(), group("g", 1, ["a", "b", "c"]));
    expect(ids(moveTab(state, "g", "c", "g", 0))).toEqual(["g:c,a,b"]);
    expect(ids(moveTab(state, "g", "a", "g", 2))).toEqual(["g:b,c,a"]);
  });

  it("moves a tab into another group and keeps dates and group order", () => {
    let state = addGroup(emptyState(), group("g1", 1, ["a", "b"]));
    state = addGroup(state, group("g2", 2, ["c"]));
    const next = moveTab(state, "g1", "b", "g2", 1);
    expect(ids(next)).toEqual(["g1:a", "g2:c,b"]);
    expect(next.groups.map((g) => g.createdAt)).toEqual([1, 2]);
  });

  it("removes a group whose last tab moves out", () => {
    let state = addGroup(emptyState(), group("g1", 1, ["a"]));
    state = addGroup(state, group("g2", 2, ["b"]));
    expect(ids(moveTab(state, "g1", "a", "g2", 0))).toEqual(["g2:a,b"]);
  });

  it("returns the same state for a move in place", () => {
    const state = addGroup(emptyState(), group("g", 1, ["a", "b"]));
    expect(moveTab(state, "g", "b", "g", 1)).toBe(state);
  });

  it("returns the same state for unknown ids", () => {
    const state = addGroup(emptyState(), group("g", 1, ["a", "b"]));
    expect(moveTab(state, "gone", "a", "g", 0)).toBe(state);
    expect(moveTab(state, "g", "gone", "g", 0)).toBe(state);
    expect(moveTab(state, "g", "a", "gone", 0)).toBe(state);
  });

  it("clamps an out-of-range index", () => {
    const state = addGroup(emptyState(), group("g", 1, ["a", "b", "c"]));
    expect(ids(moveTab(state, "g", "a", "g", 99))).toEqual(["g:b,c,a"]);
  });
});

describe("keyboardTarget", () => {
  const groups = [group("upper", 2, ["a", "b"]), group("lower", 1, ["c", "d"])];

  it("moves one place within a group", () => {
    expect(keyboardTarget(groups, "upper", "b", "up")).toEqual({ toGroupId: "upper", toIndex: 0 });
    expect(keyboardTarget(groups, "lower", "c", "down")).toEqual({ toGroupId: "lower", toIndex: 1 });
  });

  it("crosses a group edge", () => {
    expect(keyboardTarget(groups, "lower", "c", "up")).toEqual({ toGroupId: "upper", toIndex: 2 });
    expect(keyboardTarget(groups, "upper", "b", "down")).toEqual({ toGroupId: "lower", toIndex: 0 });
  });

  it("stops at the top and bottom of the list", () => {
    expect(keyboardTarget(groups, "upper", "a", "up")).toBeUndefined();
    expect(keyboardTarget(groups, "lower", "d", "down")).toBeUndefined();
  });
});

describe("removeGroup and clearAll", () => {
  it("removes one group", () => {
    let state = addGroup(emptyState(), group("g1", 1, ["a"]));
    state = addGroup(state, group("g2", 2, ["b"]));
    expect(removeGroup(state, "g1").groups.map((g) => g.id)).toEqual(["g2"]);
  });

  it("clears everything", () => {
    const state = addGroup(emptyState(), group("g", 1, ["a"]));
    expect(clearAll(state).groups).toEqual([]);
  });
});

describe("sortedGroups", () => {
  it("lists the newest group first", () => {
    let state = addGroup(emptyState(), group("yesterday", 1000, ["a"]));
    state = addGroup(state, group("today", 2000, ["b"]));
    expect(sortedGroups(state).map((g) => g.id)).toEqual(["today", "yesterday"]);
  });
});

const ids = (state: ParkdState) => state.groups.map((g) => `${g.id}:${g.tabs.map((t) => t.id).join(",")}`);
const stateOf = (...groups: Group[]): ParkdState => ({ version: 1, groups });
const tab = (id: string) => ({ id, url: `https://${id}.test/`, title: id });

describe("reinsertTab", () => {
  it("puts a tab back at its index", () => {
    const state = stateOf(group("g", 1, ["a", "c"]));
    expect(ids(reinsertTab(state, { id: "g", createdAt: 1 }, 1, tab("b")))).toEqual(["g:a,b,c"]);
  });

  it("clamps an index past the end", () => {
    const state = stateOf(group("g", 1, ["a"]));
    expect(ids(reinsertTab(state, { id: "g", createdAt: 1 }, 2, tab("c")))).toEqual(["g:a,c"]);
  });

  it("brings back a group removed with its last tab", () => {
    const state = stateOf(group("other", 5, ["x"]));
    const next = reinsertTab(state, { id: "g", createdAt: 3 }, 0, tab("a"));
    expect(ids(next)).toEqual(["other:x", "g:a"]);
    expect(next.groups[1]!.createdAt).toBe(3);
  });

  it("brings back a removed group with its name", () => {
    const next = reinsertTab(emptyState(), { id: "g", createdAt: 3, name: "Trip" }, 0, tab("a"));
    expect(next.groups[0]!.name).toBe("Trip");
  });

  it("brings back a removed group with its colour", () => {
    const next = reinsertTab(emptyState(), { id: "g", createdAt: 3, color: "blue" }, 0, tab("a"));
    expect(next.groups[0]!.color).toBe("blue");
  });

  it("brings back a removed group still kept", () => {
    const next = reinsertTab(emptyState(), { id: "g", createdAt: 3, keep: true }, 0, tab("a"));
    expect(next.groups[0]!.keep).toBe(true);
  });

  it("leaves other groups untouched", () => {
    const other = group("other", 5, ["x"]);
    const state = stateOf(other, group("g", 1, ["a"]));
    expect(reinsertTab(state, { id: "g", createdAt: 1 }, 0, tab("b")).groups[0]).toBe(other);
  });

  it("returns the same state when the tab is already listed", () => {
    const state = stateOf(group("g", 1, ["a", "b"]));
    expect(reinsertTab(state, { id: "g", createdAt: 1 }, 1, tab("b"))).toBe(state);
  });
});

describe("reinsertGroup", () => {
  it("lists the group again between its neighbours", () => {
    const state = stateOf(group("new", 3, ["c"]), group("old", 1, ["a"]));
    const next = reinsertGroup(state, group("mid", 2, ["b"]));
    expect(sortedGroups(next).map((g) => g.id)).toEqual(["new", "mid", "old"]);
    expect(ids(next)).toContain("mid:b");
  });

  it("returns the same state when the group is already listed", () => {
    const state = stateOf(group("g", 1, ["a"]));
    expect(reinsertGroup(state, group("g", 1, ["a"]))).toBe(state);
  });
});

describe("cleanName", () => {
  it("trims and turns each run of whitespace into one space", () => {
    expect(cleanName("  Trip   plans  ")).toBe("Trip plans");
    expect(cleanName("Trip\n\tplans")).toBe("Trip plans");
  });

  it("keeps the first 100 characters", () => {
    expect(cleanName("a".repeat(150))).toBe("a".repeat(100));
  });

  it("drops a surrogate half left by the cut", () => {
    expect(cleanName("a".repeat(99) + "\u{1F600}")).toBe("a".repeat(99));
  });

  it("returns undefined for an empty or blank name", () => {
    expect(cleanName("")).toBeUndefined();
    expect(cleanName("   ")).toBeUndefined();
  });
});

describe("renameGroup", () => {
  const state: ParkdState = { version: 1, groups: [group("g1", 1, ["a"])] };

  it("names a group with the cleaned name", () => {
    expect(renameGroup(state, "g1", "  Trip  ").groups[0]!.name).toBe("Trip");
  });

  it("clears a name and leaves no name key", () => {
    const named = renameGroup(state, "g1", "Trip");
    const cleared = renameGroup(named, "g1", "  ");
    expect("name" in cleared.groups[0]!).toBe(false);
  });

  it("returns the state itself for an unknown group", () => {
    expect(renameGroup(state, "nope", "Trip")).toBe(state);
  });
});

describe("setKeep", () => {
  const state: ParkdState = { version: 1, groups: [group("g1", 1, ["a"])] };

  it("keeps a group, and stops keeping it without leaving a keep key", () => {
    const kept = setKeep(state, "g1", true);
    expect(kept.groups[0]!.keep).toBe(true);
    expect("keep" in setKeep(kept, "g1", false).groups[0]!).toBe(false);
  });

  it("returns the state itself for an unknown group", () => {
    expect(setKeep(state, "nope", true)).toBe(state);
  });
});
