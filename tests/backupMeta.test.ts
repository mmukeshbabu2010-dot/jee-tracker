import { describe, it, expect } from "vitest";
import { createMemoryStorage, createStore, storageKey } from "../src/lib/storage";
import {
  LAST_BACKUP_AT_KEY,
  backupFilename,
  backupWarningLabel,
  formatLastBackupAt,
  hasUserData,
  isBackupStale,
  readLastBackupAt,
  recordLastBackupAt,
} from "../src/lib/backupMeta";

const SETTINGS_KEY = storageKey("settings");
const VIDEOS_KEY = storageKey("videos");
const PROGRESS_KEY = storageKey("syllabus_progress");
const CHAPTER_STUDY_KEY = storageKey("chapter_study");
const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 11, 18, 12, 0, 0); // local noon, 18 Dec 2026

function memoryStore() {
  return createStore(createMemoryStorage(), null);
}

describe("lastBackupAt storage", () => {
  it("uses the app-namespaced key", () => {
    expect(LAST_BACKUP_AT_KEY).toBe("jee_tracker_lastBackupAt_v1");
  });

  it("records and reads back an ISO timestamp", () => {
    const store = memoryStore();
    expect(readLastBackupAt(store)).toBeNull();
    const iso = recordLastBackupAt(store, NOW);
    expect(iso).toBe(NOW.toISOString());
    expect(readLastBackupAt(store)).toBe(iso);
    expect(store.read<string>(LAST_BACKUP_AT_KEY)).toBe(iso);
  });

  it("treats corrupt values as never backed up", () => {
    const store = memoryStore();
    store.write(LAST_BACKUP_AT_KEY, "not-a-date");
    expect(readLastBackupAt(store)).toBeNull();
    store.write(LAST_BACKUP_AT_KEY, 42);
    expect(readLastBackupAt(store)).toBeNull();
  });
});

describe("formatLastBackupAt", () => {
  it("shows Never without a timestamp", () => {
    expect(formatLastBackupAt(null)).toBe("Never");
    expect(formatLastBackupAt("junk")).toBe("Never");
  });

  it("shows a readable date and time with one", () => {
    const formatted = formatLastBackupAt(NOW.toISOString());
    expect(formatted).toContain("2026");
    expect(formatted).toContain("Dec");
    expect(formatted).not.toBe("Never");
  });
});

describe("backupFilename", () => {
  it("formats jee-tracker-backup-YYYY-MM-DD.json in local time", () => {
    expect(backupFilename(new Date(2026, 0, 5, 9, 30))).toBe("jee-tracker-backup-2026-01-05.json");
    expect(backupFilename(NOW)).toBe("jee-tracker-backup-2026-12-18.json");
  });
});

describe("backup staleness warning", () => {
  it("warns when never backed up but data exists, not for a fresh install", () => {
    expect(isBackupStale(null, true, NOW)).toBe(true);
    expect(isBackupStale(null, false, NOW)).toBe(false);
    expect(backupWarningLabel(null, true, NOW)).toBe("No backup yet");
    expect(backupWarningLabel(null, false, NOW)).toBeNull();
  });

  it("warns only after more than 7 days", () => {
    const sixDaysAgo = new Date(NOW.getTime() - 6 * DAY_MS).toISOString();
    const exactlySeven = new Date(NOW.getTime() - 7 * DAY_MS).toISOString();
    const eightDaysAgo = new Date(NOW.getTime() - 8 * DAY_MS).toISOString();
    expect(isBackupStale(sixDaysAgo, true, NOW)).toBe(false);
    expect(isBackupStale(exactlySeven, true, NOW)).toBe(false);
    expect(isBackupStale(eightDaysAgo, true, NOW)).toBe(true);
    expect(backupWarningLabel(eightDaysAgo, true, NOW)).toBe("Backup overdue");
    expect(backupWarningLabel(sixDaysAgo, true, NOW)).toBeNull();
  });
});

describe("hasUserData", () => {
  it("is false for a fresh install / default settings only", () => {
    const store = memoryStore();
    expect(hasUserData(store)).toBe(false);
    store.write(SETTINGS_KEY, { theme: "system", dailyTargetMinutes: 180, exams: [] });
    expect(hasUserData(store)).toBe(false);
    store.write(VIDEOS_KEY, []);
    store.write(PROGRESS_KEY, {});
    store.write(CHAPTER_STUDY_KEY, {});
    expect(hasUserData(store)).toBe(false);
  });

  it("is true for exams, non-default settings, videos, or progress", () => {
    const withExam = memoryStore();
    withExam.write(SETTINGS_KEY, {
      theme: "system",
      dailyTargetMinutes: 180,
      exams: [{ id: "e1", label: "JEE Main", date: "2027-01-22" }],
    });
    expect(hasUserData(withExam)).toBe(true);

    const withTarget = memoryStore();
    withTarget.write(SETTINGS_KEY, { theme: "system", dailyTargetMinutes: 240, exams: [] });
    expect(hasUserData(withTarget)).toBe(true);

    const withVideo = memoryStore();
    withVideo.write(VIDEOS_KEY, [{ id: "v1", title: "T", url: "https://youtu.be/v1" }]);
    expect(hasUserData(withVideo)).toBe(true);

    const withProgress = memoryStore();
    withProgress.write(PROGRESS_KEY, { "phy|Kinematics|Motion": true });
    expect(hasUserData(withProgress)).toBe(true);

    const withChapterStudy = memoryStore();
    withChapterStudy.write(CHAPTER_STUDY_KEY, {
      "phy-kinematics": { theory: "in-progress", questions: "not-started", revision: "not-started", memo: "" },
    });
    expect(hasUserData(withChapterStudy)).toBe(true);
  });
});
