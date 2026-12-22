import { beforeEach, describe, expect, it } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import type { Group, ParkdState } from "../core/types";
import { sortedGroups } from "../core/groups";
import { isAction, runAction } from "./actions";
import { readState, readUndo, writeState } from "./store";

let fake: FakeChrome;

const group = (id: string, createdAt: number, names: string[]): Group => ({
  id,
  createdAt,
  tabs: names.map((name) => ({ id: name, url: `https://${name}.test/`, title: name })),
});

async function seed(...groups: Group[]): Promise<void> {
  const state: ParkdState = { version: 1, groups };
  await writeState(state);
}

const openUrls = () => fake.tabs.map((t) => t.url);
const parked = async () =>
  (await readState()).groups.map((g) => `${g.id}:${g.tabs.map((t) => t.id).join(",")}`);

beforeEach(() => {
  fake = installFakeChrome();
});

describe("restore", () => {
  it("restores one tab into the window and removes it from its group", async () => {
    await seed(group("g", 1, ["a", "b"]));

    await runAction({ type: "restoreTab", groupId: "g", tabId: "a" }, 7);

    expect(fake.tabs).toMatchObject([{ url: "https://a.test/", windowId: 7, active: true }]);
    expect(await parked()).toEqual(["g:b"]);
  });

  it("removes the group when its last tab is restored", async () => {
    await seed(group("g", 1, ["a"]));

    await runAction({ type: "restoreTab", groupId: "g", tabId: "a" }, 1);

    expect(await parked()).toEqual([]);
  });

  it("restores a group in saved order and removes it", async () => {
    await seed(group("g", 1, ["a", "b", "c"]), group("h", 2, ["d"]));

    await runAction({ type: "restoreGroup", groupId: "g" }, 1);

    expect(openUrls()).toEqual(["https://a.test/", "https://b.test/", "https://c.test/"]);
    expect(await parked()).toEqual(["h:d"]);
  });

  it("restores everything and empties the list", async () => {
    await seed(group("old", 1, ["a"]), group("new", 2, ["b", "c"]));

    await runAction({ type: "restoreAll" }, 1);

    expect(openUrls()).toEqual(["https://b.test/", "https://c.test/", "https://a.test/"]);
    expect(await parked()).toEqual([]);
  });

  it("opens a kept group and leaves it listed", async () => {
    const kept = { ...group("g", 1, ["a", "b"]), keep: true as const };
    await seed(kept);

    await runAction({ type: "restoreGroup", groupId: "g" }, 1);

    expect(openUrls()).toEqual(["https://a.test/", "https://b.test/"]);
    expect((await readState()).groups).toEqual([kept]);
  });

  it("opens one tab of a kept group and leaves the group whole", async () => {
    const kept = { ...group("g", 1, ["a", "b"]), keep: true as const };
    await seed(kept);

    await runAction({ type: "restoreTab", groupId: "g", tabId: "a" }, 1);

    expect(openUrls()).toEqual(["https://a.test/"]);
    expect((await readState()).groups).toEqual([kept]);
  });

  it("restores everything and leaves only kept groups", async () => {
    const kept = { ...group("kept", 1, ["a"]), keep: true as const };
    await seed(kept, group("plain", 2, ["b"]));

    await runAction({ type: "restoreAll" }, 1);

    expect(openUrls()).toEqual(["https://b.test/", "https://a.test/"]);
    expect((await readState()).groups).toEqual([kept]);
  });

  it("keeps a tab parked when it cannot be opened", async () => {
    await seed(group("g", 1, ["a", "b"]));
    fake.failOpening("https://a.test/");

    await runAction({ type: "restoreGroup", groupId: "g" }, 1);

    expect(openUrls()).toEqual(["https://b.test/"]);
    expect(await parked()).toEqual(["g:a"]);
  });

  const inWindow = (windowId: number) =>
    fake.tabs.filter((t) => t.windowId === windowId).map((t) => t.url);

  it("opens a group in one new window, in saved order, and removes it", async () => {
    await seed(group("g", 1, ["a", "b"]));

    await runAction({ type: "restoreGroup", groupId: "g", newWindow: true }, 1);

    expect(fake.windows).toEqual([2]);
    expect(inWindow(2)).toEqual(["https://a.test/", "https://b.test/"]);
    expect(inWindow(1)).toEqual([]);
    expect(await parked()).toEqual([]);
  });

  it("opens a kept group in a new window and leaves it listed", async () => {
    const kept = { ...group("g", 1, ["a", "b"]), keep: true as const };
    await seed(kept);

    await runAction({ type: "restoreGroup", groupId: "g", newWindow: true }, 1);

    expect(inWindow(2)).toEqual(["https://a.test/", "https://b.test/"]);
    expect((await readState()).groups).toEqual([kept]);
  });

  it("keeps a tab parked when it cannot open in the new window", async () => {
    await seed(group("g", 1, ["a", "b"]));
    fake.failOpening("https://b.test/");

    await runAction({ type: "restoreGroup", groupId: "g", newWindow: true }, 1);

    expect(inWindow(2)).toEqual(["https://a.test/"]);
    expect(await parked()).toEqual(["g:b"]);
  });

  it("opens the new window with the first tab that opens", async () => {
    await seed(group("g", 1, ["a", "b"]));
    fake.failOpening("https://a.test/");

    await runAction({ type: "restoreGroup", groupId: "g", newWindow: true }, 1);

    expect(fake.windows).toEqual([2]);
    expect(inWindow(2)).toEqual(["https://b.test/"]);
    expect(await parked()).toEqual(["g:a"]);
  });

  it("opens no window when no tab can open", async () => {
    await seed(group("g", 1, ["a", "b"]));
    fake.failOpening("https://a.test/");
    fake.failOpening("https://b.test/");

    await runAction({ type: "restoreGroup", groupId: "g", newWindow: true }, 1);

    expect(fake.windows).toEqual([]);
    expect(openUrls()).toEqual([]);
    expect(await parked()).toEqual(["g:a,b"]);
  });

  it("ignores a tab that is no longer parked", async () => {
    await seed(group("g", 1, ["a"]));

    await runAction({ type: "restoreTab", groupId: "g", tabId: "gone" }, 1);

    expect(openUrls()).toEqual([]);
    expect(await parked()).toEqual(["g:a"]);
  });
});

