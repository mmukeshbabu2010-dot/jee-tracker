import { useSyncExternalStore } from "react";
import { SYLLABUS } from "../data/syllabus";
import { store } from "./store";
import { onStorageError, storageKey } from "./storage";
export const CHAPTER_STUDY_STATUSES = ["not-started", "in-progress", "completed"] as const;
export type ChapterStudyStatus = (typeof CHAPTER_STUDY_STATUSES)[number];
export type ChapterStudyField = "theory" | "questions" | "revision";
export interface ChapterStudyRecord { theory: ChapterStudyStatus; questions: ChapterStudyStatus; revision: ChapterStudyStatus; memo: string; }
export type ChapterStudyProgress = Record<string, ChapterStudyRecord>;
export const DEFAULT_CHAPTER_STUDY_RECORD: ChapterStudyRecord = Object.freeze({ theory: "not-started", questions: "not-started", revision: "not-started", memo: "" });
const KEY = storageKey("chapter_study");
const EMPTY: ChapterStudyProgress = Object.freeze({});
const CHAPTER_IDS = new Set(SYLLABUS.flatMap((subject) => subject.chapters.map((chapter) => chapter.id)));
function isStatus(value: unknown): value is ChapterStudyStatus { return CHAPTER_STUDY_STATUSES.includes(value as ChapterStudyStatus); }
function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
export function isChapterStudyProgress(value: unknown): value is ChapterStudyProgress {
  if (!isPlainRecord(value)) return false;
  return Object.entries(value).every(([id, entry]) => CHAPTER_IDS.has(id) && isPlainRecord(entry) && isStatus(entry.theory) && isStatus(entry.questions) && isStatus(entry.revision) && typeof entry.memo === "string" && entry.memo.length <= 2000);
}
export function sanitizeChapterStudyProgress(value: unknown, options: { rejectUnknownChapterIds?: boolean } = {}): ChapterStudyProgress {
  if (!isPlainRecord(value)) { if (options.rejectUnknownChapterIds) throw new Error("Chapter study progress must be an object."); return EMPTY; }
  const clean: ChapterStudyProgress = {};
  for (const [id, entry] of Object.entries(value)) {
    if (!CHAPTER_IDS.has(id)) { if (options.rejectUnknownChapterIds) throw new Error(`Backup contains an unknown syllabus chapter ID: ${id}.`); continue; }
    const record = isPlainRecord(entry) ? entry : {};
    clean[id] = {
      theory: isStatus(record.theory) ? record.theory : "not-started",
      questions: isStatus(record.questions) ? record.questions : "not-started",
      revision: isStatus(record.revision) ? record.revision : "not-started",
      memo: typeof record.memo === "string" ? record.memo.slice(0, 2000) : "",
    };
  }
  return clean;
}
export function sanitizeImportedChapterStudyProgress(value: unknown): ChapterStudyProgress {
  return sanitizeChapterStudyProgress(value, { rejectUnknownChapterIds: true });
}
export function updateChapterStudyRecord(progress: ChapterStudyProgress, chapterId: string, patch: Partial<ChapterStudyRecord>): ChapterStudyProgress {
  if (!CHAPTER_IDS.has(chapterId)) throw new Error(`Unknown syllabus chapter ID: ${chapterId}.`);
  const current = progress[chapterId] ?? DEFAULT_CHAPTER_STUDY_RECORD;
  const next: ChapterStudyRecord = {
    theory: isStatus(patch.theory) ? patch.theory : current.theory,
    questions: isStatus(patch.questions) ? patch.questions : current.questions,
    revision: isStatus(patch.revision) ? patch.revision : current.revision,
    memo: typeof patch.memo === "string" ? patch.memo.slice(0, 2000) : current.memo,
  };
  return { ...progress, [chapterId]: next };
}
let lastRaw: unknown;
let lastResult: ChapterStudyProgress = EMPTY;
export function readChapterStudyProgress(): ChapterStudyProgress {
  const raw = store.read<unknown>(KEY);
  if (raw === lastRaw) return lastResult;
  lastRaw = raw; lastResult = sanitizeChapterStudyProgress(raw); return lastResult;
}
export function readChapterStudyRecord(chapterId: string): ChapterStudyRecord {
  return readChapterStudyProgress()[chapterId] ?? DEFAULT_CHAPTER_STUDY_RECORD;
}
export function updateChapterStudy(chapterId: string, patch: Partial<ChapterStudyRecord>): boolean {
  let failed = false;
  const unsubscribe = onStorageError(() => { failed = true; });
  try {
    store.write(KEY, updateChapterStudyRecord(readChapterStudyProgress(), chapterId, patch));
  } finally {
    unsubscribe();
  }
  return !failed;
}
export function setChapterStudyStatus(chapterId: string, field: ChapterStudyField, status: ChapterStudyStatus): boolean {
  const patch: Partial<ChapterStudyRecord> = field === "theory" ? { theory: status } : field === "questions" ? { questions: status } : { revision: status };
  return updateChapterStudy(chapterId, patch);
}
export function useChapterStudyRecord(chapterId: string): ChapterStudyRecord {
  return useSyncExternalStore(store.subscribe, () => readChapterStudyRecord(chapterId), () => DEFAULT_CHAPTER_STUDY_RECORD);
}

/** Keep a locally edited, focused memo draft until the user finishes editing. */
export function shouldDeferExternalMemoUpdate(isFocused: boolean, hasLocalEdits: boolean): boolean {
  return isFocused && hasLocalEdits;
}
