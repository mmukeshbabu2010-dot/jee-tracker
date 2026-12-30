import { describe, expect, it } from "vitest";
import { createMemoryStorage, createStore, storageKey, onStorageError } from "../src/lib/storage";
import {
  DEFAULT_CHAPTER_STUDY_RECORD, isChapterStudyProgress, sanitizeChapterStudyProgress,
  sanitizeImportedChapterStudyProgress, updateChapterStudyRecord,
} from "../src/lib/chapterStudy";
describe("chapter study progress", () => {
  it("starts with independent not-started statuses and an empty memo", () => {
    expect(DEFAULT_CHAPTER_STUDY_RECORD).toEqual({ theory: "not-started", questions: "not-started", revision: "not-started", memo: "", pyqs: false, practiceTest: false, revision1: false, revision2: false, formulaSheet: false });
  });
  it("updates one chapter immutably", () => {
    const before = {};
    const after = updateChapterStudyRecord(before, "P01", { theory: "completed" });
    expect(after.P01).toEqual({ ...DEFAULT_CHAPTER_STUDY_RECORD, theory: "completed" });
    expect(before).toEqual({});
  });
  it("keeps fields and memos independent", () => {
    const first = updateChapterStudyRecord({}, "P01", { memo: "Revise dimensional analysis" });
    const next = updateChapterStudyRecord(first, "P01", { questions: "in-progress" });
    expect(next.P01).toEqual({ ...DEFAULT_CHAPTER_STUDY_RECORD, questions: "in-progress", memo: "Revise dimensional analysis" });
  });
  it("sanitizes malformed local data", () => {
    expect(sanitizeChapterStudyProgress({ P01: { theory: "unknown", questions: "completed", revision: null, memo: 42 }, P02: null })).toEqual({ P01: { ...DEFAULT_CHAPTER_STUDY_RECORD, questions: "completed" }, P02: { ...DEFAULT_CHAPTER_STUDY_RECORD } });
  });
  it("validates known IDs and memo length", () => {
    expect(isChapterStudyProgress({ P01: { ...DEFAULT_CHAPTER_STUDY_RECORD, theory: "completed", questions: "in-progress", memo: "Revise vectors" } })).toBe(true);
    // Strict guard requires the five checkpoint booleans; the lenient sanitizer defaults them.
    expect(isChapterStudyProgress({ P01: { theory: "completed", questions: "in-progress", revision: "not-started", memo: "Revise vectors" } })).toBe(false);
    expect(isChapterStudyProgress({ P01: { ...DEFAULT_CHAPTER_STUDY_RECORD, memo: "x".repeat(2001) } })).toBe(false);
    expect(isChapterStudyProgress({ UNKNOWN: DEFAULT_CHAPTER_STUDY_RECORD })).toBe(false);
  });
  it("rejects unknown imported chapter IDs", () => {
    expect(() => sanitizeImportedChapterStudyProgress({ UNKNOWN: DEFAULT_CHAPTER_STUDY_RECORD })).toThrow(/unknown syllabus chapter ID/i);
  });
  it("sanitizes malformed imported values and truncates memos", () => {
    const clean = sanitizeImportedChapterStudyProgress({ P01: { theory: "bad", questions: "completed", revision: null, memo: "x".repeat(2005) } });
    expect(clean.P01.theory).toBe("not-started"); expect(clean.P01.questions).toBe("completed");
    expect(clean.P01.revision).toBe("not-started"); expect(clean.P01.memo).toHaveLength(2000);
  });
  it("updates multiple chapters independently", () => {
    const one = updateChapterStudyRecord({}, "P01", { theory: "completed" });
    const two = updateChapterStudyRecord(one, "P02", { revision: "in-progress" });
    expect(two.P01.theory).toBe("completed"); expect(two.P02.revision).toBe("in-progress"); expect(two.P01).not.toBe(two.P02);
  });
  it("rejects unknown IDs on direct updates", () => {
    expect(() => updateChapterStudyRecord({}, "UNKNOWN", { memo: "x" })).toThrow(/unknown syllabus chapter ID/i);
  });
  it("reports storage failures and retains an in-memory value", () => {
    const storage = createMemoryStorage();
    storage.setItem = () => { throw new Error("QuotaExceededError"); };
    const isolatedStore = createStore(storage, null);
    const errors: string[] = [];
    const unsubscribe = onStorageError((message) => errors.push(message));
    try {
      isolatedStore.write(storageKey("chapter_study"), { P01: DEFAULT_CHAPTER_STUDY_RECORD });
      expect(isolatedStore.read(storageKey("chapter_study"))).toEqual({ P01: DEFAULT_CHAPTER_STUDY_RECORD });
      expect(errors).toHaveLength(1); expect(errors[0]).toMatch(/couldn.t save/i);
      expect(storage.getItem(storageKey("chapter_study"))).toBeNull();
    } finally { unsubscribe(); }
  });
});
