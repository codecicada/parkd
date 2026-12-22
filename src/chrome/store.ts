import { loadState, loadUndo } from "../core/state";
import type { ParkdState, UndoRecord } from "../core/types";

export const STORAGE_KEY = "parkd";

export async function readState(): Promise<ParkdState> {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  return loadState(stored[STORAGE_KEY]);
}

export async function writeState(state: ParkdState): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
}

export const UNDO_KEY = "parkd-undo";

/** The latest delete lives in session storage, which the browser clears on restart. */
export async function readUndo(): Promise<UndoRecord | undefined> {
  const stored = await chrome.storage.session.get(UNDO_KEY);
  return loadUndo(stored[UNDO_KEY]);
}

export async function writeUndo(record: UndoRecord): Promise<void> {
  await chrome.storage.session.set({ [UNDO_KEY]: record });
}

export async function clearUndo(): Promise<void> {
  await chrome.storage.session.remove(UNDO_KEY);
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Runs mutations one at a time, so two read-modify-write cycles never interleave.
 * A failed mutation rejects its own caller and does not block the next one.
 */
export function serialize<T>(mutation: () => Promise<T>): Promise<T> {
  const run = queue.then(mutation);
  queue = run.catch(() => undefined);
  return run;
}
