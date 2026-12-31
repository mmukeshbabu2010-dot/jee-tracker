import { useSyncExternalStore } from "react";
import { SYLLABUS, type SyllabusBranch } from "../data/syllabus";
import { store } from "./store";
import { onStorageError, storageKey } from "./storage";
import { countDone, keysForChapter, subtopicState, type SyllabusProgress } from "./syllabusProgress";
export const CHAPTER_STUDY_STATUSES = ["not-started", "in-progress", "completed"] as const;
export type ChapterStudyStatus = (typeof CHAPTER_STUDY_STATUSES)[number];
export type ChapterStudyField = "theory" | "questions" | "revision";
/** Five independent preparation checkpoints per chapter (flat booleans; missing in old data = false). */
export const CHAPTER_CHECKPOINTS = [
  { key: "pyqs", label: "PYQs done" },
  { key: "practiceTest", label: "Practice test done" },
  { key: "revision1", label: "Revision 1 done" },
  { key: "revision2", label: "Revision 2 done" },
  { key: "formulaSheet", label: "Formula sheet ready" },
] as const;
export type ChapterCheckpointKey = (typeof CHAPTER_CHECKPOINTS)[number]["key"];
const CHECKPOINT_KEYS: ChapterCheckpointKey[] = CHAPTER_CHECKPOINTS.map((c) => c.key);

export interface ChapterStudyRecord {
  theory: ChapterStudyStatus;
  questions: ChapterStudyStatus;
  revision: ChapterStudyStatus;
  memo: string;
  pyqs: boolean;
  practiceTest: boolean;
  revision1: boolean;
  revision2: boolean;
  formulaSheet: boolean;
}
export type ChapterStudyProgress = Record<string, ChapterStudyRecord>;
export const DEFAULT_CHAPTER_STUDY_RECORD: ChapterStudyRecord = Object.freeze({
  theory: "not-started",
  questions: "not-started",
  revision: "not-started",
  memo: "",
  pyqs: false,
  practiceTest: false,
  revision1: false,
  revision2: false,
  formulaSheet: false,
});

function cleanCheckpoint(value: unknown): boolean {
  return typeof value === "boolean" ? value : false;
}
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
  return Object.entries(value).every(([id, entry]) => CHAPTER_IDS.has(id) && isPlainRecord(entry) && isStatus(entry.theory) && isStatus(entry.questions) && isStatus(entry.revision) && typeof entry.memo === "string" && entry.memo.length <= 2000 && CHECKPOINT_KEYS.every((key) => typeof entry[key] === "boolean"));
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
      pyqs: cleanCheckpoint(record.pyqs),
      practiceTest: cleanCheckpoint(record.practiceTest),
      revision1: cleanCheckpoint(record.revision1),
      revision2: cleanCheckpoint(record.revision2),
      formulaSheet: cleanCheckpoint(record.formulaSheet),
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
    pyqs: typeof patch.pyqs === "boolean" ? patch.pyqs : current.pyqs,
    practiceTest: typeof patch.practiceTest === "boolean" ? patch.practiceTest : current.practiceTest,
    revision1: typeof patch.revision1 === "boolean" ? patch.revision1 : current.revision1,
    revision2: typeof patch.revision2 === "boolean" ? patch.revision2 : current.revision2,
    formulaSheet: typeof patch.formulaSheet === "boolean" ? patch.formulaSheet : current.formulaSheet,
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

export function useChapterStudyProgress(): ChapterStudyProgress {
  return useSyncExternalStore(store.subscribe, readChapterStudyProgress, readChapterStudyProgress);
}

export type ChapterDerivedStatus = ChapterStudyStatus;

export const CHAPTER_STATUS_LABELS: Record<ChapterDerivedStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  completed: "Completed",
};

/**
 * The one derived chapter status. Completed requires all three dropdowns
 * completed; subtopics only distinguish In progress from Not started;
 * checkpoints never affect status in either direction.
 */
export function deriveChapterStatus(
  record: ChapterStudyRecord,
  doneSubtopics: number,
  totalSubtopics: number,
): ChapterDerivedStatus {
  if (record.theory === "completed" && record.questions === "completed" && record.revision === "completed") {
    return "completed";
  }
  const started =
    record.theory !== "not-started" ||
    record.questions !== "not-started" ||
    record.revision !== "not-started" ||
    subtopicState(doneSubtopics, totalSubtopics) !== "none";
  return started ? "in-progress" : "not-started";
}

