import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey, STUDY_SESSIONS_STORAGE_KEY } from "./storage";

export const STUDY_SESSIONS_KEY = STUDY_SESSIONS_STORAGE_KEY;
export const STUDY_SUBJECTS = ["Physics", "Chemistry", "Mathematics", "Other"] as const;
export type StudySubject = (typeof STUDY_SUBJECTS)[number];
export type StudySessionKind = "manual" | "focus";

export interface StudySession {
  id: string;
  date: string;
  subject: StudySubject;
  topic: string;
  durationMinutes: number;
  note: string;
  kind: StudySessionKind;
  createdAt: string;
}

const EMPTY_SESSIONS: StudySession[] = [];
let cachedRaw = "";
let cachedSessions: StudySession[] = EMPTY_SESSIONS;

/** Validate a calendar date without applying the receiving device's time zone. */
export function isRealISODate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function normalizeStudySession(value: unknown): StudySession | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  const date = typeof item.date === "string" ? item.date : "";
  const subject = STUDY_SUBJECTS.includes(item.subject as StudySubject) ? item.subject as StudySubject : null;
  const duration = item.durationMinutes;
  if (!isRealISODate(date) || !subject || typeof duration !== "number" || !Number.isInteger(duration) || duration < 1 || duration > 1440) return null;
  if (typeof item.id !== "string" || !item.id.trim()) return null;
  if (item.topic !== undefined && typeof item.topic !== "string") return null;
  if (item.note !== undefined && typeof item.note !== "string") return null;
  if (item.kind !== undefined && item.kind !== "manual" && item.kind !== "focus") return null;
  if (item.createdAt !== undefined && (typeof item.createdAt !== "string" || Number.isNaN(Date.parse(item.createdAt)))) return null;
  return {
    id: item.id.trim().slice(0, 100), date, subject,
    topic: typeof item.topic === "string" ? item.topic.trim().slice(0, 120) : "",
    durationMinutes: duration,
    note: typeof item.note === "string" ? item.note.trim().slice(0, 500) : "",
    kind: item.kind === "focus" ? "focus" : "manual",
    createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date(Date.UTC(yearFrom(date), monthFrom(date) - 1, dayFrom(date), 12)).toISOString(),
  };
}

function yearFrom(date: string): number { return Number(date.slice(0, 4)); }
function monthFrom(date: string): number { return Number(date.slice(5, 7)); }
function dayFrom(date: string): number { return Number(date.slice(8, 10)); }

export function normalizeStudySessions(value: unknown): StudySession[] {
  if (!Array.isArray(value)) return EMPTY_SESSIONS;
  return value.map(normalizeStudySession).filter((item): item is StudySession => item !== null).slice(0, 2000);
}

export function readStudySessions(): StudySession[] {
  let raw: unknown;
  try {
    raw = store.readFresh<unknown>(STUDY_SESSIONS_KEY);
    if (raw === undefined) {
      const legacy = store.readFresh<unknown>(storageKey("study-sessions"));
      if (legacy !== undefined) {
        raw = legacy;
        try { store.writeStrict(STUDY_SESSIONS_KEY, normalizeStudySessions(legacy)); } catch { /* retain the legacy value; a later write will report failure */ }
      }
    }
  } catch { return cachedSessions; }
  const serialized = raw === undefined ? "" : JSON.stringify(raw);
  if (serialized === cachedRaw) return cachedSessions;
  cachedRaw = serialized;
  cachedSessions = normalizeStudySessions(raw);
  return cachedSessions;
}

export function useStudySessions(): StudySession[] {
  return useSyncExternalStore(store.subscribe, readStudySessions, () => EMPTY_SESSIONS);
}

export function writeStudySessions(sessions: StudySession[]): void {
  const normalized = normalizeStudySessions(sessions);
  store.writeStrict(STUDY_SESSIONS_KEY, normalized);
  cachedRaw = JSON.stringify(normalized);
  cachedSessions = normalized;
}

/** Refresh and merge under a cross-tab lock; stable IDs make retries idempotent. */
export async function addStudySession(session: StudySession): Promise<void> {
  const normalized = normalizeStudySession(session);
  if (!normalized) throw new Error("Enter a valid date, subject and study duration.");
  const commit = () => {
    const current = normalizeStudySessions(store.readFresh<unknown>(STUDY_SESSIONS_KEY));
    if (current.some((item) => item.id === normalized.id)) return;
    writeStudySessions([normalized, ...current].slice(0, 2000));
  };
  if (typeof navigator !== "undefined" && navigator.locks) {
    await navigator.locks.request("jee-tracker-study-sessions", { mode: "exclusive" }, commit);
  } else {
    // Fallback for older browsers: fresh read + ID merge. Browsers with Web
    // Locks serialize the full read/modify/write across tabs.
    commit();
  }
}

export async function settleExpiredFocusTimer(): Promise<boolean> {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.sessionStorage.getItem("jee-tracker-focus-timer");
    if (!raw) return true;
    const timer = JSON.parse(raw) as { running?: boolean; deadline?: number | null; subject?: string; durationMinutes?: number };
    if (timer.running !== true || typeof timer.deadline !== "number" || timer.deadline > Date.now()) return true;
    const deadline = timer.deadline;
    const duration = timer.durationMinutes === 50 ? 50 : 25;
    const subject = STUDY_SUBJECTS.includes(timer.subject as StudySubject) ? timer.subject as StudySubject : "Physics";
    await addStudySession({
      id: `focus-${Math.trunc(deadline)}`,
      date: localISODate(new Date(deadline)),
      subject: subject as StudySubject,
      topic: "Focus timer",
      durationMinutes: duration,
      note: "Completed focus session",
      kind: "focus",
      createdAt: new Date(deadline).toISOString(),
    });
    window.sessionStorage.setItem("jee-tracker-focus-timer", JSON.stringify({ subject, durationMinutes: duration, remainingSeconds: 0, running: false, deadline: null }));
    return true;
  } catch {
    return false;
  }
}

export function localISODate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function summarizeStudySessions(sessions: StudySession[], date: string): { totalMinutes: number; bySubject: Record<StudySubject, number>; sessions: number } {
  const bySubject: Record<StudySubject, number> = { Physics: 0, Chemistry: 0, Mathematics: 0, Other: 0 };
  const matching = sessions.filter((session) => session.date === date);
  for (const session of matching) bySubject[session.subject] += session.durationMinutes;
  return { totalMinutes: matching.reduce((total, session) => total + session.durationMinutes, 0), bySubject, sessions: matching.length };
}
