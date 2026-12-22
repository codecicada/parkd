import { beforeEach, describe, expect, it } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import type { Group } from "../core/types";
import { runAction } from "./actions";
import { watchBadge } from "./badge";
import { parkWindow } from "./park";
import { writeState } from "./store";

let fake: FakeChrome;

const group = (id: string, count: number): Group => ({
  id,
  createdAt: 1,
  tabs: Array.from({ length: count }, (_, i) => ({ id: `${id}${i}`, url: `https://${id}${i}.test/`, title: "" })),
});

/** Lets the badge's async reads and writes settle. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  fake = installFakeChrome();
});

describe("watchBadge", () => {
  it("shows the stored count in parkd green with white text", async () => {
    await writeState({ version: 1, groups: [group("g", 4)] });

    watchBadge();
    await settle();

    expect(fake.badge).toEqual({ text: "4", color: "#266354", textColor: "#ffffff" });
  });

  it("follows a park and a restore", async () => {
    await writeState({ version: 1, groups: [group("g", 4)] });
    watchBadge();
    await settle();

    fake.addTab({ url: "https://a.test/" });
    fake.addTab({ url: "https://b.test/" });
    await parkWindow(1, 5000);
    await settle();
    expect(fake.badge.text).toBe("6");

    await runAction({ type: "restoreAll" }, 1);
    await settle();
    expect(fake.badge.text).toBe("");
  });

  it("sets the badge again when the browser starts or the extension installs", async () => {
    watchBadge();
    await settle();
    fake.storage.parkd = { version: 1, groups: [group("g", 3)] };

    fake.fire.startup();
    await settle();
    expect(fake.badge.text).toBe("3");

    fake.storage.parkd = { version: 1, groups: [group("g", 2)] };
    fake.fire.installed();
    await settle();
    expect(fake.badge.text).toBe("2");
  });

  it("stays empty while the count is turned off, and comes back when turned on", async () => {
    await writeState({ version: 1, groups: [group("g", 4)] });
    await chrome.storage.local.set({ "parkd-settings": { showBadge: false } });
    watchBadge();
    await settle();
    expect(fake.badge.text).toBe("");

    fake.addTab({ url: "https://a.test/" });
    await parkWindow(1, 5000);
    fake.fire.startup();
    await settle();
    expect(fake.badge.text).toBe("");

    await chrome.storage.local.set({ "parkd-settings": { showBadge: true } });
    await settle();
    expect(fake.badge.text).toBe("5");
  });

  it("ignores changes to other storage keys", async () => {
    await writeState({ version: 1, groups: [group("g", 4)] });
    watchBadge();
    await settle();

    fake.badge.text = "untouched";
    await chrome.storage.local.set({ other: 1 });
    await chrome.storage.session.set({ parkd: { version: 1, groups: [] } });
    await settle();

    expect(fake.badge.text).toBe("untouched");
  });
});
