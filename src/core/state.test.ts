import { describe, expect, it } from "vitest";
import { loadState, loadUndo } from "./state";

describe("loadState", () => {
  it("returns an empty list for missing data", () => {
    expect(loadState(undefined)).toEqual({ version: 1, groups: [] });
  });

  it("returns an empty list for an unknown shape or version", () => {
    expect(loadState({ groups: "nope" })).toEqual({ version: 1, groups: [] });
    expect(loadState({ version: 2, groups: [] })).toEqual({ version: 1, groups: [] });
  });

  it("keeps valid groups and drops malformed ones", () => {
    const good = { id: "g", createdAt: 1, tabs: [{ id: "t", url: "https://a.test/", title: "A" }] };
    const bad = { id: "b", createdAt: "yesterday", tabs: [] };
    expect(loadState({ version: 1, groups: [good, bad] })).toEqual({ version: 1, groups: [good] });
  });

  it("keeps a string name and drops any other name without dropping the group", () => {
    const tabs = [{ id: "t", url: "https://a.test/", title: "A" }];
    const named = { id: "n", createdAt: 1, name: "Trip", tabs };
    const odd = { id: "o", createdAt: 2, name: 7, tabs };
    const plain = { id: "p", createdAt: 3, tabs };
    const { groups } = loadState({ version: 1, groups: [named, odd, plain] });
    expect(groups).toEqual([named, { id: "o", createdAt: 2, tabs }, plain]);
    expect("name" in groups[1]!).toBe(false);
  });

  it("keeps keep: true and drops any other keep value without dropping the group", () => {
    const tabs = [{ id: "t", url: "https://a.test/", title: "A" }];
    const kept = { id: "k", createdAt: 1, keep: true, tabs };
    const odd = { id: "o", createdAt: 2, keep: "yes", tabs };
    const off = { id: "f", createdAt: 3, keep: false, tabs };
    const { groups } = loadState({ version: 1, groups: [kept, odd, off] });
    expect(groups).toEqual([kept, { id: "o", createdAt: 2, tabs }, { id: "f", createdAt: 3, tabs }]);
    expect("keep" in groups[2]!).toBe(false);
  });
});

describe("loadUndo", () => {
  const tab = { id: "t", url: "https://a.test/", title: "A" };
  const record = (group: Record<string, unknown>) => ({
    token: "k",
    expiresAt: 1,
    deleted: { kind: "tab", group, index: 0, tab },
  });

  it("keeps a tab record with or without the group's name", () => {
    expect(loadUndo(record({ id: "g", createdAt: 1, name: "Trip" }))).toEqual(
      record({ id: "g", createdAt: 1, name: "Trip" }),
    );
    expect(loadUndo(record({ id: "g", createdAt: 1 }))).toEqual(record({ id: "g", createdAt: 1 }));
  });

  it("keeps a tab record whose group is kept, and rejects any other keep value", () => {
    expect(loadUndo(record({ id: "g", createdAt: 1, keep: true }))).toEqual(
      record({ id: "g", createdAt: 1, keep: true }),
    );
    expect(loadUndo(record({ id: "g", createdAt: 1, keep: "yes" }))).toBeUndefined();
  });

  it("rejects a tab record whose group name is not a string", () => {
    expect(loadUndo(record({ id: "g", createdAt: 1, name: 7 }))).toBeUndefined();
  });
});
