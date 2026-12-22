// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Group, ParkdState } from "../core/types";
import { dropIndex, render, type Dispatch } from "./render";

let container: HTMLElement;
let summary: HTMLElement;
let restoreAll: HTMLButtonElement;
let dispatch: ReturnType<typeof vi.fn<Dispatch>>;

const group = (id: string, createdAt: number, names: string[]): Group => ({
  id,
  createdAt,
  tabs: names.map((name) => ({ id: name, url: `https://${name}.test/`, title: name })),
});

const show = (...groups: Group[]) => {
  const state: ParkdState = { version: 1, groups };
  render(state, container, summary, restoreAll, dispatch);
};

const showFiltered = (query: string, ...groups: Group[]) => {
  const state: ParkdState = { version: 1, groups };
  render(state, container, summary, restoreAll, dispatch, query);
};

beforeEach(() => {
  vi.stubGlobal("chrome", {
    runtime: { getURL: (path: string) => `chrome-extension://parkd-test${path}` },
  });
  container = document.createElement("main");
  summary = document.createElement("p");
  restoreAll = document.createElement("button");
  dispatch = vi.fn<Dispatch>();
});

describe("render", () => {
  it("lists the newest group first, with its tab count", () => {
    show(group("yesterday", 1000, ["a"]), group("today", 2000, ["b", "c"]));

    const counts = [...container.querySelectorAll(".group-count")].map((n) => n.textContent);
    expect(counts).toEqual(["2 tabs", "1 tab"]);
    expect(summary.textContent).toBe("3 tabs in 2 groups");
    expect(restoreAll.hidden).toBe(false);
  });

  it("shows a group's name before its date and count", () => {
    show({ ...group("g", 1000, ["a"]), name: "Trip" }, group("plain", 2000, ["b"]));

    const [plain, named] = [...container.querySelectorAll(".group-title")];
    expect([...named!.children].map((n) => n.className)).toEqual(["group-name", "group-date", "group-count"]);
    expect(named!.querySelector(".group-name")!.textContent).toBe("Trip");
    expect([...plain!.children].map((n) => n.className)).toEqual(["group-date", "group-count"]);
  });

  it("keeps a group's buttons together, after its title", () => {
    show(group("g", 1000, ["a"]));

    const head = container.querySelector(".group-head")!;
    expect([...head.children].map((n) => n.className)).toEqual(["group-title", "group-actions"]);
    const labels = [...head.querySelector(".group-actions")!.children].map((n) => n.textContent);
    expect(labels).toEqual(["Rename", "Keep", "New window", "Restore", "Delete"]);
  });

  it("shows Keep as a toggle that sends the opposite of the group's state", () => {
    show({ ...group("kept", 2, ["a"]), keep: true }, group("plain", 1, ["b"]));

    const [onButton, offButton] = [...container.querySelectorAll<HTMLButtonElement>("button.keep")];
    expect(onButton!.getAttribute("aria-pressed")).toBe("true");
    expect(onButton!.classList.contains("on")).toBe(true);
    expect(offButton!.getAttribute("aria-pressed")).toBe("false");
    expect(offButton!.classList.contains("on")).toBe(false);

    onButton!.click();
    offButton!.click();
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: "setKeep", groupId: "kept", keep: false },
      { type: "setKeep", groupId: "plain", keep: true },
    ]);
  });

  it("says in the Restore tooltip that a kept group stays", () => {
    show({ ...group("kept", 2, ["a"]), keep: true }, group("plain", 1, ["b"]));

    const titles = [...container.querySelectorAll<HTMLButtonElement>(".group-head button")]
      .filter((b) => b.textContent === "Restore")
      .map((b) => b.title);
    expect(titles).toEqual(["Open these tabs; the group stays in the list", "Open these tabs and remove the group"]);
  });

  it("says in the New window tooltip whether the group stays", () => {
    show({ ...group("kept", 2, ["a"]), keep: true }, group("plain", 1, ["b"]));

    const titles = [...container.querySelectorAll<HTMLButtonElement>("button.new-window")].map((b) => b.title);
    expect(titles).toEqual([
      "Open these tabs in a new window; the group stays in the list",
      "Open these tabs in a new window and remove the group",
    ]);
  });

  it("says nothing is parked when the list is empty", () => {
    show();

    expect(container.textContent).toContain("Nothing is parked.");
    expect(restoreAll.hidden).toBe(true);
  });

  it("renders titles as text, never as markup", () => {
    show({
      id: "g",
      createdAt: 1,
      tabs: [{ id: "t", url: "https://x.test/", title: "<b>bold</b><img src=x onerror=alert(1)>" }],
    });

    const link = container.querySelector(".tab-link")!;
    expect(link.textContent).toBe("<b>bold</b><img src=x onerror=alert(1)>");
    expect(link.querySelector("b, img")).toBeNull();
    expect(container.querySelectorAll("img")).toHaveLength(1);
  });

  it("shows each tab's icon from Chrome's cache before its title, as decoration", () => {
    show(group("g", 1, ["a", "b"]));

    const rows = [...container.querySelectorAll<HTMLElement>(".tab")];
    const icons = rows.map((row) => row.firstElementChild as HTMLImageElement);
    expect(icons.map((icon) => icon.className)).toEqual(["favicon", "favicon"]);
    expect(icons.map((icon) => icon.getAttribute("src"))).toEqual([
      "chrome-extension://parkd-test/_favicon/?pageUrl=https%3A%2F%2Fa.test%2F&size=16",
      "chrome-extension://parkd-test/_favicon/?pageUrl=https%3A%2F%2Fb.test%2F&size=16",
    ]);
    const [icon] = icons;
    expect(icon?.getAttribute("alt")).toBe("");
    expect(icon?.getAttribute("draggable")).toBe("false");
    expect(icon?.getAttribute("loading")).toBe("lazy");
    expect([icon?.width, icon?.height]).toEqual([16, 16]);
    expect(icon?.nextElementSibling?.className).toBe("tab-link");
    expect(rows[0]?.querySelector(".tab-link")?.textContent).toBe("a");
  });

  it("restores a tab on a plain click of its title", () => {
    show(group("g", 1, ["a"]));

    const link = container.querySelector<HTMLAnchorElement>(".tab-link")!;
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    link.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(dispatch).toHaveBeenCalledWith({ type: "restoreTab", groupId: "g", tabId: "a" });
  });

  it("leaves modified clicks to the browser", () => {
    show(group("g", 1, ["a"]));

    const link = container.querySelector<HTMLAnchorElement>(".tab-link")!;
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }));

    expect(dispatch).not.toHaveBeenCalled();
  });

  it("wires group and tab buttons to their actions", () => {
    show(group("g", 1, ["a"]));

    const [rename, keep, newWindow, restore, del] =
      container.querySelectorAll<HTMLButtonElement>(".group-head button");
    expect([rename, keep, newWindow, restore, del].map((b) => b!.textContent)).toEqual([
      "Rename",
      "Keep",
      "New window",
      "Restore",
      "Delete",
    ]);
    newWindow!.click();
    restore!.click();
    del!.click();
    container.querySelector<HTMLButtonElement>(".remove")!.click();

    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: "restoreGroup", groupId: "g", newWindow: true },
      { type: "restoreGroup", groupId: "g" },
      { type: "deleteGroup", groupId: "g" },
      { type: "deleteTab", groupId: "g", tabId: "a" },
    ]);
  });
});

