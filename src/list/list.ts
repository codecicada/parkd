import type { Action, DeleteReceipt } from "../chrome/actions";
import { readState, STORAGE_KEY } from "../chrome/store";
import { loadState } from "../core/state";
import type { ParkdState } from "../core/types";
import { render } from "./render";
import { showUndo } from "./undo-bar";

const container = document.getElementById("groups")!;
const summary = document.getElementById("summary")!;
const restoreAll = document.getElementById("restore-all") as HTMLButtonElement;
const undoBar = document.getElementById("undo")!;
const filter = document.getElementById("filter") as HTMLInputElement;

// The last state drawn, so typing in the filter can redraw without reading storage again.
let shown: ParkdState | undefined;
const draw = (state: ParkdState) => {
  shown = state;
  render(state, container, summary, restoreAll, dispatch, filter.value);
};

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

filter.addEventListener("input", () => {
  if (shown) draw(shown);
});
filter.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || filter.value === "") return;
  event.preventDefault();
  filter.value = "";
  if (shown) draw(shown);
});

// "/" jumps to the filter, unless the user is typing somewhere already.
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest("input, textarea, select, [contenteditable]")) return;
  event.preventDefault();
  filter.focus();
  filter.select();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && STORAGE_KEY in changes) draw(loadState(changes[STORAGE_KEY]?.newValue));
});

readState().then(draw);
