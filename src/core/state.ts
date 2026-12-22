import {
  emptyState,
  type Deleted,
  type Group,
  type ParkdState,
  type ParkedTab,
  type UndoRecord,
} from "./types";

const isString = (value: unknown): value is string => typeof value === "string";

function isTab(value: unknown): value is ParkedTab {
  const tab = value as ParkedTab;
  return !!tab && isString(tab.id) && isString(tab.url) && isString(tab.title);
}

function isGroup(value: unknown): value is Group {
  const group = value as Group;
  return (
    !!group &&
    isString(group.id) &&
    typeof group.createdAt === "number" &&
    Array.isArray(group.tabs) &&
    group.tabs.every(isTab)
  );
}

/** A group's name is kept only when it is a string; the group stays either way. */
function withValidName(group: Group): Group {
  if (group.name === undefined || isString(group.name)) return group;
  const { name: _dropped, ...rest } = group;
  return rest;
}

/** Reads stored data; anything missing or malformed becomes an empty list. */
export function loadState(raw: unknown): ParkdState {
  const state = raw as ParkdState;
  if (!state || state.version !== 1 || !Array.isArray(state.groups)) return emptyState();
  return { version: 1, groups: state.groups.filter(isGroup).map(withValidName) };
}

function isDeleted(value: unknown): value is Deleted {
  const deleted = value as Deleted;
  if (!deleted) return false;
  if (deleted.kind === "group") return isGroup(deleted.group);
  return (
    deleted.kind === "tab" &&
    !!deleted.group &&
    isString(deleted.group.id) &&
    typeof deleted.group.createdAt === "number" &&
    (deleted.group.name === undefined || isString(deleted.group.name)) &&
    Number.isInteger(deleted.index) &&
    isTab(deleted.tab)
  );
}

/** Reads a stored undo record; anything missing or malformed is no record. */
export function loadUndo(raw: unknown): UndoRecord | undefined {
  const record = raw as UndoRecord;
  if (!record || !isString(record.token) || typeof record.expiresAt !== "number") return undefined;
  return isDeleted(record.deleted) ? record : undefined;
}