describe("filtered", () => {
  const rowIds = () => [...container.querySelectorAll<HTMLElement>(".tab")].map((row) => row.dataset.tabId);

  it("shows only matching tabs and counts them against the group", () => {
    showFiltered("b", group("g", 2, ["alpha", "beta", "bravo", "charlie", "delta"]), group("h", 1, ["echo"]));

    expect(rowIds()).toEqual(["beta", "bravo"]);
    expect(container.querySelector(".group-count")!.textContent).toBe("2 of 5 tabs");
    expect(container.querySelectorAll(".group")).toHaveLength(1);
    expect(summary.textContent).toBe("2 of 6 tabs match");
  });

  it("keeps the plain count for a group shown whole", () => {
    showFiltered("trip", { ...group("g", 1, ["a", "b"]), name: "Trip" });

    expect(container.querySelector(".group-count")!.textContent).toBe("2 tabs");
  });

  it("hides Restore all while the query holds text", () => {
    showFiltered("a", group("g", 1, ["a"]));
    expect(restoreAll.hidden).toBe(true);

    showFiltered("", group("g", 1, ["a"]));
    expect(restoreAll.hidden).toBe(false);
  });

  it("says no tabs match when nothing shows", () => {
    showFiltered("zzz", group("g", 1, ["a"]));

    expect(container.querySelectorAll(".group")).toHaveLength(0);
    expect(container.textContent).toContain("No tabs match.");
    expect(summary.textContent).toBe("0 of 1 tab match");
  });

  it("still says nothing is parked for an empty list", () => {
    showFiltered("a");

    expect(container.textContent).toContain("Nothing is parked.");
  });

  it("restores the whole group from a filtered view", () => {
    showFiltered("alpha", group("g", 1, ["alpha", "beta"]));

    const restore = [...container.querySelectorAll<HTMLButtonElement>(".group-head button")].find(
      (b) => b.textContent === "Restore",
    );
    restore!.click();
    expect(dispatch).toHaveBeenCalledWith({ type: "restoreGroup", groupId: "g" });
  });
});

