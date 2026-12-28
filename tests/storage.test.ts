import { describe, it, expect } from "vitest";
import {
  createMemoryStorage,
  createStore,
  isStorageKey,
  onStorageError,
  storageKey,
  type StoreEventTargetLike,
} from "../src/lib/storage";

function createEventTarget(): StoreEventTargetLike & { listenerCount(): number } {
  const listeners = new Map<string, Set<(event: Event) => void>>();
  return {
    dispatchEvent(event: Event): boolean {
      for (const listener of listeners.get(event.type) ?? []) listener(event);
      return true;
    },
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(listener);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    listenerCount() {
      let count = 0;
      for (const set of listeners.values()) count += set.size;
      return count;
    },
  };
}

describe("storage", () => {
  it("namespaces keys", () => {
    expect(storageKey("settings")).toBe("jee_tracker_settings_v1");
  });

  it("recognises the JEE Tracker namespace", () => {
    expect(isStorageKey(storageKey("settings"))).toBe(true);
    expect(isStorageKey("jee_tracker_")).toBe(false);
    expect(isStorageKey("jee_study_sessions_v1")).toBe(true);
    expect(isStorageKey("theme")).toBe(false);
    expect(isStorageKey("other_app_settings")).toBe(false);
  });

  it("reads and writes JSON values", () => {
    const store = createStore(createMemoryStorage(), null);
    const key = storageKey("k");
    store.write(key, { a: 1 });
    expect(store.read<{ a: number }>(key)).toEqual({ a: 1 });
  });

  it("strict writes surface storage failures instead of reporting success", () => {
    const mem = createMemoryStorage();
    mem.setItem = () => { throw new Error("QuotaExceededError"); };
    const store = createStore(mem, null);
    expect(() => store.writeStrict(storageKey("study"), [])).toThrow("QuotaExceededError");
  });

  it("reads the latest persisted value even after a stale cache read", () => {
    const mem = createMemoryStorage();
    const key = storageKey("study");
    const store = createStore(mem, null);
    store.writeStrict(key, ["first"]);
    expect(store.read(key)).toEqual(["first"]);
    mem.setItem(key, JSON.stringify(["other-tab"]));
    expect(store.readFresh(key)).toEqual(["other-tab"]);
  });

  it("reports a failed write but keeps the value in memory", () => {
    const mem = createMemoryStorage();
    mem.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    const store = createStore(mem, null);
    const messages: string[] = [];
    const off = onStorageError((message) => messages.push(message));
    const key = storageKey("k");
    store.write(key, { a: 1 });
    off();
    expect(store.read<{ a: number }>(key)).toEqual({ a: 1 });
    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("Couldn’t save");
  });

  it("stops reporting after unsubscribe", () => {
    const mem = createMemoryStorage();
    mem.setItem = () => {
      throw new Error("nope");
    };
    const store = createStore(mem, null);
    const messages: string[] = [];
    const off = onStorageError((message) => messages.push(message));
    off();
    store.write(storageKey("k"), 1);
    expect(messages).toHaveLength(0);
  });

  it("returns undefined for missing/corrupt values", () => {
    const mem = createMemoryStorage();
    const bad = storageKey("bad");
    mem.setItem(bad, "{not json");
    const store = createStore(mem, null);
    expect(store.read(storageKey("missing"))).toBeUndefined();
    expect(store.read(bad)).toBeUndefined();
  });

  describe("namespace isolation", () => {
    it("never reads unrelated localStorage keys", () => {
      const mem = createMemoryStorage();
      mem.setItem("theme", JSON.stringify("dark"));
      mem.setItem("other_app_user", JSON.stringify({ id: 1 }));
      const store = createStore(mem, null);
      expect(store.read("theme")).toBeUndefined();
      expect(store.read("other_app_user")).toBeUndefined();
      expect(store.keys()).toEqual([]);
    });

    it("refuses to write or remove unrelated keys", () => {
      const mem = createMemoryStorage();
      mem.setItem("theme", JSON.stringify("dark"));
      const store = createStore(mem, null);
      expect(() => store.write("theme", "light")).toThrow(/namespace/);
      expect(() => store.remove("theme")).toThrow(/namespace/);
      expect(mem.getItem("theme")).toBe(JSON.stringify("dark"));
    });

    it("lists only JEE Tracker keys", () => {
      const mem = createMemoryStorage();
      mem.setItem("theme", "dark");
      const store = createStore(mem, null);
      store.write(storageKey("settings"), { theme: "light" });
      store.write(storageKey("videos"), []);
      expect(store.keys().sort()).toEqual([storageKey("settings"), storageKey("videos")].sort());
    });

    it("clear removes only JEE Tracker keys", () => {
      const mem = createMemoryStorage();
      mem.setItem("theme", "dark");
      mem.setItem("other_app", "keep me");
      const store = createStore(mem, null);
      store.write(storageKey("settings"), { theme: "light" });
      store.write(storageKey("videos"), []);
      store.clear();
      expect(store.keys()).toEqual([]);
      expect(mem.getItem("theme")).toBe("dark");
      expect(mem.getItem("other_app")).toBe("keep me");
    });
  });

  describe("subscriber notifications", () => {
    it("notifies each subscriber exactly once per update", () => {
      const store = createStore(createMemoryStorage(), createEventTarget());
      let first = 0;
      let second = 0;
      let third = 0;
      const off1 = store.subscribe(() => first++);
      const off2 = store.subscribe(() => second++);
      const off3 = store.subscribe(() => third++);
      store.write(storageKey("a"), 1);
      expect([first, second, third]).toEqual([1, 1, 1]);
      store.remove(storageKey("a"));
      expect([first, second, third]).toEqual([2, 2, 2]);
      off1();
      off2();
      off3();
    });

    it("notifies subscribers once for a batched transaction or clear", () => {
      const store = createStore(createMemoryStorage(), createEventTarget());
      store.write(storageKey("a"), 1);
      store.write(storageKey("b"), 2);
      let calls = 0;
      const off = store.subscribe(() => calls++);
      store.transaction((tx) => {
        tx.write(storageKey("a"), 10);
        tx.write(storageKey("b"), 20);
        tx.write(storageKey("c"), 30);
      });
      expect(calls).toBe(1);
      store.clear();
      expect(calls).toBe(2);
      off();
    });

    it("stops notifying after unsubscribe and can resubscribe without duplicates", () => {
      const store = createStore(createMemoryStorage(), createEventTarget());
      let calls = 0;
      const off1 = store.subscribe(() => calls++);
      off1();
      off1(); // double unsubscribe is harmless
      store.write(storageKey("a"), 1);
      expect(calls).toBe(0);

      const off2 = store.subscribe(() => calls++);
      store.write(storageKey("a"), 2);
      expect(calls).toBe(1);
      off2();
    });

    it("keeps notifying healthy subscribers when one throws", () => {
      const store = createStore(createMemoryStorage(), createEventTarget());
      let healthy = 0;
      store.subscribe(() => {
        throw new Error("broken listener");
      });
      store.subscribe(() => healthy++);
      expect(() => store.write(storageKey("a"), 1)).not.toThrow();
      expect(healthy).toBe(1);
    });
  });

  describe("transactions", () => {
    it("aborts before writing when a previous value cannot be read", () => {
      const mem = createMemoryStorage();
      const a = storageKey("a");
      const b = storageKey("b");
      mem.setItem(a, JSON.stringify("original-a"));
      const originalGet = mem.getItem.bind(mem);
      mem.getItem = (key: string) => {
        if (key === b) throw new Error("Storage read failed");
        return originalGet(key);
      };
      const store = createStore(mem, null);
      expect(() =>
        store.transaction((tx) => {
          tx.write(a, "changed-a");
          tx.write(b, "new-b");
        }),
      ).toThrow("Storage read failed");
      expect(originalGet(a)).toBe(JSON.stringify("original-a"));
      expect(originalGet(b)).toBeNull();
    });

    it("applies all changes and emits once", () => {
      const store = createStore(createMemoryStorage(), null);
      let calls = 0;
      store.subscribe(() => calls++);
      store.transaction((tx) => {
        tx.write(storageKey("a"), { n: 1 });
        tx.write(storageKey("b"), [1, 2]);
      });
      expect(store.read(storageKey("a"))).toEqual({ n: 1 });
      expect(store.read(storageKey("b"))).toEqual([1, 2]);
      expect(calls).toBe(1);
    });

    it("rolls back every key if storage fails part-way", () => {
      const mem = createMemoryStorage();
      const a = storageKey("a");
      const b = storageKey("b");
      mem.setItem(a, JSON.stringify("original-a"));
      const originalSet = mem.setItem.bind(mem);
      mem.setItem = (key: string, value: string) => {
        if (key === b) throw new Error("QuotaExceededError");
        originalSet(key, value);
      };
      const store = createStore(mem, null);
      expect(() =>
        store.transaction((tx) => {
          tx.write(a, "changed-a");
          tx.remove(storageKey("c"));
          tx.write(b, "new-b");
        }),
      ).toThrow();
      expect(mem.getItem(a)).toBe(JSON.stringify("original-a"));
      expect(mem.getItem(b)).toBeNull();
      expect(mem.getItem(storageKey("c"))).toBeNull();
      expect(store.read(a)).toBe("original-a");
      expect(store.read(b)).toBeUndefined();
    });

    it("does not touch storage for unrelated keys", () => {
      const store = createStore(createMemoryStorage(), null);
      expect(() => store.transaction((tx) => tx.write("foreign", 1))).toThrow(/namespace/);
      expect(() => store.transaction((tx) => tx.remove("foreign"))).toThrow(/namespace/);
    });
  });
});
