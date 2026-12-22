import { keyboardTarget, NAME_MAX, sortedGroups, type Direction } from "../core/groups";
import type { Action } from "../chrome/actions";
import { filterGroups } from "../core/filter";
import { faviconUrl } from "./favicon";
import type { Group, ParkdState, ParkedTab } from "../core/types";

export type Dispatch = (action: Action) => void;

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Private drag type: other pages and the tab strip ignore it, and drops without it are not ours. */
const TAB_TYPE = "application/x-parkd-tab";

/** The tab being dragged from this page, if any. */
let dragging: { groupId: string; tabId: string } | undefined;

/**
 * The site's icon from Chrome's own icon cache, as decoration: the title link still names
 * the tab, and the image neither drags nor takes focus.
 */
function favicon(pageUrl: string): HTMLImageElement {
  const icon = document.createElement("img");
  icon.className = "favicon";
  icon.src = faviconUrl(pageUrl, chrome.runtime.getURL("/_favicon/"));
  icon.alt = "";
  icon.width = 16;
  icon.height = 16;
  icon.setAttribute("loading", "lazy");
  icon.setAttribute("draggable", "false");
  return icon;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label: string, className: string, title: string, onClick: () => void) {
  const node = el("button", className, label);
  node.type = "button";
  node.title = title;
  node.addEventListener("click", onClick);
  return node;
}

/** Insert index for a pointer at `y`: how many rows have their midpoint above it. */
export function dropIndex(midpoints: number[], y: number): number {
  return midpoints.filter((mid) => mid < y).length;
}

function clearDropMarks(root: ParentNode) {
  for (const node of root.querySelectorAll(".drop-before, .drop-end")) {
    node.classList.remove("drop-before", "drop-end");
  }
}

/** Wires a group's tab list as a drop target for tabs dragged from this page. */
function acceptDrops(list: HTMLUListElement, group: Group, dispatch: Dispatch) {
  const target = (event: DragEvent) => {
    const source = dragging;
    if (!source || !event.dataTransfer?.types.includes(TAB_TYPE)) return undefined;
    const rows = [...list.querySelectorAll<HTMLElement>(":scope > .tab")].filter(
      (row) => row.dataset.tabId !== source.tabId,
    );
    const midpoints = rows.map((row) => {
      const rect = row.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });
    return { source, rows, index: dropIndex(midpoints, event.clientY) };
  };

  list.addEventListener("dragover", (event) => {
    const found = target(event);
    if (!found) return;
    event.preventDefault();
    event.dataTransfer!.dropEffect = "move";
    clearDropMarks(list.closest("main") ?? list);
    const before = found.rows[found.index];
    if (before) before.classList.add("drop-before");
    else list.classList.add("drop-end");
  });

  list.addEventListener("dragleave", (event) => {
    if (!list.contains(event.relatedTarget as Node | null)) clearDropMarks(list);
  });

  list.addEventListener("drop", (event) => {
    const found = target(event);
    if (!found) return;
    event.preventDefault();
    clearDropMarks(list);
    const { source, index } = found;
    const from = group.id === source.groupId && group.tabs.findIndex((t) => t.id === source.tabId);
    if (from === index) return; // dropped where it was
    dispatch({
      type: "moveTab",
      fromGroupId: source.groupId,
      tabId: source.tabId,
      toGroupId: group.id,
      toIndex: index,
    });
  });
}

/**
 * Swaps the group's title for a text box holding its name. Enter saves, even an empty
 * name, which clears it; Escape and leaving the box put the title back unsaved.
 */
function editName(group: Group, heading: HTMLElement, rename: HTMLButtonElement, dispatch: Dispatch) {
  const input = el("input", "group-rename");
  input.type = "text";
  input.maxLength = NAME_MAX;
  input.value = group.name ?? "";
  input.setAttribute("aria-label", "Group name");

  let open = true;
  const close = (refocus: boolean) => {
    if (!open) return;
    open = false;
    input.replaceWith(heading);
    if (refocus) rename.focus();
  };

  input.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      const name = input.value;
      close(true);
      dispatch({ type: "renameGroup", groupId: group.id, name });
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    }
  });
  input.addEventListener("blur", () => close(false));

  heading.replaceWith(input);
  input.focus();
  input.select();
}

/**
 * `shown` is the tabs the filter lets through; the buttons still act on the whole group.
 * With `movable` false, as while filtered, tabs cannot be dragged or moved with Alt+Up/Down:
 * move targets count hidden tabs, so a move could land out of sight.
 */
