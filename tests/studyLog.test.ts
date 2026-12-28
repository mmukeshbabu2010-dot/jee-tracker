import { describe, expect, it } from "vitest";
import { isRealISODate, normalizeStudySession, normalizeStudySessions, summarizeStudySessions, STUDY_SESSIONS_KEY } from "../src/lib/studyLog";
import { createMemoryStorage, createStore, storageKey } from "../src/lib/storage";
import { importBackup, validateBackup } from "../src/lib/backup";

const valid = { id: "s1", date: "2026-12-26", subject: "Physics", topic: "Rotational motion", durationMinutes: 45, note: "PYQs", kind: "manual", createdAt: "2026-12-26T10:00:00.000Z" };

describe("study session data", () => {
  it("accepts a valid session and trims bounded text fields", () => {
    expect(normalizeStudySession({ ...valid, topic: ` ${"x".repeat(140)} ` })).toMatchObject({ id: "s1", topic: "x".repeat(120), durationMinutes: 45 });
  });
  it("rejects impossible dates, unknown subjects and invalid durations", () => {
    expect(normalizeStudySession({ ...valid, date: "2026-02-30" })).toBeNull();
    expect(normalizeStudySession({ ...valid, subject: "History" })).toBeNull();
    expect(normalizeStudySession({ ...valid, durationMinutes: 0 })).toBeNull();
    expect(normalizeStudySession({ ...valid, durationMinutes: 1441 })).toBeNull();
  });
  it("validates skipped-calendar-day dates independently of the receiving time zone", () => {
    expect(isRealISODate("2011-12-30")).toBe(true);
    expect(isRealISODate("2011-02-30")).toBe(false);
    expect(normalizeStudySession({ ...valid, date: "2011-12-30" })).toMatchObject({ date: "2011-12-30" });
    const backup = validateBackup({ version: 1, exportedAt: "2026-12-26T00:00:00.000Z", data: { [STUDY_SESSIONS_KEY]: [{ ...valid, date: "2011-12-30" }] } });
    expect(backup.data[STUDY_SESSIONS_KEY]).toHaveLength(1);
  });
  it("preserves valid source-local dates that may be ahead of this device", () => {
    expect(normalizeStudySession({ ...valid, date: "9999-12-31" })).toMatchObject({ date: "9999-12-31" });
    const backup = validateBackup({ version: 1, exportedAt: "2026-12-26T00:00:00.000Z", data: { [STUDY_SESSIONS_KEY]: [{ ...valid, date: "9999-12-31" }] } });
    expect(backup.data[STUDY_SESSIONS_KEY]).toHaveLength(1);
  });

  it("sanitizes imported collections without changing unrelated data", () => {
    expect(normalizeStudySessions([valid, null, { ...valid, id: "bad", durationMinutes: -5 }])).toHaveLength(1);
  });
  it("includes validated study sessions in version 1 backups", () => {
    const backup = validateBackup({ version: 1, exportedAt: "2026-12-26T00:00:00.000Z", data: { [STUDY_SESSIONS_KEY]: [valid] } });
    expect(backup.data[STUDY_SESSIONS_KEY]).toHaveLength(1);
    expect(() => validateBackup({ version: 1, exportedAt: "2026-12-26T00:00:00.000Z", data: { [STUDY_SESSIONS_KEY]: [{ ...valid, durationMinutes: 0 }] } })).toThrow(/invalid duration/i);
  });
  it("migrates study history from the previous namespaced backup key", () => {
    const store = createStore(createMemoryStorage(), null);
    const legacyKey = storageKey("study-sessions");
    importBackup(store, { version: 1, exportedAt: "2026-12-26T00:00:00.000Z", data: { [legacyKey]: [valid] } });
    expect(store.readFresh(STUDY_SESSIONS_KEY)).toEqual([valid]);
  });
  it("keeps local study history when importing a backup made before Study Logs", () => {
    const store = createStore(createMemoryStorage(), null);
    store.writeStrict(STUDY_SESSIONS_KEY, [valid]);
    importBackup(store, { version: 1, exportedAt: "2026-12-26T00:00:00.000Z", data: {} });
    expect(store.readFresh(STUDY_SESSIONS_KEY)).toEqual([valid]);
  });
  it("summarizes today's minutes by subject", () => {
    const sessions = normalizeStudySessions([valid, { ...valid, id: "s2", subject: "Chemistry", durationMinutes: 30 }, { ...valid, id: "s3", date: "2026-12-25", durationMinutes: 60 }]);
    expect(summarizeStudySessions(sessions, "2026-12-26")).toEqual({ totalMinutes: 75, bySubject: { Physics: 45, Chemistry: 30, Mathematics: 0, Other: 0 }, sessions: 2 });
  });
});
