import { describe, expect, it } from "vitest";
import { formatExport, parseImport } from "./transfer";
import type { Group, ParkdState } from "./types";

const group = (id: string, createdAt: number, tabs: [string, string][]): Group => ({
  id,
  createdAt,
  tabs: tabs.map(([url, title], i) => ({ id: `${id}${i}`, url, title })),
});
const state = (...groups: Group[]): ParkdState => ({ version: 1, groups });

describe("formatExport", () => {
  it("writes groups newest first, tabs in saved order, a blank line between groups", () => {
    const text = formatExport(
      state(
        group("yesterday", 1000, [["https://a.test/", "A"]]),
        group("today", 2000, [
          ["https://b.test/", "B"],
          ["https://c.test/", "C"],
        ]),
      ),
    );
    expect(text).toBe("https://b.test/ | B\nhttps://c.test/ | C\n\nhttps://a.test/ | A");
  });

  it("keeps a tab on one line when its title has a line break", () => {
    expect(formatExport(state(group("g", 1, [["https://a.test/", "Two\r\nlines "]])))).toBe(
      "https://a.test/ | Two lines",
    );
  });

  it("starts a named group with its # name line", () => {
    const named = { ...group("g", 2, [["https://a.test/", "A"]]), name: "Trip" };
    expect(formatExport(state(named, group("old", 1, [["https://b.test/", "B"]])))).toBe(
      "# Trip\nhttps://a.test/ | A\n\nhttps://b.test/ | B",
    );
  });

  it("is empty when nothing is parked", () => {
    expect(formatExport(state())).toBe("");
  });
});

describe("parseImport", () => {
  it("splits groups on blank lines", () => {
    const { blocks, skipped } = parseImport("https://a.test/ | A\nhttps://b.test/ | B\n\nhttps://c.test/ | C");
    expect(blocks.map((b) => b.tabs.map((t) => t.title))).toEqual([["A", "B"], ["C"]]);
    expect(skipped).toBe(0);
  });

  it("uses the URL as title when none is given", () => {
    expect(parseImport("https://a.test/").blocks).toEqual([
      { tabs: [{ url: "https://a.test/", title: "https://a.test/" }] },
    ]);
  });

  it("splits on the first separator only", () => {
    expect(parseImport("https://a.test/ | A | B").blocks[0]?.tabs[0]?.title).toBe("A | B");
  });

  it("treats several blank lines as one break and stores no empty group", () => {
    const { blocks } = parseImport("\n\nhttps://a.test/\n\n\n\nhttps://b.test/\n\n");
    expect(blocks).toHaveLength(2);
  });

  it("accepts CRLF line endings and surrounding whitespace", () => {
    const { blocks } = parseImport("  https://a.test/ | A  \r\nhttps://b.test/ | B\r\n\r\nhttps://c.test/");
    expect(blocks.map((b) => b.tabs.length)).toEqual([2, 1]);
    expect(blocks[0]?.tabs[0]?.title).toBe("A");
  });

  it("imports only http, https, file and ftp lines and counts the rest", () => {
    const { blocks, skipped } = parseImport(
      ["https://a.test/", "javascript:alert(1)", "chrome://settings/", "not a url", "ftp://b.test/", "file:///tmp/x"].join(
        "\n",
      ),
    );
    expect(blocks[0]?.tabs.map((t) => t.url)).toEqual(["https://a.test/", "ftp://b.test/", "file:///tmp/x"]);
    expect(skipped).toBe(3);
  });

  it("names the block after a # line", () => {
    const { blocks, skipped } = parseImport("#   Trip   plans \nhttps://a.test/ | A");
    expect(blocks).toEqual([{ name: "Trip plans", tabs: [{ url: "https://a.test/", title: "A" }] }]);
    expect(skipped).toBe(0);
  });

  it("ends a block at a # line inside it", () => {
    const { blocks } = parseImport("https://a.test/ | A\n# Work\nhttps://b.test/ | B");
    expect(blocks.map((b) => [b.name, b.tabs.map((t) => t.title)])).toEqual([
      [undefined, ["A"]],
      ["Work", ["B"]],
    ]);
    expect("name" in blocks[0]!).toBe(false);
  });

  it("counts a name line with no tab as skipped", () => {
    expect(parseImport("# Trip\n\nhttps://a.test/ | A")).toEqual({
      blocks: [{ tabs: [{ url: "https://a.test/", title: "A" }] }],
      skipped: 1,
    });
    const twice = parseImport("# One\n# Two\nhttps://a.test/");
    expect(twice.blocks.map((b) => b.name)).toEqual(["Two"]);
    expect(twice.skipped).toBe(1);
    expect(parseImport("https://a.test/\n# Trailing").skipped).toBe(1);
  });

  it("leaves a block unnamed after a blank # line", () => {
    expect(parseImport("#\nhttps://a.test/")).toEqual({
      blocks: [{ tabs: [{ url: "https://a.test/", title: "https://a.test/" }] }],
      skipped: 0,
    });
  });

  it("stores no group for a block with no valid line", () => {
    const { blocks, skipped } = parseImport("https://a.test/\n\njavascript:void(0)\ndata:text/html,hi");
    expect(blocks).toHaveLength(1);
    expect(skipped).toBe(2);
  });
});

describe("round trip", () => {
  it("parses an export back into the same groups", () => {
    const original = state(
      group("old", 1000, [["https://a.test/x?q=1", "A | with bar"]]),
      group("new", 2000, [
        ["https://b.test/", "B"],
        ["file:///home/me/c.txt", "C"],
      ]),
    );
    const { blocks, skipped } = parseImport(formatExport(original));
    expect(skipped).toBe(0);
    expect(blocks).toEqual([
      {
        tabs: [
          { url: "https://b.test/", title: "B" },
          { url: "file:///home/me/c.txt", title: "C" },
        ],
      },
      { tabs: [{ url: "https://a.test/x?q=1", title: "A | with bar" }] },
    ]);
  });

  it("keeps group names", () => {
    const original = state(
      { ...group("old", 1000, [["https://a.test/", "A"]]), name: "#tag  and  more" },
      { ...group("new", 2000, [["https://b.test/", "B"]]), name: "Trip" },
    );
    expect(parseImport(formatExport(original)).blocks.map((b) => b.name)).toEqual(["Trip", "#tag and more"]);
  });
});
