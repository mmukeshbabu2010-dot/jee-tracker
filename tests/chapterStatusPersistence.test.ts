import { describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/store", async () => {
  const { createMemoryStorage, createStore } = await import("../src/lib/storage");
  const storage = createMemoryStorage();
  storage.setItem = () => { throw new Error("QuotaExceededError"); };
  return { store: createStore(storage, null) };
});

import { setChapterStudyStatus } from "../src/lib/chapterStudy";

describe("chapter status persistence", () => {
  it("returns false when a status update cannot be persisted", () => {
    expect(setChapterStudyStatus("P01", "theory", "completed")).toBe(false);
  });
});
