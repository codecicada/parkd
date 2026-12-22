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
  /** The toolbar badge as `chrome.action` last set it. */
  badge: { text?: string; color?: string; textColor?: string };
  /** Fires `runtime.onStartup` or `runtime.onInstalled`, as Chrome does at start-up or install. */
  fire: { startup(): void; installed(): void };
}

/** A `chrome.events.Event` stand-in: listeners are called in order, synchronously. */
function fakeEvent<A extends unknown[]>() {
  const listeners: ((...args: A) => void)[] = [];
  return {
    addListener: (listener: (...args: A) => void) => listeners.push(listener),
    fire: (...args: A) => listeners.forEach((listener) => listener(...args)),
  };
}

type StorageChanges = Record<string, { oldValue?: unknown; newValue?: unknown }>;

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
  const badge: FakeChrome["badge"] = {};
  const onChanged = fakeEvent<[StorageChanges, string]>();
  const onStartup = fakeEvent<[]>();
  const onInstalled = fakeEvent<[]>();

  // Writes the items into `area` and tells `storage.onChanged` listeners, as Chrome does.
  const write = (target: Record<string, unknown>, areaName: string, items: Record<string, unknown>) => {
    const changes: StorageChanges = {};
    for (const [key, value] of Object.entries(items)) {
      changes[key] = { oldValue: structuredClone(target[key]), newValue: structuredClone(value) };
      target[key] = structuredClone(value);
    }
    onChanged.fire(changes, areaName);
  };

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
    action: {
      setBadgeText: async ({ text }: { text: string }) => {
        badge.text = text;
      },
      setBadgeBackgroundColor: async ({ color }: { color: string }) => {
        badge.color = color;
      },
      setBadgeTextColor: async ({ color }: { color: string }) => {
        badge.textColor = color;
      },
    },
    runtime: {
      id: "parkd-test",
      onStartup: { addListener: onStartup.addListener },
      onInstalled: { addListener: onInstalled.addListener },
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
      onChanged: { addListener: onChanged.addListener },
      local: {
        get: async (key: string) => (key in storage ? { [key]: structuredClone(storage[key]) } : {}),
        set: async (items: Record<string, unknown>) => {
          if (failWrite) {
            failWrite = false;
            throw new Error("QUOTA_BYTES quota exceeded");
          }
          write(storage, "local", items);
        },
      },
      session: {
        get: async (key: string) => (key in session ? { [key]: structuredClone(session[key]) } : {}),
        set: async (items: Record<string, unknown>) => {
          write(session, "session", items);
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
    badge,
    fire: { startup: () => onStartup.fire(), installed: () => onInstalled.fire() },
    failNextWrite: () => {
      failWrite = true;
    },
    failOpening: (url) => {
      unopenable.add(url);
    },
  };
}
