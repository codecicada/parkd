import {
  addGroup,
  findGroup,
  moveTab,
  reinsertGroup,
  reinsertTab,
  removeGroup,
  removeTab,
  renameGroup,
  setKeep,
  sortedGroups,
} from "../core/groups";
import { parseImport } from "../core/transfer";
import type { Deleted, ParkdState, ParkedTab } from "../core/types";
import { clearUndo, readState, readUndo, serialize, writeState, writeUndo } from "./store";
import { regroup } from "./tab-groups";

export type Action =
  | { type: "restoreTab"; groupId: string; tabId: string }
  | { type: "restoreGroup"; groupId: string; newWindow?: true }
  | { type: "restoreAll" }
  | { type: "deleteTab"; groupId: string; tabId: string }
  | { type: "deleteGroup"; groupId: string }
  | { type: "moveTab"; fromGroupId: string; tabId: string; toGroupId: string; toIndex: number }
  | { type: "renameGroup"; groupId: string; name: string }
  | { type: "setKeep"; groupId: string; keep: boolean }
  | { type: "importText"; text: string }
  | { type: "undo"; token: string };

export interface ImportReport {
  tabs: number;
  groups: number;
  skipped: number;
}

/** Reply to a delete that removed something: what the list page needs to offer Undo. */
export interface DeleteReceipt {
  token: string;
  count: number;
}

/** The list page shows Undo for 5 s; the extra second covers the message on its way back. */
export const UNDO_WINDOW_MS = 6000;

const ACTION_TYPES = new Set<string>([
  "restoreTab",
  "restoreGroup",
  "restoreAll",
  "deleteTab",
  "deleteGroup",
  "moveTab",
  "renameGroup",
  "setKeep",
  "importText",
  "undo",
]);

export function isAction(value: unknown): value is Action {
  if (!value || !ACTION_TYPES.has((value as Action).type)) return false;
  const action = value as Action;
  if (action.type === "importText") return typeof action.text === "string";
  if (action.type === "undo") return typeof action.token === "string";
  if (action.type === "renameGroup") {
    return typeof action.groupId === "string" && typeof action.name === "string";
  }
  if (action.type === "restoreGroup") {
    return action.newWindow === undefined || action.newWindow === true;
  }
  if (action.type === "setKeep") {
    return typeof action.groupId === "string" && typeof action.keep === "boolean";
  }
  if (action.type === "moveTab") {
    return (
      [action.fromGroupId, action.tabId, action.toGroupId].every((id) => typeof id === "string") &&
      Number.isInteger(action.toIndex) &&
      action.toIndex >= 0
    );
  }
  return true;
}

/**
 * Applies one action from an extension page. `windowId` is the window that page is in.
 * Resolves to the import report for `importText`, to a receipt for a delete that removed
 * something, and to nothing otherwise.
 */
export function runAction(
  action: Action,
  windowId: number,
  now = Date.now(),
): Promise<ImportReport | DeleteReceipt | undefined> {
  return serialize(async () => {
    const state = await readState();
    if (action.type === "importText") {
      const { next, report } = importText(state, action.text, now);
      if (next !== state) await writeState(next);
      return report;
    }
    if (action.type === "deleteTab" || action.type === "deleteGroup") {
      return deleteWithUndo(state, action, now);
    }
    if (action.type === "undo") {
      await undoDelete(state, action.token, now);
      return undefined;
    }
    const next = await apply(state, action, windowId);
    if (next !== state) await writeState(next);
    return undefined;
  });
}

/**
 * Adds one group per block. Each group is 1 ms older than the one before it, so the
 * blocks keep the text's order on the newest-first list and sit above older groups.
 */
function importText(state: ParkdState, text: string, now: number) {
  const { blocks, skipped } = parseImport(text);
  let next = state;
  blocks.forEach(({ name, tabs }, index) => {
    next = addGroup(next, {
      id: crypto.randomUUID(),
      createdAt: now - index,
      ...(name === undefined ? {} : { name }),
      tabs: tabs.map((tab) => ({ id: crypto.randomUUID(), ...tab })),
    });
  });
  const report: ImportReport = {
    tabs: blocks.reduce((n, block) => n + block.tabs.length, 0),
    groups: blocks.length,
    skipped,
  };
  return { next, report };
}

/**
 * Deletes a tab or a group and keeps it as the one undo record, replacing any older one.
 * A delete that finds nothing writes nothing and keeps the older record.
 */
async function deleteWithUndo(
  state: ParkdState,
  action: Extract<Action, { type: "deleteTab" | "deleteGroup" }>,
  now: number,
): Promise<DeleteReceipt | undefined> {
  const deleted = findDeleted(state, action);
  if (!deleted) return undefined;
  await writeState(
    action.type === "deleteTab"
      ? removeTab(state, action.groupId, action.tabId)
      : removeGroup(state, action.groupId),
  );
  const token = crypto.randomUUID();
  await writeUndo({ token, expiresAt: now + UNDO_WINDOW_MS, deleted });
  return { token, count: deleted.kind === "tab" ? 1 : deleted.group.tabs.length };
}