describe("restore a Chrome tab group", () => {
  const work = (): Group => ({ ...group("g", 1, ["a", "b"]), name: "Work", color: "blue" });
  // Each Chrome tab group, with the URLs of its tabs in tab strip order.
  const chromeGroups = () =>
    [...fake.tabGroups.values()].map(({ title, color, collapsed, windowId, id }) => ({
      title,
      color,
      collapsed,
      windowId,
      urls: fake.tabs.filter((t) => t.groupId === id).map((t) => t.url),
    }));

  beforeEach(() => {
    fake.permissions.granted.add("tabGroups");
  });

  it("opens a coloured group as an expanded tab group with its title and colour", async () => {
    await seed(work());

    await runAction({ type: "restoreGroup", groupId: "g" }, 7);

    expect(chromeGroups()).toEqual([
      { title: "Work", color: "blue", collapsed: false, windowId: 7, urls: ["https://a.test/", "https://b.test/"] },
    ]);
    expect(await parked()).toEqual([]);
  });

  it("groups the tabs in the new window", async () => {
    await seed(work());

    await runAction({ type: "restoreGroup", groupId: "g", newWindow: true }, 1);

    expect(chromeGroups()).toEqual([
      {
        title: "Work",
        color: "blue",
        collapsed: false,
        windowId: fake.windows[0],
        urls: ["https://a.test/", "https://b.test/"],
      },
    ]);
  });

  it("groups each coloured group of restore all, and only those", async () => {
    await seed(work(), group("loose", 2, ["c"]), { ...group("r", 3, ["d"]), color: "red" });

    await runAction({ type: "restoreAll" }, 1);

    expect(chromeGroups()).toEqual([
      { title: "", color: "red", collapsed: false, windowId: 1, urls: ["https://d.test/"] },
      { title: "Work", color: "blue", collapsed: false, windowId: 1, urls: ["https://a.test/", "https://b.test/"] },
    ]);
    expect(fake.tabs.find((t) => t.url === "https://c.test/")?.groupId).toBe(-1);
  });

  it("groups only the tabs that opened", async () => {
    await seed(work());
    fake.failOpening("https://a.test/");

    await runAction({ type: "restoreGroup", groupId: "g" }, 1);

    expect(chromeGroups().map((g) => g.urls)).toEqual([["https://b.test/"]]);
    expect(await parked()).toEqual(["g:a"]);
  });

  it("opens one tab of a coloured group outside any tab group", async () => {
    await seed(work());

    await runAction({ type: "restoreTab", groupId: "g", tabId: "a" }, 1);

    expect(chromeGroups()).toEqual([]);
  });

  it("opens the tabs ungrouped without the permission, and the group leaves the list", async () => {
    fake.permissions.granted.clear();
    await seed(work());

    await runAction({ type: "restoreGroup", groupId: "g" }, 1);

    expect(chromeGroups()).toEqual([]);
    expect(openUrls()).toEqual(["https://a.test/", "https://b.test/"]);
    expect(await parked()).toEqual([]);
  });

  it("regroups a kept group on every restore", async () => {
    await seed({ ...work(), keep: true });

    await runAction({ type: "restoreGroup", groupId: "g" }, 1);
    await runAction({ type: "restoreGroup", groupId: "g" }, 1);

    expect(chromeGroups().map((g) => g.title)).toEqual(["Work", "Work"]);
    expect(await parked()).toEqual(["g:a,b"]);
  });
});

