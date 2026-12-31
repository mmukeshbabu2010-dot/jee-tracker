import { describe, it, expect } from "vitest";
import { createMemoryStorage, createStore, storageKey } from "../src/lib/storage";
import {
  BackupRestoreError,
  BackupValidationError,
  exportBackup,
  importBackup,
  validateBackup,
} from "../src/lib/backup";

const SETTINGS_KEY = storageKey("settings");
const VIDEOS_KEY = storageKey("videos");
const PROGRESS_KEY = storageKey("syllabus_progress");
const CHAPTER_STUDY_KEY = storageKey("chapter_study");
const validChapterStudy = { P01: { theory: "completed", questions: "in-progress", revision: "not-started", memo: "Revise vectors", pyqs: true, practiceTest: false, revision1: false, revision2: false, formulaSheet: false } };

const validSettings = {
  theme: "dark",
  dailyTargetMinutes: 240,
  exams: [{ id: "jee-main-2027", label: "JEE Main", date: "2027-01-24" }],
};
const validVideos = [
  {
    id: "abc123",
    title: "Kinematics basics",
    url: "https://youtu.be/abc123",
    subject: "Physics",
    courseIds: ["jee2027"],
    date: "2026-12-17",
  },
];
const validProgress = { "ch1|Topic|Subtopic": true };

function validBackup(overrides: Record<string, unknown> = {}) {
  return {
    version: 1,
    exportedAt: "2026-12-18T10:00:00.000Z",
    data: {
      [SETTINGS_KEY]: validSettings,
      [VIDEOS_KEY]: validVideos,
      [PROGRESS_KEY]: validProgress,
    },
    ...overrides,
  };
}

describe("backup validation", () => {
  it("accepts a valid backup", () => {
    const backup = validateBackup(validBackup());
    expect(Object.keys(backup.data).sort()).toEqual([PROGRESS_KEY, SETTINGS_KEY, VIDEOS_KEY].sort());
  });

  it.each([
    ["not an object", "hello"],
    ["null", null],
    ["an array", []],
    ["missing version", { exportedAt: "2026-12-18T10:00:00.000Z", data: {} }],
    ["string version", { version: "1", exportedAt: "2026-12-18T10:00:00.000Z", data: {} }],
    ["unsupported older version", { version: 0, exportedAt: "2026-12-18T10:00:00.000Z", data: {} }],
    ["future version", { version: 2, exportedAt: "2026-12-18T10:00:00.000Z", data: {} }],
    ["bad export date", { version: 1, exportedAt: "yesterday", data: {} }],
    ["missing export date", { version: 1, data: {} }],
    ["missing data", { version: 1, exportedAt: "2026-12-18T10:00:00.000Z" }],
    ["data is an array", { version: 1, exportedAt: "2026-12-18T10:00:00.000Z", data: [] }],
    ["data is a string", { version: 1, exportedAt: "2026-12-18T10:00:00.000Z", data: "nope" }],
  ])("rejects %s", (_label, input) => {
    expect(() => validateBackup(input)).toThrow(BackupValidationError);
  });

  it("rejects backups containing unrelated browser storage keys", () => {
    expect(() =>
      validateBackup(
        validBackup({
          data: { [SETTINGS_KEY]: validSettings, theme: "dark", other_app: { token: "x" } },
        }),
      ),
    ).toThrow(/unrelated data/i);
  });

  it("rejects malformed settings", () => {
    expect(() => validateBackup(validBackup({ data: { [SETTINGS_KEY]: "dark" } }))).toThrow(/settings/i);
    expect(() =>
      validateBackup(validBackup({ data: { [SETTINGS_KEY]: { ...validSettings, theme: "neon" } } })),
    ).toThrow(/theme/i);
    expect(() =>
      validateBackup(validBackup({ data: { [SETTINGS_KEY]: { ...validSettings, dailyTargetMinutes: "lots" } } })),
    ).toThrow(/daily target/i);
    expect(() =>
      validateBackup(validBackup({ data: { [SETTINGS_KEY]: { ...validSettings, exams: "none" } } })),
    ).toThrow(/exam list/i);
    expect(() =>
      validateBackup(
        validBackup({
          data: {
            [SETTINGS_KEY]: {
              ...validSettings,
              exams: [{ id: "e1", label: "JEE Main", date: "2027-02-30" }],
            },
          },
        }),
      ),
    ).toThrow(/invalid date/i);
  });

  it("rejects malformed videos and syllabus progress", () => {
    expect(() => validateBackup(validBackup({ data: { [VIDEOS_KEY]: "not a list" } }))).toThrow(/videos/i);
    expect(() =>
      validateBackup(validBackup({ data: { [VIDEOS_KEY]: [{ id: "x", title: "T" }] } })),
    ).toThrow(/URL/i);
    expect(() =>
      validateBackup(validBackup({ data: { [VIDEOS_KEY]: [{ id: "x", title: "T", url: "u", subject: "History" }] } })),
    ).toThrow(/subject/i);
    expect(() => validateBackup(validBackup({ data: { [PROGRESS_KEY]: ["a"] } }))).toThrow(/syllabus progress/i);
    expect(() => validateBackup(validBackup({ data: { [PROGRESS_KEY]: { a: true, b: false } } }))).toThrow(
      /syllabus progress/i,
    );
  });

  it("rejects unknown chapter IDs and sanitizes malformed imported data", () => {
    expect(() => validateBackup(validBackup({ data: { [CHAPTER_STUDY_KEY]: { UNKNOWN: validChapterStudy.P01 } } })))
      .toThrow(/unknown syllabus chapter ID/i);
    const result = validateBackup(validBackup({ data: { [CHAPTER_STUDY_KEY]: {
      P01: { theory: "bad", questions: "completed", revision: null, memo: "x".repeat(2001) },
    } } }));
    expect(result.data[CHAPTER_STUDY_KEY]).toEqual({
      P01: { theory: "not-started", questions: "completed", revision: "not-started", memo: "x".repeat(2000), pyqs: false, practiceTest: false, revision1: false, revision2: false, formulaSheet: false },
    });
  });

  it("validates chapter study progress and rejects invalid statuses", () => {
    const backup = validateBackup(validBackup({ data: { [CHAPTER_STUDY_KEY]: validChapterStudy } }));
    expect(backup.data[CHAPTER_STUDY_KEY]).toEqual(validChapterStudy);
  });

  it("skips unknown namespaced keys instead of importing them", () => {
    const futureKey = storageKey("future_feature");
    const backup = validateBackup(
      validBackup({ data: { [SETTINGS_KEY]: validSettings, [futureKey]: { anything: true } } }),
    );
    expect(backup.unknownKeys).toEqual([futureKey]);
    expect(backup.data[futureKey]).toBeUndefined();
  });
});

