import { describe, expect, it } from "vitest";
import { SYLLABUS } from "../src/data/syllabus";
import { keysForChapter, progressKey, subtopicState } from "../src/lib/syllabusProgress";
import {
  DEFAULT_CHAPTER_STUDY_RECORD,
  countCheckpoints,
  deriveChapterStatus,
  nextCheckpoint,
  sanitizeImportedChapterStudyProgress,
  summarizeChapterProgress,
  updateChapterStudyRecord,
  type ChapterStudyRecord,
} from "../src/lib/chapterStudy";
import { validateBackup } from "../src/lib/backup";
import { storageKey } from "../src/lib/storage";

function record(overrides: Partial<ChapterStudyRecord> = {}): ChapterStudyRecord {
  return { ...DEFAULT_CHAPTER_STUDY_RECORD, ...overrides };
}

describe("derived chapter status", () => {
  it("is completed only when theory, questions and revision are all completed", () => {
    expect(deriveChapterStatus(record({ theory: "completed", questions: "completed", revision: "completed" }), 0, 10)).toBe("completed");
    // The removed shortcut: full subtopics + questions alone must not complete a chapter.
    expect(deriveChapterStatus(record({ questions: "completed" }), 10, 10)).toBe("in-progress");
    expect(deriveChapterStatus(record({ theory: "completed", questions: "completed" }), 10, 10)).toBe("in-progress");
  });

  it("lifts untouched chapters to in-progress from any started signal", () => {
    expect(deriveChapterStatus(record(), 0, 10)).toBe("not-started");
    expect(deriveChapterStatus(record(), 1, 10)).toBe("in-progress");
    expect(deriveChapterStatus(record(), 10, 10)).toBe("in-progress");
    expect(deriveChapterStatus(record({ revision: "in-progress" }), 0, 10)).toBe("in-progress");
  });

  it("never lets checkpoints affect status", () => {
    const allTicked = record({ pyqs: true, practiceTest: true, revision1: true, revision2: true, formulaSheet: true });
    expect(deriveChapterStatus(allTicked, 0, 10)).toBe("not-started");
    expect(deriveChapterStatus(record({ theory: "completed", questions: "completed", revision: "completed", pyqs: false }), 0, 10)).toBe("completed");
  });

  it("ignores the subtopic signal for zero-subtopic chapters", () => {
    expect(deriveChapterStatus(record(), 0, 0)).toBe("not-started");
    expect(deriveChapterStatus(record({ theory: "in-progress" }), 0, 0)).toBe("in-progress");
  });

  it("uses exact counts, not rounded percentages, for the full state", () => {
    expect(subtopicState(199, 200)).toBe("partial");
    expect(subtopicState(200, 200)).toBe("full");
    expect(subtopicState(0, 0)).toBe("none");
    expect(subtopicState(0, 5)).toBe("none");
  });
});

describe("preparation checkpoints", () => {
  it("counts ticks and finds the next unfinished checkpoint in frozen order", () => {
    expect(countCheckpoints(record())).toBe(0);
    expect(nextCheckpoint(record())?.key).toBe("pyqs");
    expect(nextCheckpoint(record({ pyqs: true }))?.key).toBe("practiceTest");
    expect(nextCheckpoint(record({ pyqs: true, practiceTest: true, revision1: true, revision2: true }))?.key).toBe("formulaSheet");
    const all = record({ pyqs: true, practiceTest: true, revision1: true, revision2: true, formulaSheet: true });
    expect(countCheckpoints(all)).toBe(5);
    expect(nextCheckpoint(all)).toBeNull();
  });

  it("ticks preserve dropdowns and memo, and vice versa", () => {
    const withTicks = updateChapterStudyRecord({}, "C01", { pyqs: true, revision1: true });
    expect(withTicks.C01).toMatchObject({ pyqs: true, revision1: true, theory: "not-started" });
    const withDropdown = updateChapterStudyRecord(withTicks, "C01", { theory: "completed", memo: "keep me" });
    expect(withDropdown.C01).toMatchObject({ pyqs: true, revision1: true, theory: "completed", memo: "keep me" });
    const unticked = updateChapterStudyRecord(withDropdown, "C01", { pyqs: false });
    expect(unticked.C01).toMatchObject({ pyqs: false, revision1: true, theory: "completed", memo: "keep me" });
  });

  it("old records without tick fields sanitize to all-off ticks", () => {
    const legacy = { theory: "completed", questions: "in-progress", revision: "not-started", memo: "old" };
    const clean = sanitizeImportedChapterStudyProgress({ C01: legacy });
    expect(clean.C01).toMatchObject({ theory: "completed", memo: "old" });
    expect(countCheckpoints(clean.C01)).toBe(0);
  });

  it("invalid tick values coerce to off on import (existing chapter-study precedent)", () => {
    const clean = sanitizeImportedChapterStudyProgress({ C01: { ...record(), pyqs: "yes", revision1: 1 } });
    expect(clean.C01.pyqs).toBe(false);
    expect(clean.C01.revision1).toBe(false);
  });
});

