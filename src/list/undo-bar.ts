import type { DeleteReceipt } from "../chrome/actions";

export const UNDO_SHOWN_MS = 5000;

interface Showing {
  token: string;
  onUndo: (token: string) => void;
  timer: ReturnType<typeof setTimeout>;
}

const showing = new WeakMap<HTMLElement, Showing>();
const wired = new WeakSet<HTMLElement>();

/**
 * Offers Undo for the latest delete: says how many tabs went, focuses the button and hides
 * after 5 s. A newer delete takes over the bar and restarts the timer.
 */
export function showUndo(
  bar: HTMLElement,
  receipt: DeleteReceipt,
  onUndo: (token: string) => void,
): void {
  const button = bar.querySelector("button")!;
  if (!wired.has(bar)) {
    wired.add(bar);
    button.addEventListener("click", () => {
      const current = showing.get(bar);
      if (!current) return;
      hide(bar);
      current.onUndo(current.token);
    });
  }

  const previous = showing.get(bar);
  if (previous) clearTimeout(previous.timer);
  showing.set(bar, {
    token: receipt.token,
    onUndo,
    timer: setTimeout(() => hide(bar), UNDO_SHOWN_MS),
  });

  bar.querySelector(".undo-message")!.textContent =
    receipt.count === 1 ? "Deleted 1 tab" : `Deleted ${receipt.count} tabs`;
  button.hidden = false;
  bar.classList.add("shown");
  button.focus();
}

/** Hides the bar; focus on its button moves to the list, so it never drops to the body. */
function hide(bar: HTMLElement): void {
  const current = showing.get(bar);
  if (current) clearTimeout(current.timer);
  showing.delete(bar);

  const button = bar.querySelector("button")!;
  const hadFocus = document.activeElement === button;
  bar.querySelector(".undo-message")!.textContent = "";
  button.hidden = true;
  bar.classList.remove("shown");
  if (hadFocus) {
    const target =
      document.querySelector<HTMLElement>(".tab-link") ?? document.getElementById("summary");
    target?.focus();
  }
}
