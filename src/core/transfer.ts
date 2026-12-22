import { cleanName, sortedGroups } from "./groups";
import type { ParkdState } from "./types";

/** One imported tab, before it gets an ID. */
export interface ImportedTab {
  url: string;
  title: string;
}

/** One imported group: its tabs, and its name when a `# name` line gave one. */
export interface ImportedBlock {
  name?: string;
  tabs: ImportedTab[];
}

export interface ParsedImport {
  /** One entry per group, each with at least one tab. */
  blocks: ImportedBlock[];
  /** Non-blank lines that were not imported. */
  skipped: number;
}

const SEPARATOR = " | ";
const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "file:", "ftp:"]);

const oneLine = (text: string) => text.replace(/\s*[\r\n]+\s*/g, " ").trim();

const NAME_MARK = "#";

/**
 * Every parked tab as `URL | title` lines, groups newest first, a blank line between groups.
 * A named group starts with a `# name` line.
 */
export function formatExport(state: ParkdState): string {
  return sortedGroups(state)
    .map((group) => {
      const lines = group.tabs.map((tab) => `${tab.url}${SEPARATOR}${oneLine(tab.title)}`);
      if (group.name !== undefined) lines.unshift(`${NAME_MARK} ${oneLine(group.name)}`);
      return lines.join("\n");
    })
    .join("\n\n");
}

function parseLine(line: string): ImportedTab | undefined {
  const at = line.indexOf(SEPARATOR);
  const rawUrl = (at === -1 ? line : line.slice(0, at)).trim();
  const title = at === -1 ? "" : line.slice(at + SEPARATOR.length).trim();
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return undefined;
  }
  if (!ALLOWED_PROTOCOLS.has(url.protocol)) return undefined;
  return { url: url.href, title: title || url.href };
}

/**
 * Reads `URL | title` lines; a blank line ends a group, and a `# name` line ends one and
 * names the next. Lines that do not parse are counted, never guessed, and so is a name
 * line that no tab follows.
 */
export function parseImport(text: string): ParsedImport {
  const blocks: ImportedBlock[] = [];
  let current: ImportedTab[] = [];
  let nameLine: { name?: string } | undefined;
  let skipped = 0;

  const endBlock = () => {
    if (current.length > 0) {
      const name = nameLine?.name;
      blocks.push(name === undefined ? { tabs: current } : { name, tabs: current });
    } else if (nameLine) {
      skipped++;
    }
    current = [];
    nameLine = undefined;
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === "") {
      endBlock();
      continue;
    }
    if (line.startsWith(NAME_MARK)) {
      endBlock();
      nameLine = { name: cleanName(line.slice(NAME_MARK.length)) };
      continue;
    }
    const tab = parseLine(line);
    if (tab) current.push(tab);
    else skipped++;
  }
  endBlock();

  return { blocks, skipped };
}