describe("chapter progress summary", () => {
  it("counts all 69 chapters with subject and branch denominators from the data", () => {
    const summary = summarizeChapterProgress({}, {});
    expect(summary.overall).toMatchObject({ total: 69, completed: 0, inProgress: 0, notStarted: 69, pctCompleted: 0 });
    expect(summary.subjects.map((s) => [s.name, s.total])).toEqual([
      ["Physics", 24],
      ["Chemistry", 22],
      ["Mathematics", 23],
    ]);
    expect(summary.chemistryBranches.map((b) => [b.branch, b.total])).toEqual([
      ["physical", 10],
      ["organic", 8],
      ["inorganic", 3],
      ["mixed", 1],
    ]);
    const branchSum = summary.chemistryBranches.reduce((n, b) => n + b.total, 0);
    expect(branchSum).toBe(22);
  });

  it("reflects completed chapters in overall, subject and branch counts with rounded percentages", () => {
    const completedChem = record({ theory: "completed", questions: "completed", revision: "completed" });
    const summary = summarizeChapterProgress({}, { C01: completedChem });
    expect(summary.overall.completed).toBe(1);
    expect(summary.overall.pctCompleted).toBe(1);
    const chemistry = summary.subjects.find((s) => s.name === "Chemistry")!;
    expect(chemistry.completed).toBe(1);
    expect(chemistry.pctCompleted).toBe(5); // Math.round(1/22*100)
    const physical = summary.chemistryBranches.find((b) => b.branch === "physical")!;
    expect(physical.completed).toBe(1);
    expect(physical.pctCompleted).toBe(10);
  });

  it("summarizes checkpoint ticks across all 69 chapters with rounded percentages", () => {
    const empty = summarizeChapterProgress({}, {});
    expect(empty.checkpoints.map((c) => [c.key, c.done, c.total, c.pctDone])).toEqual([
      ["pyqs", 0, 69, 0],
      ["practiceTest", 0, 69, 0],
      ["revision1", 0, 69, 0],
      ["revision2", 0, 69, 0],
      ["formulaSheet", 0, 69, 0],
    ]);

    const summary = summarizeChapterProgress({}, { C01: record({ pyqs: true, revision1: true }) });
    const byKey = Object.fromEntries(summary.checkpoints.map((c) => [c.key, c]));
    expect(byKey.pyqs).toMatchObject({ done: 1, total: 69, pctDone: 1 }); // Math.round(1/69*100)
    expect(byKey.revision1).toMatchObject({ done: 1, total: 69, pctDone: 1 });
    expect(byKey.practiceTest).toMatchObject({ done: 0, total: 69, pctDone: 0 });
    expect(byKey.revision2).toMatchObject({ done: 0, total: 69, pctDone: 0 });
    expect(byKey.formulaSheet).toMatchObject({ done: 0, total: 69, pctDone: 0 });
  });

  it("keeps checkpoint counts independent of derived chapter status", () => {
    const completed = record({ theory: "completed", questions: "completed", revision: "completed" });
    const summary = summarizeChapterProgress({}, { P01: completed });
    expect(summary.overall.completed).toBe(1);
    expect(summary.checkpoints.every((c) => c.done === 0)).toBe(true);

    const allTicked: Record<string, ChapterStudyRecord> = {};
    for (const subject of SYLLABUS) {
      for (const chapter of subject.chapters) {
        allTicked[chapter.id] = record({ pyqs: true, formulaSheet: true });
      }
    }
    const full = summarizeChapterProgress({}, allTicked);
    const labels = full.checkpoints.map((c) => c.label);
    expect(labels).toEqual([
      "PYQs done",
      "Practice test done",
      "Revision 1 done",
      "Revision 2 done",
      "Formula sheet ready",
    ]);
    expect(full.checkpoints.every((c) => c.total === 69)).toBe(true);
    expect(full.checkpoints.find((c) => c.key === "pyqs")).toMatchObject({ done: 69, pctDone: 100 });
    expect(full.checkpoints.find((c) => c.key === "formulaSheet")).toMatchObject({ done: 69, pctDone: 100 });
    expect(full.checkpoints.find((c) => c.key === "practiceTest")).toMatchObject({ done: 0, pctDone: 0 });
    expect(full.overall.completed).toBe(0);
  });

  it("counts subtopic-only progress as in-progress, never completed", () => {
    const chem = SYLLABUS.find((s) => s.name === "Chemistry")!;
    const chapter = chem.chapters.find((c) => c.id === "C02")!;
    const allDone: Record<string, true> = {};
    for (const key of keysForChapter(chapter)) allDone[key] = true;
    const summary = summarizeChapterProgress(allDone, {});
    expect(summary.overall.completed).toBe(0);
    expect(summary.overall.inProgress).toBe(1);
  });

  it("every Chemistry chapter has exactly one frozen branch literal and no other subject has one", () => {
    const allowed = ["physical", "organic", "inorganic", "mixed"];
    for (const subject of SYLLABUS) {
      for (const chapter of subject.chapters) {
        if (subject.name === "Chemistry") {
          expect(allowed, chapter.id).toContain(chapter.branch);
        } else {
          expect(chapter.branch, chapter.id).toBeUndefined();
        }
      }
    }
    const ids = SYLLABUS.flatMap((s) => s.chapters.map((c) => c.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain("M05");
  });

  it("C22 is the mixed practical chapter", () => {
    const chem = SYLLABUS.find((s) => s.name === "Chemistry")!;
    const c22 = chem.chapters.find((c) => c.id === "C22")!;
    expect(c22.branch).toBe("mixed");
    expect(c22.name).toContain("Practical Chemistry");
  });
});

describe("backup compatibility for checkpoints", () => {
  const KEY = storageKey("chapter_study");

  it("imports old backups whose chapter records have no tick fields", () => {
    const backup = validateBackup({
      version: 1,
      exportedAt: "2026-12-01T10:00:00.000Z",
      data: { [KEY]: { P01: { theory: "completed", questions: "completed", revision: "not-started", memo: "" } } },
    });
    const stored = backup.data[KEY] as Record<string, ChapterStudyRecord>;
    expect(stored.P01.theory).toBe("completed");
    expect(countCheckpoints(stored.P01)).toBe(0);
  });

  it("round-trips tick values and coerces invalid ones to off", () => {
    const backup = validateBackup({
      version: 1,
      exportedAt: "2026-12-29T10:00:00.000Z",
      data: { [KEY]: { P01: record({ pyqs: true, revision2: true }), P02: { ...record(), practiceTest: "yes" } } },
    });
    const stored = backup.data[KEY] as Record<string, ChapterStudyRecord>;
    expect(stored.P01.pyqs).toBe(true);
    expect(stored.P01.revision2).toBe(true);
    expect(stored.P02.practiceTest).toBe(false);
  });

  it("progress keys referenced by the summary helper exist for every chapter", () => {
    // Guard against helper drift: every chapter contributes keys, none are empty.
    for (const subject of SYLLABUS) {
      for (const chapter of subject.chapters) {
        expect(keysForChapter(chapter).length, chapter.id).toBeGreaterThan(0);
        expect(progressKey(chapter.id, "t", "s")).toContain(chapter.id);
      }
    }
  });
});
