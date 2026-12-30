import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey } from "./storage";

/** Checked subtopics, keyed by progressKey(). Only completed entries are stored. */
export type SyllabusProgress = Record<string, true>;

const KEY = storageKey("syllabus_progress");
const EMPTY: SyllabusProgress = Object.freeze({});

/** Stable key for one subtopic: chapter + topic + subtopic text. */
export function progressKey(chapterId: string, topicName: string, subtopic: string): string {
  return `${chapterId}|${topicName}|${subtopic}`;
}

export function keysForChapter(chapter: { id: string; topics: { name: string; subtopics: string[] }[] }): string[] {
  const keys: string[] = [];
  for (const topic of chapter.topics) {
    for (const subtopic of topic.subtopics) keys.push(progressKey(chapter.id, topic.name, subtopic));
  }
  return keys;
}

function sanitize(value: unknown): SyllabusProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY;
  const out: SyllabusProgress = {};
  for (const [key, done] of Object.entries(value as Record<string, unknown>)) {
    if (typeof key === "string" && done === true) out[key] = true;
  }
  return out;
}

// useSyncExternalStore requires the snapshot to keep its identity until the
// stored value changes; sanitize caches per raw value so it never loops.
let lastRaw: unknown;
let lastResult: SyllabusProgress = EMPTY;

export function readProgress(): SyllabusProgress {
  const raw = store.read<unknown>(KEY);
  if (raw === lastRaw) return lastResult;
  lastRaw = raw;
  lastResult = sanitize(raw);
  return lastResult;
}

export function isDone(progress: SyllabusProgress, key: string): boolean {
  return progress[key] === true;
}

/** Pure toggle so the behaviour is testable without a store. */
export function toggleKey(progress: SyllabusProgress, key: string): SyllabusProgress {
  const next: SyllabusProgress = { ...progress };
  if (next[key]) delete next[key];
  else next[key] = true;
  return next;
}

export function countDone(progress: SyllabusProgress, keys: string[]): number {
  let count = 0;
  for (const key of keys) if (progress[key]) count += 1;
  return count;
}

export type SubtopicState = "none" | "partial" | "full";

/**
 * Shared subtopic signal for card, derived status, and dashboard.
 * `full` requires exact counts (done === total with total > 0), never a
 * rounded percentage; a chapter with no subtopics is always `none`.
 */
export function subtopicState(done: number, total: number): SubtopicState {
  if (total <= 0 || done <= 0) return "none";
  return done >= total ? "full" : "partial";
}

export function toggleSubtopic(key: string): void {
  store.write(KEY, toggleKey(readProgress(), key));
}

/** React binding: re-renders whenever the checklist changes in storage. */
export function useSyllabusProgress(): SyllabusProgress {
  return useSyncExternalStore(store.subscribe, readProgress, readProgress);
}
