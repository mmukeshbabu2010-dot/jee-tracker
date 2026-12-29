import { describe, expect, it } from "vitest";
import {
  analyticsEventForPath,
  applyAnalyticsEvent,
  emptyAnalytics,
  normalizeAnalytics,
  summarizeAnalytics,
  type AnalyticsData,
} from "../src/lib/analytics";
import { buildAnonymizedExport, buildInsights } from "../src/lib/insights";
import { emptyProfile, normalizeProfile } from "../src/lib/profile";
import { createSubmission, type FeedbackDraft } from "../src/lib/feedback";

const GRANTED: AnalyticsData = { ...emptyAnalytics(), consent: "granted", consentUpdatedAt: "2026-12-29T09:00:00.000Z" };

describe("analytics consent", () => {
  it("records nothing while consent is unset or denied", () => {
    expect(applyAnalyticsEvent(emptyAnalytics(), "app_opened", "2026-12-29")).toEqual(emptyAnalytics());
    const denied = { ...GRANTED, consent: "denied" as const };
    expect(applyAnalyticsEvent(denied, "app_opened", "2026-12-29")).toEqual(denied);
  });

  it("counts events only after consent, per day and total", () => {
    const once = applyAnalyticsEvent(GRANTED, "app_opened", "2026-12-29");
    const twice = applyAnalyticsEvent(once, "feature_opened", "2026-12-29", "syllabus");
    expect(twice.totals).toEqual({ app_opened: 1, "feature_opened:syllabus": 1 });
    expect(twice.daily["2026-12-29"]).toEqual({ app_opened: 1, "feature_opened:syllabus": 1 });
    expect(twice.updatedAt).not.toBeNull();
  });

  it("normalization drops unknown events and bad counts", () => {
    const cleaned = normalizeAnalytics({
      consent: "granted",
      totals: { app_opened: 5, "feature_opened:log": 2, debug_leak: 99, progress_viewed: -3, revision_used: "x" },
      daily: { "2026-12-29": { app_opened: 1 }, "not-a-date": { app_opened: 9 } },
    });
    expect(cleaned.totals).toEqual({ app_opened: 5, "feature_opened:log": 2 });
    expect(Object.keys(cleaned.daily)).toEqual(["2026-12-29"]);
  });

  it("maps routes to coarse events without storing raw paths", () => {
    expect(analyticsEventForPath("/syllabus")?.type).toBe("progress_viewed");
    expect(analyticsEventForPath("/log")?.type).toBe("study_tracker_used");
    expect(analyticsEventForPath("/feedback")).toEqual({ type: "feature_opened", feature: "feedback" });
    expect(analyticsEventForPath("/unknown/route?x=1")).toBeNull();
  });

  it("summarizes totals and the last 30 days", () => {
    let data = applyAnalyticsEvent(GRANTED, "app_opened", "2026-12-29");
    data = applyAnalyticsEvent(data, "app_opened", "2026-12-28");
    const summary = summarizeAnalytics(data, "2026-12-29");
    expect(summary.totalEvents).toBe(2);
    expect(summary.last30Days).toHaveLength(30);
    expect(summary.last30Days.at(-1)).toEqual({ date: "2026-12-29", count: 1 });
    expect(summary.last30Days.at(-2)).toEqual({ date: "2026-12-28", count: 1 });
  });
});

function sampleSubmission(overrides: Partial<FeedbackDraft> = {}) {
  const draft: FeedbackDraft = {
    kind: "general",
    category: "Bug Report",
    subject: "Broken timer",
    description: "Timer resets",
    rating: 2,
    quickLikes: "",
    quickImprove: "",
    quickNext: "",
    expected: "Keeps running",
    actual: "Resets",
    steps: "",
    contactEmail: "asha@example.com",
    screenshot: { name: "shot.png", dataUrl: "data:image/png;base64,SECRETBYTES" },
    ...overrides,
  };
  return createSubmission(draft, { appVersion: "1.4.0-beta.2", platform: "Web", theme: "light" });
}

describe("insights aggregation", () => {
  it("aggregates rating, categories, bugs and feature statuses", () => {
    const profile = normalizeProfile({
      ...emptyProfile(),
      standard: "class12",
      board: "cbse",
      nickname: "Asha",
      state: "Goa",
      examGoal: "main",
      setupState: "completed",
    });
    const bug = sampleSubmission();
    const feature = sampleSubmission({ kind: "feature", category: "Feature Request", subject: "Dark icons" });
    const summary = buildInsights(profile, [bug, feature], GRANTED);
    expect(summary.profile.standard).toBe("Class 12");
    expect(summary.profile.stateProvided).toBe(true);
    expect(summary.feedback.total).toBe(2);
    expect(summary.feedback.averageRating).toBe(2);
    expect(summary.feedback.recentBugs.map((b) => b.subject)).toEqual(["Broken timer"]);
    expect(summary.feedback.featureRequests).toHaveLength(1);
    expect(summary.feedback.byFeatureStatus).toEqual([{ status: "under-review", count: 1 }]);
  });

  it("anonymized export excludes nickname, contact email and screenshot bytes", () => {
    const profile = normalizeProfile({
      ...emptyProfile(),
      standard: "foundation",
      board: "isc",
      nickname: "TopSecretNick",
      setupState: "completed",
    });
    const bundle = buildAnonymizedExport(
      profile,
      [sampleSubmission()],
      GRANTED,
      "1.4.0-beta.2",
      "Web",
      new Date("2026-12-29T10:00:00Z"),
    );
    const serialized = JSON.stringify(bundle);
    expect(serialized).not.toContain("TopSecretNick");
    expect(serialized).not.toContain("asha@example.com");
    expect(serialized).not.toContain("SECRETBYTES");
    expect(serialized).toContain("Broken timer");
    expect(bundle.profile).toMatchObject({ standard: "Foundation", board: "ISC" });
  });
});
