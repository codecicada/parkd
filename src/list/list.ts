import type { Action, DeleteReceipt } from "../chrome/actions";
import { readState, STORAGE_KEY } from "../chrome/store";
import { loadState } from "../core/state";
import { render } from "./render";
import { showUndo } from "./undo-bar";

const container = document.getElementById("groups")!;
const summary = document.getElementById("summary")!;
const restoreAll = document.getElementById("restore-all") as HTMLButtonElement;
const undoBar = document.getElementById("undo")!;

// The background worker is the only writer; this page asks it to act.
const dispatch = (action: Action) => {
  const reply = chrome.runtime.sendMessage(action) as Promise<{ ok: boolean; result?: unknown }>;
  const isDelete = action.type === "deleteTab" || action.type === "deleteGroup";
  // Only a delete reads the reply: one that removed something carries a receipt for Undo.
  const handled = isDelete ? reply.then((answer) => offerUndo(answer?.result)) : reply;
  handled.catch((error) => console.error("parkd:", error));
};

const offerUndo = (receipt: unknown) => {
  if (!receipt) return;
  showUndo(undoBar, receipt as DeleteReceipt, (token) => dispatch({ type: "undo", token }));
};

restoreAll.addEventListener("click", () => dispatch({ type: "restoreAll" }));

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && STORAGE_KEY in changes) {
    render(loadState(changes[STORAGE_KEY]?.newValue), container, summary, restoreAll, dispatch);
  }
});

readState().then((state) => render(state, container, summary, restoreAll, dispatch));
