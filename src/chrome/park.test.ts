import { beforeEach, describe, expect, it } from "vitest";
import { EXTENSION_ORIGIN, installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import { SETTINGS_KEY } from "../core/settings";
import { readState } from "./store";
import { parkTab, parkWindow } from "./park";

const LIST = `${EXTENSION_ORIGIN}list.html`;
let fake: FakeChrome;

beforeEach(() => {
  fake = installFakeChrome();
});

const urls = () => fake.tabs.map((t) => t.url);

describe("parkWindow", () => {
  it("stores parkable tabs as one group, closes them and shows the list", async () => {
    fake.addTab({ url: "https://a.test/", title: "A" });
    fake.addTab({ url: "https://b.test/", title: "B" });
    fake.addTab({ url: "https://c.test/", title: "C" });

    await parkWindow(1, 5000);

    const { groups } = await readState();
    expect(groups).toHaveLength(1);
    expect(groups[0]?.createdAt).toBe(5000);
    expect(groups[0]?.tabs.map((t) => t.title)).toEqual(["A", "B", "C"]);
    expect(urls()).toEqual([LIST]);
    expect(fake.tabs[0]?.active).toBe(true);
  });

  it("leaves pinned tabs and internal pages open", async () => {
    fake.addTab({ url: "https://pinned.test/", pinned: true });
    fake.addTab({ url: "chrome://settings/" });
    fake.addTab({ url: "chrome://newtab/" });
    fake.addTab({ url: "https://a.test/" });
    fake.addTab({ url: "https://b.test/" });

    await parkWindow(1);

    expect((await readState()).groups[0]?.tabs.map((t) => t.url)).toEqual([
      "https://a.test/",
      "https://b.test/",
    ]);
    expect(urls()).toEqual(["https://pinned.test/", "chrome://settings/", "chrome://newtab/", LIST]);
  });

  it("stores nothing and closes nothing when no tab is parkable, but shows the list", async () => {
    fake.addTab({ url: "chrome://newtab/" });

    await parkWindow(1);

    expect((await readState()).groups).toEqual([]);
    expect(urls()).toEqual(["chrome://newtab/", LIST]);
  });

  it("focuses an open list page instead of opening a second one", async () => {
    const list = fake.addTab({ url: LIST });
    fake.addTab({ url: "https://a.test/", active: true });

    await parkWindow(1);

    expect(urls()).toEqual([LIST]);
    expect(fake.tabs[0]?.id).toBe(list.id);
    expect(fake.tabs[0]?.active).toBe(true);
  });

  it("closes no tab when the save fails", async () => {
    fake.addTab({ url: "https://a.test/" });
    fake.failNextWrite();

    await expect(parkWindow(1)).rejects.toThrow();

    expect(urls()).toContain("https://a.test/");
    expect((await readState()).groups).toEqual([]);
  });

  it("only touches the given window", async () => {
    fake.addTab({ url: "https://a.test/", windowId: 1 });
    fake.addTab({ url: "https://other.test/", windowId: 2 });

    await parkWindow(1);

    expect(urls()).toEqual(["https://other.test/", LIST]);
  });

  it("still closes the rest when a tab disappears during the save", async () => {
    const a = fake.addTab({ url: "https://a.test/" });
    fake.addTab({ url: "https://b.test/" });
    const realSet = chrome.storage.local.set;
    chrome.storage.local.set = (async (items: Record<string, unknown>) => {
      fake.tabs.splice(fake.tabs.indexOf(a), 1); // user closes A mid-save
      return realSet(items);
    }) as typeof chrome.storage.local.set;

    await parkWindow(1);

    expect(urls()).toEqual([LIST]);
  });
});

describe("parkWindow with a selection", () => {
  it("parks only the selected tabs and leaves the others open", async () => {
    fake.addTab({ url: "https://a.test/", title: "A" });
    fake.addTab({ url: "https://b.test/", title: "B", highlighted: true, active: true });
    fake.addTab({ url: "https://c.test/", title: "C" });
    fake.addTab({ url: "https://d.test/", title: "D", highlighted: true });

    await parkWindow(1);

    expect((await readState()).groups[0]?.tabs.map((t) => t.title)).toEqual(["B", "D"]);
    expect(urls()).toEqual(["https://a.test/", "https://c.test/", LIST]);
    const list = fake.tabs.find((t) => t.url === LIST);
    expect(list?.active).toBe(true);
    expect(fake.tabs.filter((t) => t.highlighted)).toEqual([list]);
  });

  it("parks the whole window when only the current tab is selected", async () => {
    fake.addTab({ url: "https://a.test/", highlighted: true, active: true });
    fake.addTab({ url: "https://b.test/" });

    await parkWindow(1);

    expect((await readState()).groups[0]?.tabs).toHaveLength(2);
    expect(urls()).toEqual([LIST]);
  });

  it("parks nothing when the selection holds nothing parkable", async () => {
    fake.addTab({ url: "https://p1.test/", pinned: true, highlighted: true, active: true });
    fake.addTab({ url: "https://p2.test/", pinned: true, highlighted: true });
    fake.addTab({ url: "https://a.test/" });

    await parkWindow(1);

    expect((await readState()).groups).toEqual([]);
    expect(urls()).toEqual(["https://p1.test/", "https://p2.test/", "https://a.test/", LIST]);
  });
});

describe("parkWindow keeping Chrome tab groups", () => {
  // A window with a blue "Work" group, a loose tab, then an unnamed red group.
  const window = () => {
    const work = fake.addTabGroup({ title: "Work", color: "blue" });
    const red = fake.addTabGroup({ title: "", color: "red" });
    fake.addTab({ url: "https://a.test/", title: "A", groupId: work.id });
    fake.addTab({ url: "https://d.test/", title: "D" });
    fake.addTab({ url: "https://c.test/", title: "C", groupId: red.id });
    fake.addTab({ url: "https://b.test/", title: "B", groupId: work.id });
  };
  const keepTabGroups = (on: boolean) => {
    fake.storage[SETTINGS_KEY] = { showBadge: true, keepTabGroups: on };
  };
  const saved = async () =>
    (await readState()).groups.map(({ name, color, tabs, createdAt }) => ({
      name,
      color,
      titles: tabs.map((t) => t.title),
      createdAt,
    }));

  it("parks each tab group as its own group, then the loose tabs, and closes them all", async () => {
    window();
    keepTabGroups(true);
    fake.permissions.granted.add("tabGroups");

    await parkWindow(1, 5000);

    expect(await saved()).toEqual([
      { name: "Work", color: "blue", titles: ["A", "B"], createdAt: 5000 },
      { name: undefined, color: "red", titles: ["C"], createdAt: 5000 },
      { name: undefined, color: undefined, titles: ["D"], createdAt: 5000 },
    ]);
    expect(urls()).toEqual([LIST]);
  });

  it("parks one group when the option is off", async () => {
    window();
    fake.permissions.granted.add("tabGroups");

    await parkWindow(1, 5000);

    expect(await saved()).toEqual([
      { name: undefined, color: undefined, titles: ["A", "D", "C", "B"], createdAt: 5000 },
    ]);
  });

  it("parks one group when the permission is missing", async () => {
    window();
    keepTabGroups(true);

    await parkWindow(1, 5000);

    expect(await saved()).toEqual([
      { name: undefined, color: undefined, titles: ["A", "D", "C", "B"], createdAt: 5000 },
    ]);
  });

  it("parks the tabs of a tab group Chrome cannot read as loose tabs", async () => {
    keepTabGroups(true);
    fake.permissions.granted.add("tabGroups");
    fake.addTab({ url: "https://a.test/", title: "A", groupId: 999 });

    await parkWindow(1, 5000);

    expect(await saved()).toEqual([
      { name: undefined, color: undefined, titles: ["A"], createdAt: 5000 },
    ]);
  });

  it("splits only the selected tabs", async () => {
    keepTabGroups(true);
    fake.permissions.granted.add("tabGroups");
    const work = fake.addTabGroup({ title: "Work", color: "blue" });
    fake.addTab({ url: "https://a.test/", title: "A", groupId: work.id, highlighted: true, active: true });
    fake.addTab({ url: "https://b.test/", title: "B", groupId: work.id });
    fake.addTab({ url: "https://c.test/", title: "C", highlighted: true });

    await parkWindow(1, 5000);

    expect(await saved()).toEqual([
      { name: "Work", color: "blue", titles: ["A"], createdAt: 5000 },
      { name: undefined, color: undefined, titles: ["C"], createdAt: 5000 },
    ]);
    expect(urls()).toEqual(["https://b.test/", LIST]);
  });
});

describe("parkTab", () => {
  const titles = async () => (await readState()).groups.map((g) => g.tabs.map((t) => t.title));

  it("parks the one tab as a new group, closes it and leaves the others without a list page", async () => {
    fake.addTab({ url: "https://a.test/", title: "A" });
    const b = fake.addTab({ url: "https://b.test/", title: "B", active: true });
    fake.addTab({ url: "https://c.test/", title: "C" });

    await parkTab(b, 5000);

    const { groups } = await readState();
    expect(groups).toHaveLength(1);
    expect(groups[0]?.createdAt).toBe(5000);
    expect(await titles()).toEqual([["B"]]);
    expect(urls()).toEqual(["https://a.test/", "https://c.test/"]);
  });

  it("opens the list page first when the tab is the window's only tab", async () => {
    const a = fake.addTab({ url: "https://a.test/", title: "A", active: true });

    await parkTab(a, 5000);

    expect(await titles()).toEqual([["A"]]);
    expect(urls()).toEqual([LIST]);
    expect(fake.tabs[0]?.windowId).toBe(1);
  });

  it("saves and closes nothing for a pinned tab or a browser page", async () => {
    const pinned = fake.addTab({ url: "https://p.test/", pinned: true });
    const settings = fake.addTab({ url: "chrome://settings/" });
    fake.addTab({ url: "https://a.test/" });

    await parkTab(pinned, 5000);
    await parkTab(settings, 5000);

    expect((await readState()).groups).toEqual([]);
    expect(urls()).toEqual(["https://p.test/", "chrome://settings/", "https://a.test/"]);
  });

  it("does nothing for a tab that is gone", async () => {
    fake.addTab({ url: "https://a.test/" });

    await parkTab({ ...fake.tabs[0]!, id: 999 }, 5000);

    expect((await readState()).groups).toEqual([]);
    expect(urls()).toEqual(["https://a.test/"]);
  });

  it("names and colours the group after the tab's Chrome tab group when that option is on", async () => {
    fake.storage[SETTINGS_KEY] = { showBadge: true, keepTabGroups: true };
    fake.permissions.granted.add("tabGroups");
    const work = fake.addTabGroup({ title: "Work", color: "blue" });
    const a = fake.addTab({ url: "https://a.test/", title: "A", groupId: work.id });
    fake.addTab({ url: "https://b.test/", title: "B", groupId: work.id });

    await parkTab(a, 5000);

    const { groups } = await readState();
    expect(groups.map(({ name, color }) => ({ name, color }))).toEqual([{ name: "Work", color: "blue" }]);
    expect(urls()).toEqual(["https://b.test/"]);
  });
});
