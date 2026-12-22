import { describe, expect, it } from "vitest";
import { filterGroups } from "./filter";
import type { Group } from "./types";

const tab = (id: string, title: string, url = `https://${id}.test/`) => ({ id, url, title });

const work: Group = {
  id: "work",
  createdAt: 2,
  tabs: [tab("d", "Docs"), tab("m", "Mail")],
};
const trip: Group = {
  id: "trip",
  createdAt: 1,
  name: "Trip",
  tabs: [tab("h", "Hotel"), tab("f", "Flights")],
};
const home: Group = {
  id: "home",
  createdAt: 3,
  tabs: [tab("x", "Home", "https://example.com/")],
};

const shownIds = (query: string) =>
  filterGroups([work, trip, home], query).map(({ group, shown }) => `${group.id}:${shown.map((t) => t.id).join(",")}`);

describe("filterGroups", () => {
  it("shows only the tabs whose title contains the text, ignoring case", () => {
    expect(shownIds("DOC")).toEqual(["work:d"]);
  });

  it("matches a tab's URL", () => {
    expect(shownIds("EXAMPLE")).toEqual(["home:x"]);
  });

  it("shows every tab of a group whose name matches", () => {
    expect(shownIds("trip")).toEqual(["trip:h,f"]);
  });

  it("leaves out groups with nothing to show", () => {
    expect(shownIds("mail")).toEqual(["work:m"]);
    expect(shownIds("zzz")).toEqual([]);
  });

  it("returns every group whole for an empty or blank query", () => {
    expect(shownIds("")).toEqual(["work:d,m", "trip:h,f", "home:x"]);
    expect(shownIds("   ")).toEqual(["work:d,m", "trip:h,f", "home:x"]);
  });

  it("trims the query", () => {
    expect(shownIds("  docs ")).toEqual(["work:d"]);
  });

  it("keeps the whole group next to what it shows", () => {
    const [result] = filterGroups([work], "doc");
    expect(result!.group).toBe(work);
  });
});