describe("delete", () => {
  it("deletes one tab without opening it", async () => {
    await seed(group("g", 1, ["a", "b"]));

    await runAction({ type: "deleteTab", groupId: "g", tabId: "a" }, 1);

    expect(openUrls()).toEqual([]);
    expect(await parked()).toEqual(["g:b"]);
  });

  it("deletes a group without opening it", async () => {
    await seed(group("g", 1, ["a", "b"]), group("h", 2, ["c"]));

    await runAction({ type: "deleteGroup", groupId: "g" }, 1);

    expect(openUrls()).toEqual([]);
    expect(await parked()).toEqual(["h:c"]);
  });
});

describe("isAction", () => {
  it("accepts known actions and rejects anything else", () => {
    expect(isAction({ type: "restoreAll" })).toBe(true);
    expect(isAction({ type: "eval" })).toBe(false);
    expect(isAction(null)).toBe(false);
  });

  it("accepts restoreGroup with no newWindow or newWindow: true, and nothing else", () => {
    expect(isAction({ type: "restoreGroup", groupId: "g" })).toBe(true);
    expect(isAction({ type: "restoreGroup", groupId: "g", newWindow: true })).toBe(true);
    expect(isAction({ type: "restoreGroup", groupId: "g", newWindow: "yes" })).toBe(false);
    expect(isAction({ type: "restoreGroup", groupId: "g", newWindow: false })).toBe(false);
  });
});

describe("renameGroup", () => {
  it("names a group with the cleaned name, and clears it on an empty name", async () => {
    await seed(group("g", 1, ["a"]));

    await runAction({ type: "renameGroup", groupId: "g", name: "  Trip   plans " }, 1);
    expect((await readState()).groups[0]?.name).toBe("Trip plans");

    await runAction({ type: "renameGroup", groupId: "g", name: "" }, 1);
    expect((await readState()).groups).toEqual([group("g", 1, ["a"])]);
    expect(openUrls()).toEqual([]);
  });

  it("is rejected without a string name or group id", () => {
    expect(isAction({ type: "renameGroup", groupId: "g", name: "Trip" })).toBe(true);
    expect(isAction({ type: "renameGroup", groupId: "g", name: 7 })).toBe(false);
    expect(isAction({ type: "renameGroup", name: "Trip" })).toBe(false);
  });
});

describe("setKeep", () => {
  it("turns Keep on and off", async () => {
    await seed(group("g", 1, ["a"]));

    await runAction({ type: "setKeep", groupId: "g", keep: true }, 1);
    expect((await readState()).groups[0]?.keep).toBe(true);

    await runAction({ type: "setKeep", groupId: "g", keep: false }, 1);
    expect((await readState()).groups).toEqual([group("g", 1, ["a"])]);
  });

  it("is rejected without a boolean keep or a group id", () => {
    expect(isAction({ type: "setKeep", groupId: "g", keep: true })).toBe(true);
    expect(isAction({ type: "setKeep", groupId: "g", keep: "yes" })).toBe(false);
    expect(isAction({ type: "setKeep", keep: true })).toBe(false);
  });
});

