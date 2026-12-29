import { describe, expect, it } from "vitest";
import { createMemoryStorage, createStore, storageKey } from "../src/lib/storage";
import {
  createSubmission,
  feedbackProblems,
  feedbackToGitHubUrl,
  feedbackToText,
  normalizeSubmission,
  type FeedbackDraft,
} from "../src/lib/feedback";
import { exportBackup, importBackup, validateBackup } from "../src/lib/backup";

const DIAG = { appVersion: "1.4.0-beta.2", platform: "Android" as const, theme: "dark" };

function draft(overrides: Partial<FeedbackDraft> = {}): FeedbackDraft {
  return {
    kind: "general",
    category: "UI/UX Improvement",
    subject: "Buttons are small",
    description: "The study log button is hard to tap on my phone.",
    rating: 4,
    quickLikes: "",
    quickImprove: "",
    quickNext: "",
    expected: "",
    actual: "",
    steps: "",
    contactEmail: "",
    screenshot: null,
    ...overrides,
  };
}

describe("feedback validation", () => {
  it("accepts a complete general feedback draft", () => {
    expect(feedbackProblems(draft())).toEqual([]);
  });

  it("requires subject and description", () => {
    const problems = feedbackProblems(draft({ subject: " ", description: "" }));
    expect(problems.some((p) => p.includes("subject"))).toBe(true);
    expect(problems.some((p) => p.includes("Describe"))).toBe(true);
  });

  it("validates rating bounds and optional email format", () => {
    expect(feedbackProblems(draft({ rating: 0 })).some((p) => p.includes("1 and 5"))).toBe(true);
    expect(feedbackProblems(draft({ rating: 6 })).some((p) => p.includes("1 and 5"))).toBe(true);
    expect(feedbackProblems(draft({ rating: null, contactEmail: "" }))).toEqual([]);
    expect(feedbackProblems(draft({ contactEmail: "not-an-email" })).some((p) => p.includes("email"))).toBe(true);
    expect(feedbackProblems(draft({ contactEmail: "a@b.co" }))).toEqual([]);
  });

  it("bug reports require expected and actual behaviour", () => {
    const bug = draft({ kind: "bug", category: "Bug Report", expected: "", actual: "" });
    const problems = feedbackProblems(bug);
    expect(problems.some((p) => p.includes("Expected"))).toBe(true);
    expect(problems.some((p) => p.includes("Actual"))).toBe(true);
    expect(
      feedbackProblems({ ...bug, expected: "Timer keeps running", actual: "Timer resets" }),
    ).toEqual([]);
  });

  it("rejects oversized screenshots", () => {
    const huge = { name: "x.jpg", dataUrl: "data:image/jpeg;base64," + "A".repeat(500_000) };
    expect(feedbackProblems(draft({ screenshot: huge })).some((p) => p.includes("too large"))).toBe(true);
  });
});

describe("feedback submissions", () => {
  it("creates a submission with diagnostics and safe defaults", () => {
    const sub = createSubmission(draft(), DIAG, new Date("2026-12-29T10:00:00Z"));
    expect(sub.kind).toBe("general");
    expect(sub.diagnostics).toEqual(DIAG);
    expect(sub.status).toBe("under-review");
    expect(sub.delivery).toBe("saved");
    expect(sub.rating).toBe(4);
  });

  it("derives kind from category", () => {
    expect(createSubmission(draft({ category: "Bug Report" }), DIAG).kind).toBe("bug");
    expect(createSubmission(draft({ category: "Feature Request" }), DIAG).kind).toBe("feature");
  });

  it("builds a prefilled GitHub issue URL with the right label", () => {
    const sub = createSubmission(draft({ category: "Bug Report", kind: "bug", expected: "Works", actual: "Crashes" }), DIAG);
    const url = new URL(feedbackToGitHubUrl(sub));
    expect(url.origin + url.pathname).toBe("https://github.com/mmukeshbabu2010-dot/jee-tracker/issues/new");
    expect(url.searchParams.get("labels")).toBe("bug");
    expect(url.searchParams.get("title")).toContain("[Bug]");
    expect(url.searchParams.get("body")).toContain("Expected behaviour");
    expect(url.searchParams.get("body")).toContain("Platform: Android");
  });

  it("feature requests get the enhancement label", () => {
    const sub = createSubmission(draft({ category: "Feature Request" }), DIAG);
    expect(new URL(feedbackToGitHubUrl(sub)).searchParams.get("labels")).toBe("enhancement");
  });

  it("text bundle includes diagnostics but no screenshot bytes", () => {
    const sub = createSubmission(
      draft({ screenshot: { name: "crop.png", dataUrl: "data:image/png;base64,AAAAsecretbytes" } }),
      DIAG,
    );
    const text = feedbackToText(sub);
    expect(text).toContain("crop.png");
    expect(text).not.toContain("AAAAsecretbytes");
    expect(text).toContain("1.4.0-beta.2");
  });

  it("strict normalization drops malformed submissions", () => {
    expect(normalizeSubmission(null)).toBeNull();
    expect(normalizeSubmission({ id: "x", kind: "general", category: "Nope", subject: "s", description: "d" })).toBeNull();
    const good = createSubmission(draft(), DIAG);
    expect(normalizeSubmission({ ...good, rating: 9 })?.rating).toBeNull();
    expect(normalizeSubmission({ ...good, screenshot: { name: "a", dataUrl: "data:image/png;base64," + "A".repeat(600_000) } })?.screenshot).toBeNull();
  });

  it("round-trips through backup and rejects tampered feedback in backups", () => {
    const sub = createSubmission(draft(), DIAG);
    const store = createStore(createMemoryStorage(), null);
    store.write(storageKey("feedback"), [sub]);
    const backup = exportBackup(store);
    const target = createStore(createMemoryStorage(), null);
    importBackup(target, backup);
    expect(target.read<typeof sub[]>(storageKey("feedback"))).toHaveLength(1);

    expect(() =>
      validateBackup({
        version: 1,
        exportedAt: "2026-12-29T10:00:00.000Z",
        data: { [storageKey("feedback")]: [{ bogus: true }] },
      }),
    ).toThrow(/feedback/);
  });
});
