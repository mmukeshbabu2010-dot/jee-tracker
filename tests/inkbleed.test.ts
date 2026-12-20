import { describe, it, expect, vi } from "vitest";
import {
  applyThemeWithInkBleed,
  queueInkOrigin,
  takeQueuedInkOrigin,
} from "../src/lib/inkbleed";

describe("inkbleed theme transition", () => {
  it("queues and consumes the trigger origin exactly once", () => {
    const origin = { x: 120, y: 80 };
    queueInkOrigin(origin);
    expect(takeQueuedInkOrigin()).toBe(origin);
    expect(takeQueuedInkOrigin()).toBeUndefined();
  });

  it("ignores a stale queued origin from an earlier change", () => {
    vi.useFakeTimers();
    try {
      queueInkOrigin({ x: 10, y: 10 });
      vi.advanceTimersByTime(5000);
      expect(takeQueuedInkOrigin()).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it("applies the theme immediately when no document/View Transition exists", async () => {
    const applied: string[] = [];
    await applyThemeWithInkBleed("dark", { x: 10, y: 10 }, (theme) => applied.push(theme));
    expect(applied).toEqual(["dark"]);
  });
});
