import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey } from "./storage";
import { APP_VERSION } from "./version";
import type { ThemeMode } from "./settings";

/**
 * Feedback Centre data layer — fully local-first.
 *
 * Submissions are saved on this device first. Sending one is always an
 * explicit student action: either a prefilled GitHub Issue (public — the
 * UI says so before opening it) or a downloaded JSON/text bundle the
 * student shares themselves. Nothing is transmitted automatically, and a
 * submission can never contain passwords/API keys because the app has no
 * accounts or secrets to leak.
 */

export const FEEDBACK_CATEGORIES = [
  "Bug Report",
  "Feature Request",
  "UI/UX Improvement",
  "Content or Study Material",
  "Performance Issue",
  "Other",
] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEATURE_STATUSES = [
  "under-review",
  "planned",
  "in-development",
  "completed",
  "not-planned",
] as const;
export type FeatureStatus = (typeof FEATURE_STATUSES)[number];
export const FEATURE_STATUS_LABELS: Record<FeatureStatus, string> = {
  "under-review": "Under Review",
  planned: "Planned",
  "in-development": "In Development",
  completed: "Completed",
  "not-planned": "Not Planned",
};

export type FeedbackKind = "general" | "bug" | "feature";
export type FeedbackDelivery = "saved" | "github-prepared" | "downloaded";

export interface FeedbackScreenshot {
  name: string;
  /** JPEG data URL, downscaled by the form; capped well under the storage quota. */
  dataUrl: string;
}

export interface FeedbackDiagnostics {
  appVersion: string;
  platform: "Web" | "PWA" | "Android";
  theme: string;
}

export interface FeedbackSubmission {
  id: string;
  kind: FeedbackKind;
  category: FeedbackCategory;
  subject: string;
  description: string;
  rating: number | null;
  quickLikes: string;
  quickImprove: string;
  quickNext: string;
  expected: string;
  actual: string;
  steps: string;
  contactEmail: string;
  screenshot: FeedbackScreenshot | null;
  diagnostics: FeedbackDiagnostics;
  /** Feature-request status (locally managed; GitHub issues are the public source). */
  status: FeatureStatus;
  /** This device's own vote on a locally saved feature request. */
  voted: boolean;
  delivery: FeedbackDelivery;
  createdAt: string;
}