describe("backup export / import", () => {
  it("round-trips stored JEE Tracker data", () => {
    const a = createStore(createMemoryStorage(), null);
    a.write(SETTINGS_KEY, validSettings);
    a.write(VIDEOS_KEY, validVideos);
    a.write(PROGRESS_KEY, validProgress);
    const backup = exportBackup(a);

    const b = createStore(createMemoryStorage(), null);
    const result = importBackup(b, backup);
    expect(result.imported.sort()).toEqual([PROGRESS_KEY, SETTINGS_KEY, VIDEOS_KEY].sort());
    expect(b.read(SETTINGS_KEY)).toEqual(validSettings);
    expect(b.read(VIDEOS_KEY)).toEqual(validVideos);
    expect(b.read(PROGRESS_KEY)).toEqual(validProgress);
  });

  it("round-trips chapter study progress in backups", () => {
    const a = createStore(createMemoryStorage(), null);
    a.write(CHAPTER_STUDY_KEY, validChapterStudy);
    const backup = exportBackup(a);
    const b = createStore(createMemoryStorage(), null);
    const result = importBackup(b, backup);
    expect(result.imported).toEqual([CHAPTER_STUDY_KEY]);
    expect(b.read(CHAPTER_STUDY_KEY)).toEqual(validChapterStudy);
  });

  it("exports only JEE Tracker data and never unrelated keys", () => {
    const mem = createMemoryStorage();
    mem.setItem("theme", JSON.stringify("dark"));
    mem.setItem("other_app", JSON.stringify({ secret: 1 }));
    const store = createStore(mem, null);
    store.write(SETTINGS_KEY, validSettings);
    const backup = exportBackup(store);
    expect(Object.keys(backup.data)).toEqual([SETTINGS_KEY]);
    expect(JSON.stringify(backup)).not.toContain("other_app");
  });

  it("rejects invalid backups without changing existing data", () => {
    const store = createStore(createMemoryStorage(), null);
    store.write(SETTINGS_KEY, validSettings);
    expect(() => importBackup(store, {} as never)).toThrow(BackupValidationError);
    expect(() =>
      importBackup(store, validBackup({ data: { [SETTINGS_KEY]: null } }) as never),
    ).toThrow(BackupValidationError);
    expect(store.read(SETTINGS_KEY)).toEqual(validSettings);
  });

  it("does not apply a partially valid backup", () => {
    const store = createStore(createMemoryStorage(), null);
    store.write(SETTINGS_KEY, { theme: "light", dailyTargetMinutes: 180, exams: [] });
    expect(() =>
      importBackup(
        store,
        validBackup({
          data: {
            [SETTINGS_KEY]: validSettings,
            [VIDEOS_KEY]: [{ id: "bad" }],
          },
        }),
      ),
    ).toThrow(BackupValidationError);
    expect(store.read(SETTINGS_KEY)).toEqual({ theme: "light", dailyTargetMinutes: 180, exams: [] });
  });

  it("restore replaces data and removes stale JEE Tracker keys", () => {
    const mem = createMemoryStorage();
    mem.setItem("theme", "dark");
    mem.setItem("other_app", "keep me");
    const store = createStore(mem, null);
    store.write(SETTINGS_KEY, validSettings);
    store.write(VIDEOS_KEY, validVideos);
    store.write(PROGRESS_KEY, validProgress);

    const result = importBackup(store, validBackup({ data: { [SETTINGS_KEY]: validSettings } }));
    expect(result.imported).toEqual([SETTINGS_KEY]);
    expect(store.read(SETTINGS_KEY)).toEqual(validSettings);
    expect(store.read(VIDEOS_KEY)).toBeUndefined();
    expect(store.read(PROGRESS_KEY)).toBeUndefined();
    expect(mem.getItem(VIDEOS_KEY)).toBeNull();
    expect(mem.getItem(PROGRESS_KEY)).toBeNull();
    // Unrelated browser storage is untouched.
    expect(mem.getItem("theme")).toBe("dark");
    expect(mem.getItem("other_app")).toBe("keep me");
  });

  it("rolls back existing data if restoring fails part-way", () => {
    const mem = createMemoryStorage();
    mem.setItem("theme", "dark");
    const originalSet = mem.setItem.bind(mem);
    let failVideos = false;
    mem.setItem = (key: string, value: string) => {
      if (failVideos && key === VIDEOS_KEY) throw new Error("QuotaExceededError");
      originalSet(key, value);
    };
    const store = createStore(mem, null);
    store.write(SETTINGS_KEY, { theme: "light", dailyTargetMinutes: 180, exams: [] });
    store.write(PROGRESS_KEY, validProgress);

    failVideos = true;
    expect(() =>
      importBackup(
        store,
        validBackup({
          data: { [SETTINGS_KEY]: validSettings, [VIDEOS_KEY]: validVideos },
        }),
      ),
    ).toThrow(BackupRestoreError);

    // Existing data is intact, including stale keys that were only in storage.
    expect(store.read(SETTINGS_KEY)).toEqual({ theme: "light", dailyTargetMinutes: 180, exams: [] });
    expect(store.read(PROGRESS_KEY)).toEqual(validProgress);
    expect(mem.getItem(PROGRESS_KEY)).toBe(JSON.stringify(validProgress));
    expect(mem.getItem(VIDEOS_KEY)).toBeNull();
    expect(mem.getItem("theme")).toBe("dark");
  });
});