function renderGroup(
  group: Group,
  shown: ParkedTab[],
  groups: Group[],
  dispatch: Dispatch,
  movable: boolean,
): HTMLElement {
  const section = el("section", "group");

  const head = el("div", "group-head");
  const heading = el("h2", "group-title");
  if (group.name !== undefined) heading.append(el("span", "group-name", group.name));
  heading.append(
    el("time", "group-date", dateFormat.format(group.createdAt)),
    el(
      "span",
      "group-count",
      shown.length === group.tabs.length
        ? plural(group.tabs.length, "tab")
        : `${shown.length} of ${plural(group.tabs.length, "tab")}`,
    ),
  );
  heading.querySelector("time")!.dateTime = new Date(group.createdAt).toISOString();
  const rename = button("Rename", "action subtle rename", "Name this group", () =>
    editName(group, heading, rename, dispatch),
  );
  const keep = button(
    "Keep",
    group.keep ? "action subtle keep on" : "action subtle keep",
    "Keep this group in the list when it is restored",
    () => dispatch({ type: "setKeep", groupId: group.id, keep: !group.keep }),
  );
  keep.setAttribute("aria-pressed", String(!!group.keep));
  const restoreTitle = group.keep
    ? "Open these tabs; the group stays in the list"
    : "Open these tabs and remove the group";
  const newWindowTitle = group.keep
    ? "Open these tabs in a new window; the group stays in the list"
    : "Open these tabs in a new window and remove the group";
  // One block, so on a narrow page the buttons wrap together instead of squeezing the title.
  const actions = el("div", "group-actions");
  actions.append(
    rename,
    keep,
    button("New window", "action subtle new-window", newWindowTitle, () =>
      dispatch({ type: "restoreGroup", groupId: group.id, newWindow: true }),
    ),
    button("Restore", "action", restoreTitle, () =>
      dispatch({ type: "restoreGroup", groupId: group.id }),
    ),
    button("Delete", "action subtle", "Remove the group without opening it", () =>
      dispatch({ type: "deleteGroup", groupId: group.id }),
    ),
  );
  head.append(heading, actions);

  const list = el("ul", "tabs");
  for (const tab of shown) {
    const item = el("li", "tab");
    item.dataset.tabId = tab.id;
    item.setAttribute("draggable", String(movable));
    if (movable) {
      item.addEventListener("dragstart", (event) => {
        if (!event.dataTransfer) return;
        dragging = { groupId: group.id, tabId: tab.id };
        event.dataTransfer.setData(TAB_TYPE, tab.id);
        event.dataTransfer.effectAllowed = "move";
        item.classList.add("dragging");
      });
      item.addEventListener("dragend", () => {
        dragging = undefined;
        item.classList.remove("dragging");
        clearDropMarks(item.closest("main") ?? document);
      });
    }

    const link = el("a", "tab-link", tab.title);
    link.href = tab.url;
    link.title = tab.url;
    // The row drags; the link must not, or it would carry its URL to other pages.
    link.setAttribute("draggable", "false");
    if (movable) link.setAttribute("aria-keyshortcuts", "Alt+ArrowUp Alt+ArrowDown");
    link.addEventListener("click", (event) => {
      // A plain click restores; modified clicks keep the browser's own link behavior.
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      dispatch({ type: "restoreTab", groupId: group.id, tabId: tab.id });
    });
    if (movable) {
      link.addEventListener("keydown", (event) => {
        const direction: Direction | undefined =
          event.key === "ArrowUp" ? "up" : event.key === "ArrowDown" ? "down" : undefined;
        if (!direction || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const to = keyboardTarget(groups, group.id, tab.id, direction);
        if (to) dispatch({ type: "moveTab", fromGroupId: group.id, tabId: tab.id, ...to });
      });
    }
    item.append(
      favicon(tab.url),
      link,
      button("×", "remove", "Remove without opening", () =>
        dispatch({ type: "deleteTab", groupId: group.id, tabId: tab.id }),
      ),
    );
    list.append(item);
  }
  if (movable) acceptDrops(list, group, dispatch);

  section.append(head, list);
  return section;
}

/**
 * Renders the list into `container` and updates the header. A `query` with text shows only
 * what `filterGroups` lets through and hides Restore all.
 */
export function render(
  state: ParkdState,
  container: HTMLElement,
  summary: HTMLElement,
  restoreAll: HTMLButtonElement,
  dispatch: Dispatch,
  query = "",
): void {
  const groups = sortedGroups(state);
  const tabCount = groups.reduce((n, group) => n + group.tabs.length, 0);
  const filtered = query.trim() !== "";
  const visible = filterGroups(groups, query);

  if (tabCount === 0) summary.textContent = "";
  else if (filtered) {
    const shownCount = visible.reduce((n, { shown }) => n + shown.length, 0);
    summary.textContent = `${shownCount} of ${plural(tabCount, "tab")} match`;
  } else summary.textContent = `${plural(tabCount, "tab")} in ${plural(groups.length, "group")}`;
  restoreAll.hidden = tabCount === 0 || filtered;

  if (groups.length === 0) {
    const empty = el("div", "empty");
    empty.append(
      el("p", "empty-title", "Nothing is parked."),
      el("p", "empty-hint", "Click the parkd icon in the toolbar to park this window's tabs here."),
    );
    container.replaceChildren(empty);
    return;
  }

  // Re-rendering replaces every row; keep focus on the same tab, e.g. after a keyboard move.
  const active = document.activeElement;
  const focusedTab = container.contains(active)
    ? active?.closest<HTMLElement>(".tab")?.dataset.tabId
    : undefined;

  if (visible.length === 0) {
    const none = el("div", "empty");
    none.append(el("p", "empty-title", "No tabs match."));
    container.replaceChildren(none);
    return;
  }

  container.replaceChildren(
    ...visible.map(({ group, shown }) => renderGroup(group, shown, groups, dispatch, !filtered)),
  );

  if (focusedTab !== undefined) {
    const row = [...container.querySelectorAll<HTMLElement>(".tab")].find(
      (node) => node.dataset.tabId === focusedTab,
    );
    row?.querySelector<HTMLElement>(".tab-link")?.focus();
  }
}