describe("importText", () => {
  it("adds one group per block, above older groups and in the text's order", async () => {
    await seed(group("existing", 1, ["x"]));

    const report = await runAction(
      { type: "importText", text: "https://a.test/ | A\n\nhttps://b.test/ | B\nhttps://c.test/" },
      1,
      5000,
    );

    expect(report).toEqual({ tabs: 3, groups: 2, skipped: 0 });
    const { groups } = await readState();
    expect(groups).toHaveLength(3);
    const order = sortedGroups({ version: 1, groups }).map((g) => g.tabs.map((t) => t.title).join(","));
    expect(order).toEqual(["A", "B,https://c.test/", "x"]);
    expect(openUrls()).toEqual([]);
  });

  it("names a group after its # line", async () => {
    await runAction({ type: "importText", text: "# Trip\nhttps://a.test/ | A" }, 1);
    expect((await readState()).groups.map((g) => g.name)).toEqual(["Trip"]);
  });

  it("keeps duplicates", async () => {
    await seed(group("g", 1, ["a"]));

    await runAction({ type: "importText", text: "https://a.test/" }, 1);

    const urls = (await readState()).groups.flatMap((g) => g.tabs.map((t) => t.url));
    expect(urls).toEqual(["https://a.test/", "https://a.test/"]);
  });

  it("stores nothing when no line is valid", async () => {
    await seed(group("g", 1, ["a"]));

    const report = await runAction({ type: "importText", text: "javascript:alert(1)\nnope" }, 1);

    expect(report).toEqual({ tabs: 0, groups: 0, skipped: 2 });
    expect(await parked()).toEqual(["g:a"]);
  });

  it("stores nothing when the write fails", async () => {
    await seed(group("g", 1, ["a"]));
    fake.failNextWrite();

    await expect(runAction({ type: "importText", text: "https://b.test/" }, 1)).rejects.toThrow();

    expect(await parked()).toEqual(["g:a"]);
  });

  it("rejects an import message without text", () => {
    expect(isAction({ type: "importText", text: "x" })).toBe(true);
    expect(isAction({ type: "importText" })).toBe(false);
  });
});

describe("moveTab", () => {
  const move = (fromGroupId: string, tabId: string, toGroupId: string, toIndex: number) =>
    runAction({ type: "moveTab", fromGroupId, tabId, toGroupId, toIndex }, 1);

  it("stores the new order, and restoring follows it", async () => {
    await seed(group("g", 1, ["a", "b", "c"]));

    await move("g", "c", "g", 0);
    expect(await parked()).toEqual(["g:c,a,b"]);

    await runAction({ type: "restoreGroup", groupId: "g" }, 1);
    expect(openUrls()).toEqual(["https://c.test/", "https://a.test/", "https://b.test/"]);
  });

  it("moves a tab into another group and drops the emptied one", async () => {
    await seed(group("g", 1, ["a"]), group("h", 2, ["b"]));

    await move("g", "a", "h", 1);

    expect(await parked()).toEqual(["h:b,a"]);
    expect(openUrls()).toEqual([]);
  });

  it("writes nothing for a move in place", async () => {
    await seed(group("g", 1, ["a", "b"]));
    fake.failNextWrite();

    await expect(move("g", "a", "g", 0)).resolves.toBeUndefined();
    expect(await parked()).toEqual(["g:a,b"]);
  });

  it("rejects a move message with a missing id or a bad index", () => {
    const ok = { type: "moveTab", fromGroupId: "g", tabId: "a", toGroupId: "h", toIndex: 0 };
    expect(isAction(ok)).toBe(true);
    expect(isAction({ ...ok, tabId: undefined })).toBe(false);
    expect(isAction({ ...ok, toIndex: -1 })).toBe(false);
    expect(isAction({ ...ok, toIndex: 1.5 })).toBe(false);
    expect(isAction({ ...ok, toIndex: "0" })).toBe(false);
  });
});

describe("delete receipt", () => {
  it("replies with a token and a count of 1 for a tab", async () => {
    await seed(group("g", 1, ["a", "b"]));

    const receipt = await runAction({ type: "deleteTab", groupId: "g", tabId: "b" }, 1, 1000);

    expect(receipt).toEqual({ token: expect.any(String), count: 1 });
    expect(await readUndo()).toEqual({
      token: (receipt as { token: string }).token,
      expiresAt: 7000,
      deleted: { kind: "tab", group: { id: "g", createdAt: 1 }, index: 1, tab: group("g", 1, ["b"]).tabs[0] },
    });
  });

  it("counts the tabs of a deleted group", async () => {
    await seed(group("g", 1, ["a", "b", "c"]));

    const receipt = await runAction({ type: "deleteGroup", groupId: "g" }, 1, 1000);

    expect(receipt).toMatchObject({ count: 3 });
    expect((await readUndo())?.deleted).toEqual({ kind: "group", group: group("g", 1, ["a", "b", "c"]) });
  });

  it("replies nothing and keeps the record when nothing was deleted", async () => {
    await seed(group("g", 1, ["a", "b"]));
    await runAction({ type: "deleteTab", groupId: "g", tabId: "a" }, 1);
    const before = await readUndo();

    expect(await runAction({ type: "deleteTab", groupId: "g", tabId: "zz" }, 1)).toBeUndefined();
    expect(await runAction({ type: "deleteGroup", groupId: "zz" }, 1)).toBeUndefined();
    expect(await readUndo()).toEqual(before);
  });

  it("replaces the record with a newer delete", async () => {
    await seed(group("g", 1, ["a", "b"]));
    await runAction({ type: "deleteTab", groupId: "g", tabId: "a" }, 1);

    const second = await runAction({ type: "deleteTab", groupId: "g", tabId: "b" }, 1);

    const record = await readUndo();
    expect(record?.token).toBe((second as { token: string }).token);
    expect(record?.deleted).toMatchObject({ kind: "tab", tab: { id: "b" } });
  });
});

