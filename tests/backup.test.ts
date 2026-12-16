import { describe, it, expect } from "vitest";
import { createMemoryStorage, createStore, storageKey } from "../src/lib/storage";
import { exportBackup, importBackup } from "../src/lib/backup";

describe("backup", () => {
  it("round-trips stored data", () => {
    const a = createStore(createMemoryStorage(), null);
    a.write(storageKey("settings"), { theme: "dark" });
    const backup = exportBackup(a);

    const b = createStore(createMemoryStorage(), null);
    const result = importBackup(b, backup);
    expect(result.imported).toContain(storageKey("settings"));
    expect(b.read(storageKey("settings"))).toEqual({ theme: "dark" });
  });

  it("rejects invalid backup files", () => {
    const store = createStore(createMemoryStorage(), null);
    expect(() => importBackup(store, {} as never)).toThrow();
  });
});
