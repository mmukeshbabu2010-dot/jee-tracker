import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey } from "./storage";
import { todayISODate } from "./dates";

/**
 * Privacy-first usage analytics.
 *
 * Hard rules:
 * - Nothing is recorded until the student explicitly grants consent.
 * - Only aggregated counters are stored (event counts per day), never
 *   study content, answers, messages, names, or precise location.
 * - Data never leaves this device on its own. It is excluded from backup
 *   files and only travels if the student deliberately downloads an
 *   anonymised insights bundle from the Insights page.
 * - Opting out stops recording immediately; stored counters can be wiped
 *   from Privacy Settings at any time.
 */

export const ANALYTICS_EVENT_TYPES = [
  "app_opened",
  "feature_opened",
  "study_tracker_used",
  "progress_viewed",
  "revision_used",
  "profile_completed",
  "feedback_submitted",
] as const;
export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number];

export type AnalyticsConsentState = "unset" | "granted" | "denied";

export interface AnalyticsData {
  consent: AnalyticsConsentState;
  consentUpdatedAt: string | null;
  /** Event totals, keyed by event type or `feature_opened:<route-slug>`. */
  totals: Record<string, number>;
  /** Daily counters (YYYY-MM-DD), pruned to the most recent 90 days. */
  daily: Record<string, Record<string, number>>;
  updatedAt: string | null;
}

export const ANALYTICS_KEY = storageKey("analytics");
const MAX_DAILY_DAYS = 90;

export function emptyAnalytics(): AnalyticsData {
  return { consent: "unset", consentUpdatedAt: null, totals: {}, daily: {}, updatedAt: null };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanCounts(value: unknown): Record<string, number> {
  if (!isPlainObject(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, count] of Object.entries(value)) {
    if (typeof count !== "number" || !Number.isFinite(count) || count < 0) continue;
    if (!ANALYTICS_EVENT_TYPES.includes(key as AnalyticsEventType) && !key.startsWith("feature_opened:")) continue;
    out[key] = Math.min(Math.floor(count), 1_000_000);
  }
  return out;
}

/** Defensive reader: malformed stored analytics fall back to empty. */
export function normalizeAnalytics(value: unknown): AnalyticsData {
  if (!isPlainObject(value)) return emptyAnalytics();
  const consent =
    value.consent === "granted" || value.consent === "denied" ? value.consent : "unset";
  const dailyRaw = isPlainObject(value.daily) ? value.daily : {};
  const days = Object.keys(dailyRaw)
    .filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day))
    .sort()
    .slice(-MAX_DAILY_DAYS);
  const daily: Record<string, Record<string, number>> = {};
  for (const day of days) daily[day] = cleanCounts(dailyRaw[day]);
  return {
    consent,
    consentUpdatedAt:
      typeof value.consentUpdatedAt === "string" && !Number.isNaN(Date.parse(value.consentUpdatedAt))
        ? value.consentUpdatedAt
        : null,
    totals: cleanCounts(value.totals),
    daily,
    updatedAt:
      typeof value.updatedAt === "string" && !Number.isNaN(Date.parse(value.updatedAt))
        ? value.updatedAt
        : null,
  };
}

/**
 * Pure counter update. Returns the input unchanged unless consent has been
 * granted — recording without consent is impossible through this function.
 */
export function applyAnalyticsEvent(
  data: AnalyticsData,
  type: AnalyticsEventType,
  date: string,
  feature?: string,
): AnalyticsData {
  if (data.consent !== "granted") return data;
  const key = type === "feature_opened" && feature ? `${type}:${feature}` : type;
  const totals = { ...data.totals, [key]: (data.totals[key] ?? 0) + 1 };
  const days = Object.keys(data.daily).sort();
  const daily: AnalyticsData["daily"] = {};
  for (const day of days.slice(-(MAX_DAILY_DAYS - 1))) daily[day] = { ...data.daily[day] };
  if (!daily[date]) daily[date] = {};
  daily[date] = { ...daily[date], [key]: (daily[date][key] ?? 0) + 1 };
  return { ...data, totals, daily, updatedAt: new Date().toISOString() };
}

