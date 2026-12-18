import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey } from "./storage";

export const CHAPTER_STUDY_STATUSES = ["not-started", "in-progress", "completed"] as const;
export type ChapterStudyStatus = (typeof CHAPTER_STUDY_STATUSES)[number];
export type ChapterStudyField = "theory" | "questions" | "revision";

export interface ChapterStudyRecord {
  theory: ChapterStudyStatus;
  questions: ChapterStudyStatus;
  revision: ChapterStudyStatus;
  memo: string;
}

export type ChapterStudyProgress = Record<string, ChapterStudyRecord>;

export const DEFAULT_CHAPTER_STUDY_RECORD: ChapterStudyRecord = Object.freeze({
  theory: "not-started",
  questions: "not-started",
  revision: "not-started",
  memo: "",
});

const KEY = storageKey("chapter_study");
const EMPTY: ChapterStudyProgress = Object.freeze({});

function isStatus(value: unknown): value is ChapterStudyStatus {
  return CHAPTER_STUDY_STATUSES.includes(value as ChapterStudyStatus);
}

export function isChapterStudyProgress(value: unknown): value is ChapterStudyProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.values(value as Record<string, unknown>).every((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return false;
    const record = entry as Record<string, unknown>;
    return (
      isStatus(record.theory) &&
      isStatus(record.questions) &&
      isStatus(record.revision) &&
      typeof record.memo === "string" &&
      record.memo.length <= 2000
    );
  });
}

export function sanitizeChapterStudyProgress(value: unknown): ChapterStudyProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY;
  const clean: ChapterStudyProgress = {};
  for (const [chapterId, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const record = entry as Record<string, unknown>;
    clean[chapterId] = {
      theory: isStatus(record.theory) ? record.theory : "not-started",
      questions: isStatus(record.questions) ? record.questions : "not-started",
      revision: isStatus(record.revision) ? record.revision : "not-started",
      memo: typeof record.memo === "string" ? record.memo.slice(0, 2000) : "",
    };
  }
  return clean;
}

export function updateChapterStudyRecord(
  progress: ChapterStudyProgress,
  chapterId: string,
  patch: Partial<ChapterStudyRecord>,
): ChapterStudyProgress {
  return {
    ...progress,
    [chapterId]: {
      ...(progress[chapterId] ?? DEFAULT_CHAPTER_STUDY_RECORD),
      ...patch,
    },
  };
}

let lastRaw: unknown;
let lastResult: ChapterStudyProgress = EMPTY;

export function readChapterStudyProgress(): ChapterStudyProgress {
  const raw = store.read<unknown>(KEY);
  if (raw === lastRaw) return lastResult;
  lastRaw = raw;
  lastResult = sanitizeChapterStudyProgress(raw);
  return lastResult;
}

export function updateChapterStudy(
  chapterId: string,
  patch: Partial<ChapterStudyRecord>,
): void {
  store.write(KEY, updateChapterStudyRecord(readChapterStudyProgress(), chapterId, patch));
}

export function setChapterStudyStatus(
  chapterId: string,
  field: ChapterStudyField,
  status: ChapterStudyStatus,
): void {
  const patch: Partial<ChapterStudyRecord> =
    field === "theory"
      ? { theory: status }
      : field === "questions"
        ? { questions: status }
        : { revision: status };
  updateChapterStudy(chapterId, patch);
}

export function useChapterStudyProgress(): ChapterStudyProgress {
  return useSyncExternalStore(store.subscribe, readChapterStudyProgress, readChapterStudyProgress);
}