export function countCheckpoints(record: ChapterStudyRecord): number {
  return CHECKPOINT_KEYS.reduce((sum, key) => sum + (record[key] ? 1 : 0), 0);
}

/** First unticked checkpoint in the frozen order, or null when all five are done. */
export function nextCheckpoint(record: ChapterStudyRecord): (typeof CHAPTER_CHECKPOINTS)[number] | null {
  return CHAPTER_CHECKPOINTS.find((c) => !record[c.key]) ?? null;
}

export interface ProgressBucket {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  pctCompleted: number;
}

export interface BranchProgress extends ProgressBucket {
  branch: SyllabusBranch;
  label: string;
}

export interface CheckpointProgress {
  key: ChapterCheckpointKey;
  label: string;
  done: number;
  total: number;
  pctDone: number;
}

export interface ChapterProgressSummary {
  overall: ProgressBucket;
  subjects: (ProgressBucket & { id: string; name: string })[];
  chemistryBranches: BranchProgress[];
  /** Overall tick counts per checkpoint across ALL chapters (never filtered). */
  checkpoints: CheckpointProgress[];
}

export const BRANCH_LABELS: Record<SyllabusBranch, string> = {
  physical: "Physical",
  organic: "Organic",
  inorganic: "Inorganic",
  mixed: "Mixed",
};

const BRANCH_ORDER: SyllabusBranch[] = ["physical", "organic", "inorganic", "mixed"];

function emptyBucket(): ProgressBucket {
  return { total: 0, completed: 0, inProgress: 0, notStarted: 0, pctCompleted: 0 };
}

function addToBucket(bucket: ProgressBucket, status: ChapterDerivedStatus): void {
  bucket.total += 1;
  if (status === "completed") bucket.completed += 1;
  else if (status === "in-progress") bucket.inProgress += 1;
  else bucket.notStarted += 1;
}

function finishBucket(bucket: ProgressBucket): ProgressBucket {
  return { ...bucket, pctCompleted: bucket.total === 0 ? 0 : Math.round((bucket.completed / bucket.total) * 100) };
}

/**
 * Dashboard aggregates over ALL chapters (never filtered): overall,
 * per-subject, and per-Chemistry-branch counts by derived status.
 * Denominators are computed from SYLLABUS, never hard-coded.
 */
export function summarizeChapterProgress(
  subtopicProgress: SyllabusProgress,
  study: ChapterStudyProgress,
): ChapterProgressSummary {
  const overall = emptyBucket();
  const subjects: ChapterProgressSummary["subjects"] = [];
  const branchBuckets = new Map<SyllabusBranch, ProgressBucket>(BRANCH_ORDER.map((b) => [b, emptyBucket()]));
  const checkpointCounts = new Map<ChapterCheckpointKey, number>(CHECKPOINT_KEYS.map((key) => [key, 0]));

  for (const subject of SYLLABUS) {
    const bucket = emptyBucket();
    for (const chapter of subject.chapters) {
      const keys = keysForChapter(chapter);
      const record = study[chapter.id] ?? DEFAULT_CHAPTER_STUDY_RECORD;
      const status = deriveChapterStatus(record, countDone(subtopicProgress, keys), keys.length);
      addToBucket(bucket, status);
      addToBucket(overall, status);
      for (const key of CHECKPOINT_KEYS) {
        if (record[key]) checkpointCounts.set(key, checkpointCounts.get(key)! + 1);
      }
      if (subject.name === "Chemistry" && chapter.branch) {
        addToBucket(branchBuckets.get(chapter.branch)!, status);
      }
    }
    subjects.push({ id: subject.id, name: subject.name, ...finishBucket(bucket) });
  }

  const totalChapters = overall.total;
  return {
    overall: finishBucket(overall),
    subjects,
    chemistryBranches: BRANCH_ORDER.map((branch) => ({
      branch,
      label: BRANCH_LABELS[branch],
      ...finishBucket(branchBuckets.get(branch)!),
    })),
    checkpoints: CHAPTER_CHECKPOINTS.map(({ key, label }) => {
      const done = checkpointCounts.get(key)!;
      return {
        key,
        label,
        done,
        total: totalChapters,
        pctDone: totalChapters === 0 ? 0 : Math.round((done / totalChapters) * 100),
      };
    }),
  };
}

/** Keep a locally edited, focused memo draft until the user finishes editing. */
export function shouldDeferExternalMemoUpdate(isFocused: boolean, hasLocalEdits: boolean): boolean {
  return isFocused && hasLocalEdits;
}
