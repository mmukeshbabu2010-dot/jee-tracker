import { describe, expect, it } from "vitest";
import {
  DEFAULT_CHAPTER_STUDY_RECORD,
  isChapterStudyProgress,
  sanitizeChapterStudyProgress,
  updateChapterStudyRecord,
} from "../src/lib/chapterStudy";

describe("chapter study progress", () => {
  it("starts each chapter with three independent not-started statuses and an empty memo", () => {
    expect(DEFAULT_CHAPTER_STUDY_RECORD).toEqual({
      theory: "not-started",
      questions: "not-started",
      revision: "not-started",
      memo: "",
    });
  });

  it("updates one chapter without mutating the previous progress map", () => {
    const before = {};
    const after = updateChapterStudyRecord(before, "P01", { theory: "completed" });
    expect(after.P01).toEqual({ ...DEFAULT_CHAPTER_STUDY_RECORD, theory: "completed" });
    expect(before).toEqual({});
  });

  it("keeps chapter fields independent and preserves the memo", () => {
    const progress = updateChapterStudyRecord({}, "P01", { memo: "Revise dimensional analysis" });
    const updated = updateChapterStudyRecord(progress, "P01", { questions: "in-progress" });
    expect(updated.P01).toEqual({
      theory: "not-started",
      questions: "in-progress",
      revision: "not-started",
      memo: "Revise dimensional analysis",
    });
  });

  it("sanitizes malformed local data safely", () => {
    expect(sanitizeChapterStudyProgress({
      P01: { theory: "unknown", questions: "completed", revision: null, memo: 42 },
      P02: null,
    })).toEqual({
      P01: { ...DEFAULT_CHAPTER_STUDY_RECORD, questions: "completed" },
    });
  });

  it("validates backup data and enforces the memo length limit", () => {
    expect(isChapterStudyProgress({
      P01: { theory: "completed", questions: "in-progress", revision: "not-started", memo: "Revise vectors" },
    })).toBe(true);
    expect(isChapterStudyProgress({ P01: { ...DEFAULT_CHAPTER_STUDY_RECORD, memo: "x".repeat(2001) } })).toBe(false);
    expect(isChapterStudyProgress({ P01: { ...DEFAULT_CHAPTER_STUDY_RECORD, theory: "done" } })).toBe(false);
  });
});
