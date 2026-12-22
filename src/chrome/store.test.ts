import { beforeEach, describe, expect, it } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import { addGroup } from "../core/groups";
import { clearUndo, readState, readUndo, serialize, writeState, writeUndo } from "./store";
import type { UndoRecord } from "../core/types";

let fake: FakeChrome;

beforeEach(() => {
  fake = installFakeChrome();
});

const group = (id: string) => ({
  id,
  createdAt: 1,
  tabs: [{ id: `${id}-t`, url: `https://${id}.test/`, title: id }],
});

describe("store", () => {
  it("reads an empty list when nothing is stored", async () => {
    expect(await readState()).toEqual({ version: 1, groups: [] });
  });

  it("lands both of two concurrent mutations", async () => {
    const add = (id: string) =>
      serialize(async () => {
        const state = await readState();
        await new Promise((resolve) => setTimeout(resolve, 5));
        await writeState(addGroup(state, group(id)));
      });
    await Promise.all([add("a"), add("b")]);
    expect((await readState()).groups.map((g) => g.id)).toEqual(["a", "b"]);
  });

  it("keeps running after a failed mutation", async () => {
    await expect(serialize(async () => Promise.reject(new Error("boom")))).rejects.toThrow("boom");
    await serialize(async () => writeState(addGroup(await readState(), group("c"))));
    expect((await readState()).groups).toHaveLength(1);
  });
});

const record = (token: string): UndoRecord => ({
  token,
  expiresAt: 6000,
  deleted: { kind: "tab", group: { id: "g", createdAt: 1 }, index: 0, tab: group("g").tabs[0]! },
});

describe("undo record", () => {
  it("reads back what was written", async () => {
    await writeUndo(record("t1"));
    expect(await readUndo()).toEqual(record("t1"));
  });

  it("reads a whole deleted group back", async () => {
    const deleted = { kind: "group" as const, group: group("g") };
    await writeUndo({ token: "t", expiresAt: 1, deleted });
    expect((await readUndo())?.deleted).toEqual(deleted);
  });

  it("reads nothing when no record is stored", async () => {
    expect(await readUndo()).toBeUndefined();
  });

  it("reads nothing when the record is malformed", async () => {
    fake.session["parkd-undo"] = { token: 1, expiresAt: "soon", deleted: { kind: "tab" } };
    expect(await readUndo()).toBeUndefined();
  });

  it("clears the record", async () => {
    await writeUndo(record("t1"));
    await clearUndo();
    expect(await readUndo()).toBeUndefined();
  });

  it("keeps the record in session storage, apart from the list", async () => {
    await writeUndo(record("t1"));
    await writeState({ version: 1, groups: [group("a")] });
    expect(Object.keys(fake.session)).toEqual(["parkd-undo"]);
    expect(Object.keys(fake.storage)).toEqual(["parkd"]);
  });
});
