// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { showUndo, UNDO_SHOWN_MS } from "./undo-bar";

let bar: HTMLElement;
let message: HTMLElement;
let button: HTMLButtonElement;
let onUndo: ReturnType<typeof vi.fn<(token: string) => void>>;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = `
    <p id="summary" tabindex="-1"></p>
    <main id="groups"><a class="tab-link" href="#">A</a></main>
    <div id="undo"><span class="undo-message" role="status"></span><button hidden>Undo</button></div>`;
  bar = document.getElementById("undo")!;
  message = bar.querySelector(".undo-message")!;
  button = bar.querySelector("button")!;
  onUndo = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
});

const shown = () => bar.classList.contains("shown") && !button.hidden;

describe("showUndo", () => {
  it("says one tab was deleted and focuses Undo", () => {
    showUndo(bar, { token: "t", count: 1 }, onUndo);

    expect(message.textContent).toBe("Deleted 1 tab");
    expect(shown()).toBe(true);
    expect(document.activeElement).toBe(button);
  });

  it("counts the tabs of a deleted group", () => {
    showUndo(bar, { token: "t", count: 3 }, onUndo);
    expect(message.textContent).toBe("Deleted 3 tabs");
  });

  it("goes away after 5 seconds", () => {
    showUndo(bar, { token: "t", count: 1 }, onUndo);

    vi.advanceTimersByTime(UNDO_SHOWN_MS - 1);
    expect(shown()).toBe(true);
    vi.advanceTimersByTime(1);

    expect(shown()).toBe(false);
    expect(message.textContent).toBe("");
    expect(UNDO_SHOWN_MS).toBe(5000);
  });

  it("restarts the timer and takes the new token on a second delete", () => {
    showUndo(bar, { token: "first", count: 1 }, onUndo);
    vi.advanceTimersByTime(4000);
    showUndo(bar, { token: "second", count: 2 }, onUndo);

    vi.advanceTimersByTime(4000);
    expect(shown()).toBe(true);
    expect(message.textContent).toBe("Deleted 2 tabs");

    button.click();
    expect(onUndo).toHaveBeenCalledExactlyOnceWith("second");
  });

  it("calls onUndo with the token and hides on Undo", () => {
    showUndo(bar, { token: "t", count: 1 }, onUndo);

    button.click();

    expect(onUndo).toHaveBeenCalledExactlyOnceWith("t");
    expect(shown()).toBe(false);
    vi.advanceTimersByTime(UNDO_SHOWN_MS);
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("moves focus to the first tab when it hides with focus on Undo", () => {
    showUndo(bar, { token: "t", count: 1 }, onUndo);
    vi.advanceTimersByTime(UNDO_SHOWN_MS);
    expect(document.activeElement).toBe(document.querySelector(".tab-link"));
  });

  it("moves focus to the summary when no tab is listed", () => {
    document.querySelector(".tab-link")!.remove();
    showUndo(bar, { token: "t", count: 1 }, onUndo);

    button.click();

    expect(document.activeElement).toBe(document.getElementById("summary"));
  });

  it("leaves focus alone when the user moved it elsewhere", () => {
    showUndo(bar, { token: "t", count: 1 }, onUndo);
    const link = document.querySelector<HTMLElement>(".tab-link")!;
    document.getElementById("summary")!.focus();

    vi.advanceTimersByTime(UNDO_SHOWN_MS);

    expect(document.activeElement).toBe(document.getElementById("summary"));
    expect(document.activeElement).not.toBe(link);
  });
});
