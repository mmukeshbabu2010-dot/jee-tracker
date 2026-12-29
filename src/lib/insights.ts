import type { StudentProfile } from "./profile";
import { STANDARD_LABELS, BOARD_LABELS, EXAM_GOAL_LABELS } from "./profile";
import type { FeedbackSubmission } from "./feedback";
import { summarizeAnalytics, type AnalyticsData, type AnalyticsSummary } from "./analytics";

/**
 * Aggregations for the Insights dashboard.
 *
 * The system is local-first: these numbers describe THIS device's profile,
 * feedback copies, and (consented) usage counters. Nothing here is a
 * multi-student server aggregate — the dashboard says so on screen, and
 * the exportable bundle deliberately strips the nickname, contact emails,
 * and screenshot data so it is safe to share voluntarily.
 */

export interface InsightsSummary {
  profile: {
    hasProfile: boolean;
    standard: string | null;
    board: string | null;
    examGoal: string | null;
    stateProvided: boolean;
    subjectsOfInterest: string[];
  };
  feedback: {
    total: number;
    averageRating: number | null;
    ratedCount: number;
    byCategory: { category: string; count: number }[];
    recentBugs: FeedbackSubmission[];
    featureRequests: FeedbackSubmission[];
    byFeatureStatus: { status: string; count: number }[];
  };
  usage: AnalyticsSummary;
  consentGiven: boolean;
}

export function buildInsights(
  profile: StudentProfile,
  submissions: FeedbackSubmission[],
  analytics: AnalyticsData,
): InsightsSummary {
  const rated = submissions.filter((s) => s.rating !== null);
  const categoryCounts = new Map<string, number>();
  for (const sub of submissions) {
    categoryCounts.set(sub.category, (categoryCounts.get(sub.category) ?? 0) + 1);
  }
  const featureRequests = submissions.filter((s) => s.kind === "feature" || s.category === "Feature Request");
  const statusCounts = new Map<string, number>();
  for (const req of featureRequests) {
    statusCounts.set(req.status, (statusCounts.get(req.status) ?? 0) + 1);
  }
  return {
    profile: {
      hasProfile: profile.setupState === "completed",
      standard: profile.standard ? STANDARD_LABELS[profile.standard] : null,
      board: profile.board ? BOARD_LABELS[profile.board] : null,
      examGoal: profile.examGoal ? EXAM_GOAL_LABELS[profile.examGoal] : null,
      stateProvided: profile.state.trim() !== "",
      subjectsOfInterest: [...profile.subjectsOfInterest],
    },
    feedback: {
      total: submissions.length,
      averageRating:
        rated.length > 0
          ? Math.round((rated.reduce((sum, s) => sum + (s.rating ?? 0), 0) / rated.length) * 10) / 10
          : null,
      ratedCount: rated.length,
      byCategory: [...categoryCounts.entries()]
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
      recentBugs: submissions.filter((s) => s.kind === "bug").slice(0, 5),
      featureRequests,
      byFeatureStatus: [...statusCounts.entries()].map(([status, count]) => ({ status, count })),
    },
    usage: summarizeAnalytics(analytics),
    consentGiven: analytics.consent === "granted",
  };
}

/**
 * Anonymous bundle for voluntary sharing with the developer: aggregates and
 * feedback text only. Nickname, contact emails, and screenshot bytes are
 * excluded by construction.
 */
export function buildAnonymizedExport(
  profile: StudentProfile,
  submissions: FeedbackSubmission[],
  analytics: AnalyticsData,
  appVersion: string,
  platform: string,
  exportedAt: Date = new Date(),
): Record<string, unknown> {
  const summary = buildInsights(profile, submissions, analytics);
  return {
    kind: "jee-tracker-insights-export",
    exportedAt: exportedAt.toISOString(),
    appVersion,
    platform,
    profile: {
      standard: summary.profile.standard,
      board: summary.profile.board,
      examGoal: summary.profile.examGoal,
      stateProvided: summary.profile.stateProvided,
      subjectsOfInterest: summary.profile.subjectsOfInterest,
    },
    feedbackSummary: {
      total: summary.feedback.total,
      averageRating: summary.feedback.averageRating,
      byCategory: summary.feedback.byCategory,
      byFeatureStatus: summary.feedback.byFeatureStatus,
    },
    feedback: submissions.map((sub) => ({
      kind: sub.kind,
      category: sub.category,
      subject: sub.subject,
      description: sub.description,
      rating: sub.rating,
      quickLikes: sub.quickLikes,
      quickImprove: sub.quickImprove,
      quickNext: sub.quickNext,
      expected: sub.expected,
      actual: sub.actual,
      steps: sub.steps,
      hasScreenshot: sub.screenshot !== null,
      screenshotName: sub.screenshot?.name ?? null,
      status: sub.status,
      createdAt: sub.createdAt,
    })),
    usage: summary.usage,
    consentGiven: summary.consentGiven,
  };
}
