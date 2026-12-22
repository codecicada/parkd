import { describe, expect, it } from "vitest";
import manifest from "../public/manifest.json?raw";

interface Command {
  suggested_key?: Record<string, string>;
}

const commands = (JSON.parse(manifest) as { commands?: Record<string, Command> }).commands;

// Chrome's rules for a suggested key: Ctrl or Alt but not both, optional Shift, one key.
const KEYS = new Set([
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  "Comma",
  "Period",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Space",
  "Insert",
  "Delete",
  "Up",
  "Down",
  "Left",
  "Right",
]);

/** Why Chrome would refuse a suggested key, or `undefined` when it is valid. */
function keyProblem(shortcut: string): string | undefined {
  const parts = shortcut.split("+");
  const key = parts.pop()!;
  const modifiers = new Set(parts);
  if (!KEYS.has(key)) return `"${key}" is not a key Chrome accepts`;
  if (parts.length !== modifiers.size) return "a modifier is repeated";
  for (const modifier of modifiers) {
    if (!["Ctrl", "Alt", "Shift"].includes(modifier)) return `"${modifier}" is not a modifier`;
  }
  const ctrl = modifiers.has("Ctrl");
  const alt = modifiers.has("Alt");
  if (ctrl && alt) return "Ctrl and Alt together clash with AltGr";
  if (!ctrl && !alt) return "it needs Ctrl or Alt";
  return undefined;
}

describe("keyboard shortcut", () => {
  it("suggests Alt+Shift+Period for the toolbar action", () => {
    expect(commands?._execute_action?.suggested_key?.default).toBe("Alt+Shift+Period");
  });

  it("suggests only keys Chrome accepts", () => {
    for (const command of Object.values(commands ?? {})) {
      for (const shortcut of Object.values(command.suggested_key ?? {})) {
        expect(keyProblem(shortcut), shortcut).toBeUndefined();
      }
    }
  });
});

describe("keyProblem", () => {
  it.each(["Alt+Shift+Period", "Ctrl+Shift+Comma", "Alt+1"])("accepts %s", (shortcut) => {
    expect(keyProblem(shortcut)).toBeUndefined();
  });

  it.each([
    ["Ctrl+Alt+P", "AltGr"],
    ["alt+shift+p", "not a key"],
    ["Alt+Shift+p", "not a key"],
    ["Shift+P", "Ctrl or Alt"],
    ["Alt+Alt+P", "repeated"],
    ["Meta+P", "not a modifier"],
  ])("rejects %s", (shortcut, reason) => {
    expect(keyProblem(shortcut)).toContain(reason);
  });
});