/**
 * Puts back what the latest delete removed, when `token` names it and its window is open.
 * Any other undo changes nothing.
 */
async function undoDelete(state: ParkdState, token: string, now: number): Promise<void> {
  const record = await readUndo();
  if (!record || record.token !== token || now > record.expiresAt) return;
  const { deleted } = record;
  const next =
    deleted.kind === "tab"
      ? reinsertTab(state, deleted.group, deleted.index, deleted.tab)
      : reinsertGroup(state, deleted.group);
  if (next !== state) await writeState(next);
  await clearUndo();
}

function findDeleted(
  state: ParkdState,
  action: Extract<Action, { type: "deleteTab" | "deleteGroup" }>,
): Deleted | undefined {
  const group = findGroup(state, action.groupId);
  if (!group) return undefined;
  if (action.type === "deleteGroup") return { kind: "group", group };
  const index = group.tabs.findIndex((tab) => tab.id === action.tabId);
  if (index < 0) return undefined;
  return {
    kind: "tab",
    group: {
      id: group.id,
      createdAt: group.createdAt,
      ...(group.name === undefined ? {} : { name: group.name }),
      ...(group.keep ? { keep: group.keep } : {}),
      ...(group.color ? { color: group.color } : {}),
    },
    index,
    tab: group.tabs[index]!,
  };
}

async function apply(
  state: ParkdState,
  action: Exclude<Action, { type: "importText" | "deleteTab" | "deleteGroup" | "undo" }>,
  windowId: number,
): Promise<ParkdState> {
  switch (action.type) {
    case "restoreTab": {
      const tab = findGroup(state, action.groupId)?.tabs.find((t) => t.id === action.tabId);
      if (!tab) return state;
      // One tab opens on its own, never in a tab group.
      const opened = await openTabs([tab], windowId, true);
      return removeOpened(state, action.groupId, [tab], opened);
    }
    case "restoreGroup": {
      const group = findGroup(state, action.groupId);
      if (!group) return state;
      const { opened, windowId: openedIn } = action.newWindow
        ? await openInNewWindow(group.tabs)
        : { opened: await openTabs(group.tabs, windowId, false), windowId };
      await regroup(group, opened.filter(isId), openedIn);
      return removeOpened(state, group.id, group.tabs, opened);
    }
    case "restoreAll": {
      let next = state;
      for (const group of sortedGroups(state)) {
        const opened = await openTabs(group.tabs, windowId, false);
        await regroup(group, opened.filter(isId), windowId);
        next = removeOpened(next, group.id, group.tabs, opened);
      }
      return next;
    }
    case "moveTab":
      return moveTab(state, action.fromGroupId, action.tabId, action.toGroupId, action.toIndex);
    case "renameGroup":
      // renameGroup cleans the name again: the page is not trusted to have done it.
      return renameGroup(state, action.groupId, action.name);
    case "setKeep":
      return setKeep(state, action.groupId, action.keep);
  }
}

/** Per parked tab, the id of the browser tab it opened as; `undefined` if it did not open. */
type Opened = (number | undefined)[];

/** A real tab id, which can be grouped; -1 marks a tab that opened without one. */
const isId = (id: number | undefined): id is number => id !== undefined && id >= 0;

/**
 * Opens tabs in order, one at a time so they keep that order in the tab strip.
 * A tab that fails to open stays parked.
 */
async function openTabs(tabs: ParkedTab[], windowId: number, active: boolean): Promise<Opened> {
  const opened: Opened = [];
  for (const tab of tabs) {
    try {
      const created = await chrome.tabs.create({ windowId, url: tab.url, active });
      // A tab Chrome opened without an id still left the list; it just cannot be grouped.
      opened.push(created?.id ?? -1);
    } catch {
      opened.push(undefined);
    }
  }
  return opened;
}

/**
 * Opens tabs in one new window: the window opens with the first tab that opens, and the rest
 * follow in order. If none opens, no window is created.
 */
async function openInNewWindow(tabs: ParkedTab[]): Promise<{ opened: Opened; windowId: number }> {
  const opened: Opened = [];
  for (const [i, tab] of tabs.entries()) {
    try {
      const window = await chrome.windows.create({ url: tab.url, focused: true });
      opened.push(window?.tabs?.[0]?.id ?? -1);
      if (window?.id === undefined) break;
      const rest = await openTabs(tabs.slice(i + 1), window.id, false);
      return { opened: [...opened, ...rest], windowId: window.id };
    } catch {
      opened.push(undefined);
    }
  }
  return {
    opened: [...opened, ...tabs.slice(opened.length).map(() => undefined)],
    windowId: chrome.windows.WINDOW_ID_NONE,
  };
}

/** Takes the tabs that opened off the list. A kept group stays as it is. */
function removeOpened(
  state: ParkdState,
  groupId: string,
  tabs: ParkedTab[],
  opened: Opened,
): ParkdState {
  if (findGroup(state, groupId)?.keep) return state;
  return tabs.reduce(
    (next, tab, i) => (opened[i] !== undefined ? removeTab(next, groupId, tab.id) : next),
    state,
  );
}