describe("reordering", () => {
  const rows = () => [...container.querySelectorAll<HTMLElement>(".tab")];
  const row = (tabId: string) => rows().find((node) => node.dataset.tabId === tabId)!;
  const link = (tabId: string) => row(tabId).querySelector<HTMLAnchorElement>(".tab-link")!;

  /** A drag event as Chrome sends it; jsdom has no DragEvent or DataTransfer. */
  function drag(target: Element, type: string, clientY = 0, types = ["application/x-parkd-tab"]) {
    const data = new Map<string, string>();
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, {
      clientY,
      dataTransfer: {
        types,
        setData: (format: string, value: string) => data.set(format, value),
        dropEffect: "none",
        effectAllowed: "all",
      },
    });
    target.dispatchEvent(event);
    return event;
  }

  /** Rows 20px tall, stacked from y = 0 in display order. */
  function layOut() {
    rows().forEach((node, i) => {
      node.getBoundingClientRect = () => ({ top: i * 20, height: 20 }) as DOMRect;
    });
  }

  it("makes rows draggable but not their links", () => {
    show(group("g", 1, ["a"]));

    expect(row("a").getAttribute("draggable")).toBe("true");
    expect(link("a").getAttribute("draggable")).toBe("false");
    expect(link("a").getAttribute("aria-keyshortcuts")).toBe("Alt+ArrowUp Alt+ArrowDown");
  });

  it("finds the insert index from row midpoints", () => {
    expect(dropIndex([], 5)).toBe(0);
    expect(dropIndex([10, 30, 50], 0)).toBe(0);
    expect(dropIndex([10, 30, 50], 20)).toBe(1);
    expect(dropIndex([10, 30, 50], 60)).toBe(3);
  });

  it("moves a tab within its group on drop", () => {
    show(group("g", 1, ["a", "b", "c"]));
    layOut();

    drag(row("c"), "dragstart");
    const over = drag(row("a"), "dragover", 5);
    expect(over.defaultPrevented).toBe(true);
    expect(row("a").classList.contains("drop-before")).toBe(true);
    drag(row("a"), "drop", 5);

    expect(dispatch).toHaveBeenCalledWith({
      type: "moveTab",
      fromGroupId: "g",
      tabId: "c",
      toGroupId: "g",
      toIndex: 0,
    });
    expect(container.querySelector(".drop-before, .drop-end")).toBeNull();
  });

  it("moves a tab into another group on drop", () => {
    show(group("older", 1, ["a", "b"]), group("newer", 2, ["c"]));
    layOut(); // c at 0-20, then a and b

    drag(row("b"), "dragstart");
    drag(row("c"), "dragover", 15);
    expect(container.querySelector(".tabs")!.classList.contains("drop-end")).toBe(true);
    drag(row("c"), "drop", 15);

    expect(dispatch).toHaveBeenCalledWith({
      type: "moveTab",
      fromGroupId: "older",
      tabId: "b",
      toGroupId: "newer",
      toIndex: 1,
    });
  });

  it("dispatches nothing for a drop in place", () => {
    show(group("g", 1, ["a", "b"]));
    layOut();

    drag(row("a"), "dragstart");
    drag(row("b"), "drop", 5);

    expect(dispatch).not.toHaveBeenCalled();
  });

  it("ignores drops from outside the page", () => {
    show(group("g", 1, ["a", "b"]));
    layOut();

    drag(row("b"), "dragstart");
    drag(row("b"), "dragend");
    const over = drag(row("a"), "dragover", 5, ["text/uri-list"]);
    drag(row("a"), "drop", 5, ["text/uri-list"]);

    expect(over.defaultPrevented).toBe(false);
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("turns moves off while the list is filtered", () => {
    showFiltered("x", group("g", 1, ["xa", "xb", "c"]));
    layOut();

    expect(row("xa").getAttribute("draggable")).toBe("false");
    expect(link("xa").hasAttribute("aria-keyshortcuts")).toBe(false);
    const event = new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true, cancelable: true });
    link("xa").dispatchEvent(event);
    drag(row("xb"), "dragstart");
    const over = drag(row("xa"), "dragover", 5);
    drag(row("xa"), "drop", 5);

    expect(event.defaultPrevented).toBe(false);
    expect(over.defaultPrevented).toBe(false);
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("moves the focused tab with Alt+Up and Alt+Down", () => {
    show(group("older", 1, ["c", "d"]), group("newer", 2, ["a", "b"]));
    const key = (tabId: string, key: string, init: KeyboardEventInit = { altKey: true }) => {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
      link(tabId).dispatchEvent(event);
      return event;
    };

    expect(key("b", "ArrowUp").defaultPrevented).toBe(true);
    key("c", "ArrowUp");
    key("a", "ArrowUp");
    key("a", "ArrowUp", { altKey: true, ctrlKey: true });
    key("a", "ArrowUp", {});

    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: "moveTab", fromGroupId: "newer", tabId: "b", toGroupId: "newer", toIndex: 0 },
      { type: "moveTab", fromGroupId: "older", tabId: "c", toGroupId: "newer", toIndex: 2 },
    ]);
  });

  it("keeps focus on the same tab across a re-render", () => {
    document.body.append(container);
    show(group("g", 1, ["a", "b", "c"]));
    link("b").focus();

    show(group("g", 1, ["b", "a", "c"]));

    expect(document.activeElement).toBe(link("b"));
    container.remove();
  });
});