/** Route → feature slug used for `feature_opened` counters (no URLs/query strings are stored). */
const ROUTE_FEATURES: Record<string, { event: AnalyticsEventType; feature?: string }> = {
  "/": { event: "feature_opened", feature: "home" },
  "/syllabus": { event: "progress_viewed" },
  "/log": { event: "study_tracker_used" },
  "/pyqs": { event: "feature_opened", feature: "pyqs" },
  "/courses": { event: "feature_opened", feature: "courses" },
  "/videos": { event: "feature_opened", feature: "videos" },
  "/mocks": { event: "feature_opened", feature: "mocks" },
  "/planner": { event: "feature_opened", feature: "planner" },
  "/reports": { event: "feature_opened", feature: "reports" },
  "/errors": { event: "feature_opened", feature: "errors" },
  "/profile": { event: "feature_opened", feature: "profile" },
  "/feedback": { event: "feature_opened", feature: "feedback" },
  "/privacy": { event: "feature_opened", feature: "privacy" },
  "/insights": { event: "feature_opened", feature: "insights" },
  "/settings": { event: "feature_opened", feature: "settings" },
  "/account": { event: "feature_opened", feature: "account" },
  "/about": { event: "feature_opened", feature: "about" },
};

export function analyticsEventForPath(pathname: string): { type: AnalyticsEventType; feature?: string } | null {
  const route = ROUTE_FEATURES[pathname];
  return route ? { type: route.event, feature: route.feature } : null;
}

let cachedRaw = "";
let cachedData: AnalyticsData = emptyAnalytics();

function currentAnalytics(): AnalyticsData {
  let raw = "";
  try {
    raw = JSON.stringify(store.read<unknown>(ANALYTICS_KEY) ?? null);
  } catch {
    return cachedData;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedData = normalizeAnalytics(store.read<unknown>(ANALYTICS_KEY));
    } catch {
      cachedData = emptyAnalytics();
    }
  }
  return cachedData;
}

export function readAnalytics(): AnalyticsData {
  return currentAnalytics();
}

function persist(data: AnalyticsData): void {
  try {
    store.write(ANALYTICS_KEY, data);
  } catch {
    // Analytics must never break the app (quota/private mode).
    return;
  }
  cachedRaw = "";
}

/** Record one aggregated event. Silently does nothing without consent. */
export function trackAnalyticsEvent(type: AnalyticsEventType, feature?: string): void {
  const next = applyAnalyticsEvent(currentAnalytics(), type, todayISODate(), feature);
  if (next !== currentAnalytics()) persist(next);
}

export function trackRouteView(pathname: string): void {
  const mapped = analyticsEventForPath(pathname);
  if (mapped) trackAnalyticsEvent(mapped.type, mapped.feature);
}

export function setAnalyticsConsent(state: Exclude<AnalyticsConsentState, "unset">): AnalyticsData {
  const next: AnalyticsData = {
    ...currentAnalytics(),
    consent: state,
    consentUpdatedAt: new Date().toISOString(),
  };
  persist(next);
  return next;
}

/** Wipe every stored counter and reset consent to unset. */
export function clearAnalyticsData(): void {
  try {
    store.remove(ANALYTICS_KEY);
  } catch {
    // ignore: nothing sensible to do if storage itself is unavailable
  }
  cachedRaw = "";
  cachedData = emptyAnalytics();
}

export interface AnalyticsSummary {
  totalEvents: number;
  byEvent: { event: string; count: number }[];
  /** Last 30 days, oldest first, summing every event type. */
  last30Days: { date: string; count: number }[];
}

export function summarizeAnalytics(data: AnalyticsData, today: string = todayISODate()): AnalyticsSummary {
  const byEvent = Object.entries(data.totals)
    .map(([event, count]) => ({ event, count }))
    .sort((a, b) => b.count - a.count);
  const last30Days: AnalyticsSummary["last30Days"] = [];
  const end = new Date(`${today}T12:00:00Z`);
  for (let offset = 29; offset >= 0; offset -= 1) {
    const day = new Date(end.getTime() - offset * 86_400_000).toISOString().slice(0, 10);
    const counts = data.daily[day] ?? {};
    last30Days.push({ date: day, count: Object.values(counts).reduce((sum, n) => sum + n, 0) });
  }
  return {
    totalEvents: byEvent.reduce((sum, row) => sum + row.count, 0),
    byEvent,
    last30Days,
  };
}

export function useAnalytics(): AnalyticsData {
  return useSyncExternalStore(store.subscribe, currentAnalytics, currentAnalytics);
}
