import { describe, it, expect, beforeEach } from "vitest";
import { dismissToast, getToasts, showToast, subscribeToasts } from "../src/lib/toast";

describe("toast queue", () => {
  beforeEach(() => {
    for (const toast of [...getToasts()]) dismissToast(toast.id);
  });

  it("adds a toast and notifies subscribers", () => {
    let calls = 0;
    const off = subscribeToasts(() => {
      calls += 1;
    });
    const id = showToast("Video removed.");
    off();
    expect(calls).toBe(1);
    expect(getToasts()).toHaveLength(1);
    expect(getToasts()[0].message).toBe("Video removed.");
    expect(getToasts()[0].tone).toBe("info");
    dismissToast(id);
    expect(getToasts()).toHaveLength(0);
  });

  it("gives undo actions a longer life than plain messages", () => {
    const withUndo = showToast("Removed", { action: { label: "Undo", run: () => {} } });
    const plain = showToast("Saved");
    const byId = Object.fromEntries(getToasts().map((toast) => [toast.id, toast]));
    expect(byId[withUndo].durationMs).toBeGreaterThan(byId[plain].durationMs);
    expect(byId[plain].durationMs).toBe(4000);
  });

  it("keeps at most three toasts on screen", () => {
    showToast("one");
    showToast("two");
    showToast("three");
    showToast("four");
    expect(getToasts()).toHaveLength(3);
    expect(getToasts().map((toast) => toast.message)).toEqual(["two", "three", "four"]);
  });
});
