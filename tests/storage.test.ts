import { describe, it, expect } from "vitest";
import { createMemoryStorage, createStore, onStorageError, storageKey } from "../src/lib/storage";

describe("storage", () => {
  it("namespaces keys", () => {
    expect(storageKey("settings")).toBe("jee_tracker_settings_v1");
  });

  it("reads and writes JSON values", () => {
    const store = createStore(createMemoryStorage(), null);
    store.write("k", { a: 1 });
    expect(store.read<{ a: number }>("k")).toEqual({ a: 1 });
  });

  it("reports a failed write but keeps the value in memory", () => {
    const mem = createMemoryStorage();
    mem.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    const store = createStore(mem, null);
    const messages: string[] = [];
    const off = onStorageError((message) => messages.push(message));
    store.write("k", { a: 1 });
    off();
    expect(store.read<{ a: number }>("k")).toEqual({ a: 1 });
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
    store.write("k", 1);
    expect(messages).toHaveLength(0);
  });

  it("returns undefined for missing/corrupt values", () => {
    const mem = createMemoryStorage();
    mem.setItem("bad", "{not json");
    const store = createStore(mem, null);
    expect(store.read("missing")).toBeUndefined();
    expect(store.read("bad")).toBeUndefined();
  });
});
