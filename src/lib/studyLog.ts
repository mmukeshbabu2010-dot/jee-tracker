import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey } from "./storage";

export const STUDY_SESSIONS_KEY = storageKey("study-sessions");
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
let cachedRaw: unknown;
let cachedSessions: StudySession[] = EMPTY_SESSIONS;

function isRealISODate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getFullYear() === Number(match[1]) && date.getMonth() === Number(match[2]) - 1 && date.getDate() === Number(match[3]);
}

export function normalizeStudySession(value: unknown): StudySession | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  const date = typeof item.date === "string" ? item.date : "";
  const subject = STUDY_SUBJECTS.includes(item.subject as StudySubject) ? item.subject as StudySubject : null;
  const duration = Number(item.durationMinutes);
  if (!isRealISODate(date) || date > localISODate() || !subject || !Number.isInteger(duration) || duration < 1 || duration > 1440) return null;
  const id = typeof item.id === "string" && item.id.trim() ? item.id.trim().slice(0, 100) : null;
  if (!id) return null;
  return {
    id,
    date,
    subject,
    topic: typeof item.topic === "string" ? item.topic.trim().slice(0, 120) : "",
    durationMinutes: duration,
    note: typeof item.note === "string" ? item.note.trim().slice(0, 500) : "",
    kind: item.kind === "focus" ? "focus" : "manual",
    createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date(`${date}T12:00:00`).toISOString(),
  };
}

export function normalizeStudySessions(value: unknown): StudySession[] {
  if (!Array.isArray(value)) return EMPTY_SESSIONS;
  return value.map(normalizeStudySession).filter((item): item is StudySession => item !== null).slice(0, 2000);
}

export function readStudySessions(): StudySession[] {
  const raw = store.read<unknown>(STUDY_SESSIONS_KEY);
  if (raw === cachedRaw) return cachedSessions;
  cachedRaw = raw;
  cachedSessions = normalizeStudySessions(raw);
  return cachedSessions;
}

export function useStudySessions(): StudySession[] {
  return useSyncExternalStore(store.subscribe, readStudySessions, () => EMPTY_SESSIONS);
}

export function writeStudySessions(sessions: StudySession[]): void {
  const normalized = normalizeStudySessions(sessions);
  store.write(STUDY_SESSIONS_KEY, normalized);
}

export function addStudySession(session: StudySession): void {
  const normalized = normalizeStudySession(session);
  if (!normalized) throw new Error("Enter a valid date, subject and study duration.");
  writeStudySessions([normalized, ...readStudySessions()].slice(0, 2000));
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
