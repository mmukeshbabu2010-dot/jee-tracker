import { describe, expect, it } from "vitest";
import { createMemoryStorage, createStore, storageKey } from "../src/lib/storage";
import {
  emptyProfile,
  normalizeProfile,
  parseProfileStrict,
  profileProblems,
  type StudentProfile,
} from "../src/lib/profile";
import { exportBackup, importBackup, validateBackup } from "../src/lib/backup";
import { isLocalOnlyBackupKey } from "../src/lib/backupMeta";

const PROFILE_KEY = storageKey("profile");

function completed(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    ...emptyProfile(),
    standard: "class12",
    board: "cbse",
    nickname: "Asha",
    state: "Maharashtra",
    examGoal: "both",
    language: "English",
    subjectsOfInterest: ["Physics", "Mathematics"],
    setupState: "completed",
    updatedAt: "2026-12-29T10:00:00.000Z",
    ...overrides,
  };
}

describe("student profile validation", () => {
  it("requires standard and board to save, nothing else", () => {
    expect(profileProblems(completed())).toEqual([]);
    expect(profileProblems(emptyProfile())).toHaveLength(2);
    expect(profileProblems(completed({ standard: null }))).toEqual([
      "Choose your standard (Class 11, Class 12, or Foundation).",
    ]);
    expect(profileProblems(completed({ board: null }))).toEqual([
      "Choose your board (CBSE, ISC, or State Board).",
    ]);
  });

  it("allows every optional field to stay blank", () => {
    const minimal = completed({
      nickname: "",
      state: "",
      examGoal: null,
      language: "",
      subjectsOfInterest: [],
    });
    expect(profileProblems(minimal)).toEqual([]);
    expect(normalizeProfile(minimal)).toMatchObject({ standard: "class12", board: "cbse" });
  });

  it("normalizes unknown enums to null and trims/caps free text", () => {
    const normalized = normalizeProfile({
      standard: "class9",
      board: "IB",
      nickname: "  " + "x".repeat(60) + "  ",
      state: 42,
      examGoal: "neet",
      language: "Hindi",
      subjectsOfInterest: ["Physics", "Biology", "Physics"],
      setupState: "completed",
      updatedAt: "not-a-date",
    });
    expect(normalized.standard).toBeNull();
    expect(normalized.board).toBeNull();
    expect(normalized.nickname).toHaveLength(40);
    expect(normalized.state).toBe("");
    expect(normalized.examGoal).toBeNull();
    expect(normalized.subjectsOfInterest).toEqual(["Physics"]);
    expect(normalized.updatedAt).toBeNull();
  });

  it("strict backup parsing accepts app-written profiles and rejects tampered ones", () => {
    expect(parseProfileStrict(completed())?.nickname).toBe("Asha");
    expect(parseProfileStrict({ ...completed(), standard: "class9" })).toBeNull();
    expect(parseProfileStrict({ ...completed(), nickname: 7 })).toBeNull();
    expect(parseProfileStrict({ ...completed(), subjectsOfInterest: ["Biology"] })).toBeNull();
    expect(parseProfileStrict("nope")).toBeNull();
  });

  it("round-trips through backup export/import", () => {
    const store = createStore(createMemoryStorage(), null);
    store.write(PROFILE_KEY, completed());
    const backup = exportBackup(store);
    expect(backup.data[PROFILE_KEY]).toMatchObject({ standard: "class12", board: "cbse" });

    const target = createStore(createMemoryStorage(), null);
    importBackup(target, backup);
    expect(target.read<StudentProfile>(PROFILE_KEY)?.state).toBe("Maharashtra");

    const tampered = {
      version: 1,
      exportedAt: "2026-12-29T10:00:00.000Z",
      data: { [PROFILE_KEY]: completed({ standard: "class9" as never }) },
    };
    expect(() => validateBackup(tampered)).toThrow(/student profile/);
  });

  it("keeps dismissal distinct from completion (prompt shows once)", () => {
    const dismissed = normalizeProfile({ ...emptyProfile(), setupState: "dismissed" });
    expect(dismissed.setupState).toBe("dismissed");
    const unset = normalizeProfile({});
    expect(unset.setupState).toBe("unset");
  });

  it("analytics storage stays out of backups", () => {
    expect(isLocalOnlyBackupKey(storageKey("analytics"))).toBe(true);
    const store = createStore(createMemoryStorage(), null);
    store.write(storageKey("analytics"), { consent: "granted", totals: { app_opened: 3 } });
    const backup = exportBackup(store);
    expect(backup.data[storageKey("analytics")]).toBeUndefined();
  });
});
