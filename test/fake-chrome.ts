/** In-memory stand-in for the parts of `chrome.*` parkd uses. */

export const EXTENSION_ORIGIN = "chrome-extension://parkd-test/";

export interface FakeTab {
  id: number;
  windowId: number;
  url: string;
  title: string;
  pinned: boolean;
  active: boolean;
  highlighted: boolean;
}

export interface FakeChrome {
  api: typeof chrome;
  tabs: FakeTab[];
  storage: Record<string, unknown>;
  /** Contents of `chrome.storage.session`, kept apart from `storage.local`. */
  session: Record<string, unknown>;
  /** Makes the next `storage.local.set` reject. */
  failNextWrite(): void;
  /** Ids of the windows `windows.create` opened, in order. */
  windows: number[];
  /** Makes `tabs.create` and `windows.create` reject for this URL. */
  failOpening(url: string): void;
  addTab(tab: Partial<FakeTab> & { url: string; windowId?: number }): FakeTab;
}

export function installFakeChrome(): FakeChrome {
  let nextId = 1;
  // Window 1 is the one the tests run the list page in.
  let nextWindowId = 2;
  const windows: number[] = [];
  let failWrite = false;
  const unopenable = new Set<string>();
  const tabs: FakeTab[] = [];
  const storage: Record<string, unknown> = {};
  const session: Record<string, unknown> = {};

  const addTab: FakeChrome["addTab"] = (tab) => {
    const created: FakeTab = {
      id: nextId++,
      windowId: 1,
      title: tab.url,
      pinned: false,
      active: false,
      highlighted: false,
      ...tab,
    };
    tabs.push(created);
    return created;
  };

  // Activating a tab, as Chrome does, also makes it the window's only highlighted tab.
  const setActive = (tab: FakeTab) => {
    for (const other of tabs) {
      if (other.windowId !== tab.windowId) continue;
      other.active = false;
      other.highlighted = false;
    }
    tab.active = true;
    tab.highlighted = true;
  };

  const api = {
    runtime: {
      id: "parkd-test",
      getURL: (path: string) => EXTENSION_ORIGIN + path,
    },
    tabs: {
      query: async ({ windowId }: { windowId?: number }) =>
        tabs.filter((tab) => windowId === undefined || tab.windowId === windowId).map((t) => ({ ...t })),
      create: async ({ windowId, url, active }: { windowId: number; url: string; active?: boolean }) => {
        if (unopenable.has(url)) throw new Error(`cannot open ${url}`);
        const tab = addTab({ windowId, url });
        if (active !== false) setActive(tab);
        return { ...tab };
      },
      update: async (id: number, { active }: { active?: boolean }) => {
        const tab = tabs.find((t) => t.id === id);
        if (!tab) throw new Error(`No tab with id: ${id}`);
        if (active) setActive(tab);
        return { ...tab };
      },
      remove: async (ids: number | number[]) => {
        const list = Array.isArray(ids) ? ids : [ids];
        const missing = list.find((id) => !tabs.some((t) => t.id === id));
        if (missing !== undefined) throw new Error(`No tab with id: ${missing}`);
        for (const id of list) tabs.splice(tabs.findIndex((t) => t.id === id), 1);
      },
    },
    windows: {
      create: async ({ url, focused }: { url: string; focused?: boolean }) => {
        if (unopenable.has(url)) throw new Error(`cannot open ${url}`);
        const id = nextWindowId++;
        windows.push(id);
        const tab = addTab({ windowId: id, url });
        setActive(tab);
        return { id, focused: focused ?? true, tabs: [{ ...tab }] };
      },
    },
    storage: {
      local: {
        get: async (key: string) => (key in storage ? { [key]: structuredClone(storage[key]) } : {}),
        set: async (items: Record<string, unknown>) => {
          if (failWrite) {
            failWrite = false;
            throw new Error("QUOTA_BYTES quota exceeded");
          }
          for (const [key, value] of Object.entries(items)) storage[key] = structuredClone(value);
        },
      },
      session: {
        get: async (key: string) => (key in session ? { [key]: structuredClone(session[key]) } : {}),
        set: async (items: Record<string, unknown>) => {
          for (const [key, value] of Object.entries(items)) session[key] = structuredClone(value);
        },
        remove: async (key: string) => {
          delete session[key];
        },
      },
    },
  } as unknown as typeof chrome;

  (globalThis as { chrome?: typeof chrome }).chrome = api;

  return {
    api,
    tabs,
    storage,
    session,
    windows,
    addTab,
    failNextWrite: () => {
      failWrite = true;
    },
    failOpening: (url) => {
      unopenable.add(url);
    },
  };
}