describe("lastBackupAt local-only metadata", () => {
  const LAST_BACKUP_KEY = storageKey("lastBackupAt");
  const LAST_BACKUP_ISO = "2026-12-18T10:00:00.000Z";

  it("excludes lastBackupAt from exported backup files", () => {
    const store = createStore(createMemoryStorage(), null);
    store.write(SETTINGS_KEY, validSettings);
    store.write(LAST_BACKUP_KEY, LAST_BACKUP_ISO);
    const backup = exportBackup(store);
    expect(Object.keys(backup.data)).toEqual([SETTINGS_KEY]);
    expect(JSON.stringify(backup)).not.toContain("lastBackupAt");
  });

  it("preserves lastBackupAt across an import", () => {
    const store = createStore(createMemoryStorage(), null);
    store.write(SETTINGS_KEY, { theme: "light", dailyTargetMinutes: 180, exams: [] });
    store.write(LAST_BACKUP_KEY, LAST_BACKUP_ISO);

    const result = importBackup(store, validBackup({ data: { [SETTINGS_KEY]: validSettings } }));
    expect(result.imported).toEqual([SETTINGS_KEY]);
    expect(store.read(SETTINGS_KEY)).toEqual(validSettings);
    expect(store.read<string>(LAST_BACKUP_KEY)).toBe(LAST_BACKUP_ISO);
  });
});
