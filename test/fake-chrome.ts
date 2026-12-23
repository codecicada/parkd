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
  /** The tab group it sits in; -1 for none, as Chrome reports. */
  groupId: number;
}

export interface FakeTabGroup {
  id: number;
  windowId: number;
  title: string;
  color: string;
  collapsed: boolean;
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
  /** Chrome tab groups by id, as `tabs.group` and `tabGroups.update` leave them. */
  tabGroups: Map<number, FakeTabGroup>;
  addTabGroup(group: Partial<FakeTabGroup> & { title: string; color: string }): FakeTabGroup;
  /** Optional permissions granted now; `permissions.request` grants unless `refuse` is set. */
  permissions: { granted: Set<string>; refuse: boolean };
  /** Context menu items as `contextMenus` holds them, and the errors `create` reported. */
  menus: { items: { id: string; title: string; contexts: string[] }[]; errors: string[] };
  /** Fires `contextMenus.onClicked`, as Chrome does when a menu item is chosen. */
  clickMenu(menuItemId: string, tab?: { id?: number; windowId?: number }): void;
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
  const onMenuClicked = fakeEvent<[{ menuItemId: string }, { id?: number; windowId?: number } | undefined]>();
  const menus: FakeChrome["menus"] = { items: [], errors: [] };
  const tabGroups = new Map<number, FakeTabGroup>();
  let nextGroupId = 100;
  const permissions: FakeChrome["permissions"] = { granted: new Set(), refuse: false };
  const needs = (permission: string) => {
    if (!permissions.granted.has(permission)) throw new Error(`'${permission}' permission is required`);
  };
  const addTabGroup: FakeChrome["addTabGroup"] = (group) => {
    const created: FakeTabGroup = { id: nextGroupId++, windowId: 1, collapsed: false, ...group };
    tabGroups.set(created.id, created);
    return created;
  };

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
      groupId: -1,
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
      group: async ({ tabIds, createProperties }: { tabIds: number[]; createProperties?: { windowId?: number } }) => {
        const members = tabIds.map((id) => tabs.find((t) => t.id === id));
        if (members.some((tab) => !tab)) throw new Error("No tab with id");
        const group = addTabGroup({
          title: "",
          color: "grey",
          windowId: createProperties?.windowId ?? members[0]!.windowId,
        });
        for (const tab of members) tab!.groupId = group.id;
        return group.id;
      },
      remove: async (ids: number | number[]) => {
        const list = Array.isArray(ids) ? ids : [ids];
        const missing = list.find((id) => !tabs.some((t) => t.id === id));
        if (missing !== undefined) throw new Error(`No tab with id: ${missing}`);
        for (const id of list) tabs.splice(tabs.findIndex((t) => t.id === id), 1);
      },
    },
    contextMenus: {
      // Like Chrome, a duplicate id is reported through the callback, not thrown.
      create: (props: { id: string; title: string; contexts: string[] }, callback?: () => void) => {
        if (menus.items.some((item) => item.id === props.id)) {
          menus.errors.push(`Cannot create item with duplicate id ${props.id}`);
        } else {
          menus.items.push({ id: props.id, title: props.title, contexts: [...props.contexts] });
        }
        callback?.();
        return props.id;
      },
      removeAll: async () => {
        menus.items.length = 0;
      },
      onClicked: { addListener: onMenuClicked.addListener },
    },
    tabGroups: {
      get: async (id: number) => {
        needs("tabGroups");
        const group = tabGroups.get(id);
        if (!group) throw new Error(`No group with id: ${id}.`);
        return { ...group };
      },
      update: async (id: number, props: Partial<FakeTabGroup>) => {
        needs("tabGroups");
        const group = tabGroups.get(id);
        if (!group) throw new Error(`No group with id: ${id}.`);
        Object.assign(group, props);
        return { ...group };
      },
    },
    permissions: {
      contains: async ({ permissions: wanted }: { permissions: string[] }) =>
        wanted.every((permission) => permissions.granted.has(permission)),
      request: async ({ permissions: wanted }: { permissions: string[] }) => {
        if (permissions.refuse) return false;
        wanted.forEach((permission) => permissions.granted.add(permission));
        return true;
      },
      remove: async ({ permissions: wanted }: { permissions: string[] }) => {
        wanted.forEach((permission) => permissions.granted.delete(permission));
        return true;
      },
    },
    windows: {
      WINDOW_ID_NONE: -1,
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
    tabGroups,
    addTabGroup,
    permissions,
    menus,
    clickMenu: (menuItemId, tab) => onMenuClicked.fire({ menuItemId }, tab),
    failNextWrite: () => {
      failWrite = true;
    },
    failOpening: (url) => {
      unopenable.add(url);
    },
  };
}