export const FEEDBACK_KEY = storageKey("feedback");
const MAX_SUBMISSIONS = 200;
const MAX_SCREENSHOT_CHARS = 450_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const GITHUB_REPO_URL = "https://github.com/mmukeshbabu2010-dot/jee-tracker";
export const GITHUB_NEW_ISSUE_URL = `${GITHUB_REPO_URL}/issues/new`;
export const GITHUB_FEATURE_REQUESTS_URL = `${GITHUB_REPO_URL}/issues?q=is%3Aissue+label%3Aenhancement`;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Web, installed PWA, or the Capacitor Android app. Client-only; safe during SSR. */
export function detectPlatform(): FeedbackDiagnostics["platform"] {
  if (typeof window === "undefined") return "Web";
  const runtime = (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor;
  if (runtime?.getPlatform?.() === "android") return "Android";
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return standalone ? "PWA" : "Web";
}

export function buildDiagnostics(theme: ThemeMode | string): FeedbackDiagnostics {
  return { appVersion: APP_VERSION, platform: detectPlatform(), theme: String(theme) };
}

export interface FeedbackDraft {
  kind: FeedbackKind;
  category: FeedbackCategory;
  subject: string;
  description: string;
  rating: number | null;
  quickLikes: string;
  quickImprove: string;
  quickNext: string;
  expected: string;
  actual: string;
  steps: string;
  contactEmail: string;
  screenshot: FeedbackScreenshot | null;
}

/** Validation problems for the form, in display order. Empty = ready to submit. */
export function feedbackProblems(draft: FeedbackDraft): string[] {
  const problems: string[] = [];
  if (!FEEDBACK_CATEGORIES.includes(draft.category)) problems.push("Choose a feedback category.");
  if (!draft.subject.trim()) problems.push("Give your feedback a short subject.");
  if (draft.subject.trim().length > 120) problems.push("Subject is too long (120 characters max).");
  if (!draft.description.trim()) problems.push("Describe your feedback — even a line or two helps.");
  if (draft.description.length > 4000) problems.push("Description is too long (4,000 characters max).");
  if (draft.rating !== null && (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5)) {
    problems.push("Rating must be between 1 and 5 stars.");
  }
  if (draft.contactEmail.trim() && !EMAIL_RE.test(draft.contactEmail.trim())) {
    problems.push("That email doesn’t look right — fix it or clear the field.");
  }
  if (draft.screenshot && draft.screenshot.dataUrl.length > MAX_SCREENSHOT_CHARS) {
    problems.push("Screenshot is too large to attach here. Please use a smaller image.");
  }
  if (draft.kind === "bug") {
    if (!draft.expected.trim()) problems.push("Bug reports need an “Expected behaviour” line.");
    if (!draft.actual.trim()) problems.push("Bug reports need an “Actual behaviour” line.");
  }
  return problems;
}

export function createSubmission(
  draft: FeedbackDraft,
  diagnostics: FeedbackDiagnostics,
  now: Date = new Date(),
): FeedbackSubmission {
  const kind: FeedbackKind =
    draft.category === "Bug Report" ? "bug" : draft.category === "Feature Request" ? "feature" : draft.kind;
  return normalizeSubmission({
    id: `fb_${now.getTime().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    kind,
    category: draft.category,
    subject: cleanText(draft.subject, 120),
    description: cleanText(draft.description, 4000),
    rating: draft.rating,
    quickLikes: cleanText(draft.quickLikes, 500),
    quickImprove: cleanText(draft.quickImprove, 500),
    quickNext: cleanText(draft.quickNext, 500),
    expected: cleanText(draft.expected, 1000),
    actual: cleanText(draft.actual, 1000),
    steps: cleanText(draft.steps, 1500),
    contactEmail: cleanText(draft.contactEmail, 120),
    screenshot: draft.screenshot,
    diagnostics,
    status: "under-review",
    voted: false,
    delivery: "saved",
    createdAt: now.toISOString(),
  }) as FeedbackSubmission;
}

/** Reader for stored submissions: drops anything malformed instead of throwing. */
export function normalizeSubmission(value: unknown): FeedbackSubmission | null {
  if (!isPlainObject(value)) return null;
  const category = FEEDBACK_CATEGORIES.includes(value.category as FeedbackCategory)
    ? (value.category as FeedbackCategory)
    : null;
  const kind =
    value.kind === "bug" || value.kind === "feature" || value.kind === "general" ? value.kind : null;
  if (!category || !kind) return null;
  if (typeof value.id !== "string" || !value.id.trim()) return null;
  if (typeof value.subject !== "string" || !value.subject.trim()) return null;
  if (typeof value.description !== "string" || !value.description.trim()) return null;
  const rating =
    value.rating === null || value.rating === undefined
      ? null
      : typeof value.rating === "number" && Number.isInteger(value.rating) && value.rating >= 1 && value.rating <= 5
        ? value.rating
        : null;
  const shot =
    isPlainObject(value.screenshot) &&
    typeof value.screenshot.name === "string" &&
    typeof value.screenshot.dataUrl === "string" &&
    value.screenshot.dataUrl.startsWith("data:image/") &&
    value.screenshot.dataUrl.length <= MAX_SCREENSHOT_CHARS
      ? { name: value.screenshot.name.slice(0, 120), dataUrl: value.screenshot.dataUrl }
      : null;
  const diag = isPlainObject(value.diagnostics) ? value.diagnostics : {};
  const status = FEATURE_STATUSES.includes(value.status as FeatureStatus)
    ? (value.status as FeatureStatus)
    : "under-review";
  const delivery =
    value.delivery === "github-prepared" || value.delivery === "downloaded" ? value.delivery : "saved";
  return {
    id: value.id.trim().slice(0, 80),
    kind,
    category,
    subject: cleanText(value.subject, 120),
    description: cleanText(value.description, 4000),
    rating,
    quickLikes: cleanText(value.quickLikes, 500),
    quickImprove: cleanText(value.quickImprove, 500),
    quickNext: cleanText(value.quickNext, 500),
    expected: cleanText(value.expected, 1000),
    actual: cleanText(value.actual, 1000),
    steps: cleanText(value.steps, 1500),
    contactEmail: cleanText(value.contactEmail, 120),
    screenshot: shot,
    diagnostics: {
      appVersion: cleanText(diag.appVersion, 40) || APP_VERSION,
      platform:
        diag.platform === "PWA" || diag.platform === "Android" ? diag.platform : "Web",
      theme: cleanText(diag.theme, 20) || "system",
    },
    status,
    voted: value.voted === true,
    delivery,
    createdAt:
      typeof value.createdAt === "string" && !Number.isNaN(Date.parse(value.createdAt))
        ? value.createdAt
        : new Date().toISOString(),
  };
}

export function normalizeSubmissions(value: unknown): FeedbackSubmission[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: FeedbackSubmission[] = [];
  for (const entry of value) {
    const normalized = normalizeSubmission(entry);
    if (!normalized || seen.has(normalized.id)) continue;
    seen.add(normalized.id);
    out.push(normalized);
  }
  return out.slice(0, MAX_SUBMISSIONS);
}

/** Plain-text bundle for copy/download — the complete submission, screenshot excluded. */
export function feedbackToText(sub: FeedbackSubmission): string {
  const lines = [
    `JEE Tracker feedback (${sub.kind})`,
    `Subject: ${sub.subject}`,
    `Category: ${sub.category}`,
  ];
  if (sub.rating !== null) lines.push(`Rating: ${sub.rating}/5`);
  lines.push("", sub.description);
  if (sub.kind === "bug") {
    if (sub.expected) lines.push("", `Expected behaviour:\n${sub.expected}`);
    if (sub.actual) lines.push("", `Actual behaviour:\n${sub.actual}`);
    if (sub.steps) lines.push("", `Steps to reproduce:\n${sub.steps}`);
  }
  if (sub.quickLikes) lines.push("", `What I like most: ${sub.quickLikes}`);
  if (sub.quickImprove) lines.push("", `What to improve: ${sub.quickImprove}`);
  if (sub.quickNext) lines.push("", `Feature I want next: ${sub.quickNext}`);
  if (sub.contactEmail) lines.push("", `Contact email (only if a reply is wanted): ${sub.contactEmail}`);
  if (sub.screenshot) lines.push("", `Screenshot attached separately: ${sub.screenshot.name}`);
  lines.push(
    "",
    `App version: ${sub.diagnostics.appVersion}`,
    `Platform: ${sub.diagnostics.platform}`,
    `Theme: ${sub.diagnostics.theme}`,
    `Submitted from JEE Tracker on ${sub.createdAt.slice(0, 10)}`,
  );
  return lines.join("\n");
}

function githubLabels(sub: FeedbackSubmission): string {
  if (sub.kind === "bug") return "bug";
  if (sub.kind === "feature") return "enhancement";
  return "feedback";
}

/**
 * Prefilled GitHub Issue URL. URLs have practical length limits, so very
 * long text is truncated here with a note — the downloaded bundle always
 * carries the full submission.
 */
export function feedbackToGitHubUrl(sub: FeedbackSubmission): string {
  const prefix = sub.kind === "bug" ? "[Bug] " : sub.kind === "feature" ? "[Feature] " : "[Feedback] ";
  let body = feedbackToText(sub);
  const maxBody = 6000;
  if (body.length > maxBody) {
    body = `${body.slice(0, maxBody)}\n\n…(truncated in this link — full text is in the downloaded feedback file)`;
  }
  if (sub.screenshot) {
    body += "\n\n_Screenshot: please attach the image file to this issue after opening it._";
  }
  const params = new URLSearchParams({
    title: `${prefix}${sub.subject}`,
    body,
    labels: githubLabels(sub),
  });
  return `${GITHUB_NEW_ISSUE_URL}?${params.toString()}`;
}

let cachedRaw = "";
let cachedList: FeedbackSubmission[] = [];

function currentSubmissions(): FeedbackSubmission[] {
  let raw = "";
  try {
    raw = JSON.stringify(store.read<unknown>(FEEDBACK_KEY) ?? null);
  } catch {
    return cachedList;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedList = normalizeSubmissions(store.read<unknown>(FEEDBACK_KEY));
    } catch {
      cachedList = [];
    }
  }
  return cachedList;
}

export function readSubmissions(): FeedbackSubmission[] {
  return currentSubmissions();
}

export function saveSubmission(sub: FeedbackSubmission): FeedbackSubmission[] {
  const next = [sub, ...currentSubmissions().filter((item) => item.id !== sub.id)].slice(0, MAX_SUBMISSIONS);
  store.write(FEEDBACK_KEY, next);
  cachedRaw = "";
  return currentSubmissions();
}

export function updateSubmission(id: string, patch: Partial<FeedbackSubmission>): FeedbackSubmission[] {
  const next = currentSubmissions().map((item) => (item.id === id ? { ...item, ...patch } : item));
  store.write(FEEDBACK_KEY, next);
  cachedRaw = "";
  return currentSubmissions();
}

export function deleteSubmission(id: string): void {
  store.write(
    FEEDBACK_KEY,
    currentSubmissions().filter((item) => item.id !== id),
  );
  cachedRaw = "";
}

export function clearSubmissions(): void {
  store.remove(FEEDBACK_KEY);
  cachedRaw = "";
  cachedList = [];
}

export function useFeedbackSubmissions(): FeedbackSubmission[] {
  return useSyncExternalStore(store.subscribe, currentSubmissions, currentSubmissions);
}