describe("rename", () => {
  const renameButton = () =>
    [...container.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent === "Rename")!;
  const openBox = () => {
    renameButton().click();
    return container.querySelector<HTMLInputElement>("input.group-rename")!;
  };
  const key = (input: HTMLInputElement, name: string) =>
    input.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));

  beforeEach(() => document.body.append(container));

  it("opens a box in place of the title, holding the current name", () => {
    show({ ...group("g", 1, ["a"]), name: "Trip" });

    const input = openBox();
    expect(input.value).toBe("Trip");
    expect(input.maxLength).toBe(100);
    expect(input.getAttribute("aria-label")).toBe("Group name");
    expect(document.activeElement).toBe(input);
    expect(container.querySelector(".group-title")).toBeNull();
  });

  it("starts empty for a group with no name", () => {
    show(group("g", 1, ["a"]));
    expect(openBox().value).toBe("");
  });

  it("saves the typed name on Enter", () => {
    show(group("g", 1, ["a"]));

    const input = openBox();
    input.value = "Trip";
    key(input, "Enter");

    expect(dispatch).toHaveBeenCalledWith({ type: "renameGroup", groupId: "g", name: "Trip" });
    expect(dispatch).toHaveBeenCalledTimes(1);
  });

  it("saves an empty box as an empty name, which clears it", () => {
    show({ ...group("g", 1, ["a"]), name: "Trip" });

    const input = openBox();
    input.value = "";
    key(input, "Enter");

    expect(dispatch).toHaveBeenCalledWith({ type: "renameGroup", groupId: "g", name: "" });
  });

  it("cancels on Escape and gives focus back to Rename", () => {
    show({ ...group("g", 1, ["a"]), name: "Trip" });

    const input = openBox();
    input.value = "Work";
    key(input, "Escape");

    expect(dispatch).not.toHaveBeenCalled();
    expect(container.querySelector("input.group-rename")).toBeNull();
    expect(container.querySelector(".group-name")!.textContent).toBe("Trip");
    expect(document.activeElement).toBe(renameButton());
  });

  it("cancels when the box loses focus", () => {
    show(group("g", 1, ["a"]));

    const input = openBox();
    input.value = "Half";
    input.blur();

    expect(dispatch).not.toHaveBeenCalled();
    expect(container.querySelector(".group-title")).not.toBeNull();
  });
});