describe("undo", () => {
  const del = async (action: Parameters<typeof runAction>[0], now = 1000) =>
    ((await runAction(action, 1, now)) as { token: string }).token;
  const undo = (token: string, now = 2000) => runAction({ type: "undo", token }, 1, now);

  it("puts a deleted tab back in its place and clears the record", async () => {
    await seed(group("g", 1, ["a", "b", "c"]));
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "b" });

    await undo(token);

    expect(await parked()).toEqual(["g:a,b,c"]);
    expect(await readUndo()).toBeUndefined();
    expect(openUrls()).toEqual([]);
  });

  it("puts a deleted group back with its tabs and save date", async () => {
    await seed(group("new", 3, ["c"]), group("mid", 2, ["b"]), group("old", 1, ["a"]));
    const token = await del({ type: "deleteGroup", groupId: "mid" });

    await undo(token);

    const groups = sortedGroups(await readState());
    expect(groups.map((g) => `${g.id}@${g.createdAt}:${g.tabs.map((t) => t.id)}`)).toEqual([
      "new@3:c",
      "mid@2:b",
      "old@1:a",
    ]);
  });

  it("brings back a group deleted with its last tab", async () => {
    await seed(group("g", 5, ["a"]));
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" });
    expect(await parked()).toEqual([]);

    await undo(token);

    expect((await readState()).groups).toEqual([group("g", 5, ["a"])]);
  });

  it("brings back a named group deleted with its last tab, named", async () => {
    await seed({ ...group("g", 5, ["a"]), name: "Trip" });
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" });

    await undo(token);

    expect((await readState()).groups).toEqual([{ ...group("g", 5, ["a"]), name: "Trip" }]);
  });

  it("brings back a kept group deleted with its last tab, still kept", async () => {
    await seed({ ...group("g", 5, ["a"]), keep: true });
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" });

    await undo(token);

    expect((await readState()).groups).toEqual([{ ...group("g", 5, ["a"]), keep: true }]);
  });

  it("brings back a coloured group deleted with its last tab, still coloured", async () => {
    await seed({ ...group("g", 5, ["a"]), color: "blue" });
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" });

    await undo(token);

    expect((await readState()).groups).toEqual([{ ...group("g", 5, ["a"]), color: "blue" }]);
  });

  it("keeps changes made since the delete", async () => {
    await seed(group("g", 1, ["a", "b"]));
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" });
    await runAction({ type: "importText", text: "https://new.test/" }, 1);

    await undo(token);

    const state = await readState();
    expect(state.groups).toHaveLength(2);
    expect(findTab(state, "a")).toBe("g");
  });

  it("changes nothing for a token that is not the latest", async () => {
    await seed(group("g", 1, ["a", "b"]));
    const first = await del({ type: "deleteTab", groupId: "g", tabId: "a" });
    await del({ type: "deleteTab", groupId: "g", tabId: "b" });

    await undo(first);

    expect(await parked()).toEqual([]);
    expect(await readUndo()).toBeDefined();
  });

  it("changes nothing after the undo window", async () => {
    await seed(group("g", 1, ["a", "b"]));
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" }, 1000);

    await undo(token, 1000 + 6001);

    expect(await parked()).toEqual(["g:b"]);
  });

  it("still undoes at the last moment of the window", async () => {
    await seed(group("g", 1, ["a", "b"]));
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" }, 1000);

    await undo(token, 1000 + 6000);

    expect(await parked()).toEqual(["g:a,b"]);
  });

  it("lists the tab once when the same undo arrives twice", async () => {
    await seed(group("g", 1, ["a", "b"]));
    const token = await del({ type: "deleteTab", groupId: "g", tabId: "a" });

    await Promise.all([undo(token), undo(token)]);

    expect(await parked()).toEqual(["g:a,b"]);
  });

  it("rejects an undo message without a string token", () => {
    expect(isAction({ type: "undo", token: "t" })).toBe(true);
    expect(isAction({ type: "undo" })).toBe(false);
    expect(isAction({ type: "undo", token: 1 })).toBe(false);
  });
});

function findTab(state: ParkdState, tabId: string): string | undefined {
  return state.groups.find((g) => g.tabs.some((t) => t.id === tabId))?.id;
}
