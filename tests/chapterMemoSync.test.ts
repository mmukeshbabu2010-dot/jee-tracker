import { describe, expect, it } from "vitest";
import { shouldDeferExternalMemoUpdate } from "../src/lib/chapterStudy";

describe("chapter memo synchronization", () => {
  it("defers external changes while a locally edited memo is focused", () => {
    expect(shouldDeferExternalMemoUpdate(true, true)).toBe(true);
  });

  it("accepts external changes when the memo is not actively edited", () => {
    expect(shouldDeferExternalMemoUpdate(false, true)).toBe(false);
    expect(shouldDeferExternalMemoUpdate(true, false)).toBe(false);
  });
});
