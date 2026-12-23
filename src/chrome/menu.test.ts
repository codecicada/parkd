import { beforeEach, describe, expect, it, vi } from "vitest";
import { EXTENSION_ORIGIN, installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import { watchMenu } from "./menu";
import { readState } from "./store";

let fake: FakeChrome;

beforeEach(() => {
  fake = installFakeChrome();
  watchMenu();
});

const item = { id: "park-tab", title: "Park this tab", contexts: ["action"] };
const urls = () => fake.tabs.map((t) => t.url);

describe("watchMenu", () => {
  it("adds one Park this tab item to the icon menu on install and again after a start-up", async () => {
    fake.fire.installed();
    await vi.waitFor(() => expect(fake.menus.items).toEqual([item]));

    fake.fire.startup();
    await vi.waitFor(() => expect(fake.menus.items).toEqual([item]));
    expect(fake.menus.errors).toEqual([]);
  });

  it("parks the tab the item was chosen from, alone", async () => {
    fake.addTab({ url: "https://a.test/", title: "A" });
    const b = fake.addTab({ url: "https://b.test/", title: "B", active: true });

    fake.clickMenu("park-tab", b);

    await vi.waitFor(async () =>
      expect((await readState()).groups.map((g) => g.tabs.map((t) => t.title))).toEqual([["B"]]),
    );
    await vi.waitFor(() => expect(urls()).toEqual(["https://a.test/"]));
  });

  it("parks nothing for another item or a click with no tab", async () => {
    const a = fake.addTab({ url: "https://a.test/" });
    fake.addTab({ url: "https://b.test/" });

    fake.clickMenu("other", a);
    fake.clickMenu("park-tab");
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect((await readState()).groups).toEqual([]);
    expect(urls()).toEqual(["https://a.test/", "https://b.test/"]);
    expect(urls()).not.toContain(`${EXTENSION_ORIGIN}list.html`);
  });
});
