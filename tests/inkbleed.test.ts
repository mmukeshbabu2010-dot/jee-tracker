import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  applyThemeWithInkBleed,
  queueInkOrigin,
  takeQueuedInkOrigin,
  INK_MIN_FRAME_MS,
  shouldBuildInkFrame,
} from "../src/lib/inkbleed";
import {
  INK_MIN_FRAME_MS as MINI_MIN_FRAME_MS,
  shouldBuildInkFrame as miniShouldBuildInkFrame,
} from "../mini-app/inkbleed.js";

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

  it("throttles ink mask rebuilds to stay above 24 fps", () => {
    // Interval between rebuilds must stay under 1000/24 ms.
    expect(INK_MIN_FRAME_MS).toBeLessThanOrEqual(1000 / 24);
    expect(1000 / INK_MIN_FRAME_MS).toBeGreaterThanOrEqual(24);

    const last = 100;
    expect(shouldBuildInkFrame(last + 16, last)).toBe(false);
    expect(shouldBuildInkFrame(last + 32, last)).toBe(false);
    expect(shouldBuildInkFrame(last + INK_MIN_FRAME_MS, last)).toBe(true);
    expect(shouldBuildInkFrame(last + 60, last)).toBe(true);
  });

  it("keeps the mini-app ink transition on the same frame budget", () => {
    expect(MINI_MIN_FRAME_MS).toBe(INK_MIN_FRAME_MS);
    expect(miniShouldBuildInkFrame(130, 100)).toBe(false);
    expect(miniShouldBuildInkFrame(133, 100)).toBe(true);
  });

  it("precomputes the static noise field and throttles both implementations", () => {
    for (const path of ["src/lib/inkbleed.ts", "mini-app/inkbleed.js"]) {
      const source = readFileSync(resolve(process.cwd(), path), "utf8");
      expect(source).toContain("buildNoiseField");
      expect(source).toContain("shouldBuildInkFrame(now, lastBuiltAt)");
      expect(source).toContain("done || shouldBuildInkFrame");
      expect(source).toMatch(/MASK_W = 128/);
      expect(source).not.toContain("MASK_W = 160");
    }
  });
});
