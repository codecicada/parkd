import { describe, expect, it } from "vitest";
import { isParkable, tabsToPark } from "./parkable";

const LIST = "chrome-extension://abc/list.html";
const tab = (url: string | undefined, pinned = false) => ({ url, pinned });

describe("isParkable", () => {
  it("parks ordinary web pages", () => {
    expect(isParkable(tab("https://example.com/"), LIST)).toBe(true);
    expect(isParkable(tab("http://localhost:3000/a"), LIST)).toBe(true);
    expect(isParkable(tab("file:///home/me/notes.txt"), LIST)).toBe(true);
  });

  it("skips pinned tabs", () => {
    expect(isParkable(tab("https://example.com/", true), LIST)).toBe(false);
  });

  it.each([
    "chrome://settings/",
    "chrome://newtab/",
    "chrome-extension://other/page.html",
    "about:blank",
    "devtools://devtools/bundled/inspector.html",
  ])("skips internal page %s", (url) => {
    expect(isParkable(tab(url), LIST)).toBe(false);
  });

  it("skips the list page, with or without a hash", () => {
    expect(isParkable(tab(LIST), LIST)).toBe(false);
    expect(isParkable(tab(`${LIST}#x`), LIST)).toBe(false);
  });

  it("skips tabs without a URL", () => {
    expect(isParkable(tab(undefined), LIST)).toBe(false);
    expect(isParkable(tab(""), LIST)).toBe(false);
  });
});

describe("tabsToPark", () => {
  const web = (name: string, highlighted = false, pinned = false) => ({
    url: `https://${name}.test/`,
    pinned,
    highlighted,
  });
  const names = (tabs: { url?: string }[]) => tabs.map((t) => new URL(t.url!).hostname);

  it("parks only the selected tabs, in window order, when two or more are selected", () => {
    const tabs = [web("a"), web("b", true), web("c"), web("d", true)];
    expect(names(tabsToPark(tabs, LIST))).toEqual(["b.test", "d.test"]);
  });

  it("parks every parkable tab when only one tab is selected", () => {
    const tabs = [web("a", true), web("b"), web("c", false, true)];
    expect(names(tabsToPark(tabs, LIST))).toEqual(["a.test", "b.test"]);
  });

  it("parks every parkable tab when no tab says it is selected", () => {
    expect(names(tabsToPark([tab("https://a.test/"), tab("https://b.test/")], LIST))).toEqual([
      "a.test",
      "b.test",
    ]);
  });

  it("parks nothing when the selection holds nothing parkable", () => {
    const tabs = [web("p1", true, true), web("p2", true, true), web("a")];
    expect(tabsToPark(tabs, LIST)).toEqual([]);
  });

  it("keeps skipping internal pages and the list page inside a selection", () => {
    const tabs = [
      { url: "chrome://settings/", pinned: false, highlighted: true },
      { url: LIST, pinned: false, highlighted: true },
      web("a", true),
    ];
    expect(names(tabsToPark(tabs, LIST))).toEqual(["a.test"]);
  });
});
