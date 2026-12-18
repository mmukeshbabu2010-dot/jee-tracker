import type { Store } from "./storage";
import { isStorageKey, storageKey } from "./storage";
import { validateSettings } from "./settings";
import { sanitizeImportedChapterStudyProgress } from "./chapterStudy";

export const BACKUP_VERSION = 1;
export interface BackupFile { version: number; exportedAt: string; data: Record<string, unknown>; }
export interface ValidatedBackup extends BackupFile { unknownKeys: string[]; }
export class BackupValidationError extends Error { constructor(message: string) { super(message); this.name = "BackupValidationError"; } }
export class BackupRestoreError extends Error { constructor(message: string, options?: ErrorOptions) { super(message, options); this.name = "BackupRestoreError"; } }
type Validator = (value: unknown) => unknown;
function fail(message: string): never { throw new BackupValidationError(message); }
function isPlainObject(value: unknown): value is Record<string, any> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function isRealISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
const SUBJECTS = ["Physics", "Chemistry", "Mathematics"];
const validators: Record<string, { label: string; validate: Validator }> = {
  [storageKey("settings")]: { label: "settings", validate(value) {
    if (!isPlainObject(value)) fail("Backup settings must be an object.");
    if (!["light", "dark", "system"].includes(value.theme)) fail("Backup settings have an invalid theme.");
    if (typeof value.dailyTargetMinutes !== "number" || !Number.isFinite(value.dailyTargetMinutes)) fail("Backup settings have an invalid daily target.");
    if (!Array.isArray(value.exams)) fail("Backup settings have an invalid exam list.");
    value.exams.forEach((exam: any, index: number) => {
      if (!isPlainObject(exam)) fail(`Backup exam #${index + 1} is not valid.`);
      if (typeof exam.id !== "string" || exam.id.trim() === "") fail(`Backup exam #${index + 1} is missing its id.`);
      if (typeof exam.label !== "string" || exam.label.trim() === "") fail(`Backup exam #${index + 1} is missing its name.`);
      if (typeof exam.date !== "string" || !isRealISODate(exam.date)) fail(`Backup exam #${index + 1} has an invalid date.`);
    });
    return validateSettings(value);
  } },
  [storageKey("videos")]: { label: "videos", validate(value) {
    if (!Array.isArray(value)) fail("Backup videos must be a list.");
    return value.map((entry: any, index: number) => {
      if (!isPlainObject(entry)) fail(`Backup video #${index + 1} is not valid.`);
      if (typeof entry.id !== "string" || !entry.id.trim()) fail(`Backup video #${index + 1} is missing its id.`);
      if (typeof entry.title !== "string" || !entry.title.trim()) fail(`Backup video #${index + 1} is missing its title.`);
      if (typeof entry.url !== "string" || !entry.url.trim()) fail(`Backup video #${index + 1} is missing its URL.`);
      if (entry.subject !== undefined && !SUBJECTS.includes(entry.subject)) fail(`Backup video #${index + 1} has an invalid subject.`);
      if (entry.chapter !== undefined && typeof entry.chapter !== "string") fail(`Backup video #${index + 1} has an invalid chapter.`);
      if (entry.date !== undefined && (typeof entry.date !== "string" || !isRealISODate(entry.date))) fail(`Backup video #${index + 1} has an invalid date.`);
      if (entry.courseIds !== undefined && (!Array.isArray(entry.courseIds) || entry.courseIds.some((id: unknown) => typeof id !== "string"))) fail(`Backup video #${index + 1} has an invalid course list.`);
      return entry;
    });
  } },
  [storageKey("syllabus_progress")]: { label: "syllabus progress", validate(value) {
    if (!isPlainObject(value)) fail("Backup syllabus progress must be an object.");
    const clean: Record<string, true> = {};
    for (const [key, done] of Object.entries(value)) { if (done !== true) fail("Backup syllabus progress contains an invalid entry."); clean[key] = true; }
    return clean;
  } },
  [storageKey("chapter_study")]: { label: "chapter study progress", validate(value) {
    try { return sanitizeImportedChapterStudyProgress(value); }
    catch (error) { fail(error instanceof Error ? error.message : "Backup chapter study progress is invalid."); }
  } },
};
export const KNOWN_BACKUP_KEYS = Object.freeze(Object.keys(validators));
export function validateBackup(input: unknown): ValidatedBackup {
  if (!isPlainObject(input)) fail("That file is not a JEE Tracker backup.");
  if (typeof input.version !== "number" || !Number.isInteger(input.version)) fail("That file is not a JEE Tracker backup: it has no valid version.");
  if (input.version !== BACKUP_VERSION) fail(input.version > BACKUP_VERSION ? "This backup was made by a newer version of JEE Tracker. Update the app, then import it again." : `Unsupported backup version (${input.version}). This app reads version ${BACKUP_VERSION} backups.`);
  if (typeof input.exportedAt !== "string" || Number.isNaN(Date.parse(input.exportedAt))) fail("That file is not a JEE Tracker backup: it has no valid export date.");
  if (!isPlainObject(input.data)) fail("That file is not a JEE Tracker backup: its data section is missing.");
  const data: Record<string, unknown> = {};
  const unknownKeys: string[] = [];
  for (const [key, value] of Object.entries(input.data)) {
    if (!isStorageKey(key)) fail(`That backup contains unrelated data ("${key}") that does not belong to JEE Tracker.`);
    const validator = validators[key];
    if (!validator) { unknownKeys.push(key); continue; }
    try { data[key] = validator.validate(value); }
    catch (error) {
      if (error instanceof BackupValidationError) throw new BackupValidationError(`Invalid backup (${validator.label}): ${error.message}`);
      throw error;
    }
  }
  return { version: input.version, exportedAt: input.exportedAt, data, unknownKeys };
}
export function exportBackup(store: Store): BackupFile {
  const data: Record<string, unknown> = {};
  for (const key of store.keys()) { if (!isStorageKey(key)) continue; const value = store.read<unknown>(key); if (value !== undefined) data[key] = value; }
  return { version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data };
}
export interface ImportResult { imported: string[]; skipped: string[]; }
export function importBackup(store: Store, input: unknown): ImportResult {
  const backup = validateBackup(input);
  const entries = Object.entries(backup.data);
  const skipped = [...backup.unknownKeys];
  try {
    store.transaction((tx) => {
      for (const key of store.keys()) if (isStorageKey(key) && !(key in backup.data)) tx.remove(key);
      for (const [key, value] of entries) tx.write(key, value);
    });
  } catch (error) {
    throw new BackupRestoreError("Couldn’t restore the backup. Your existing data was left unchanged.", { cause: error });
  }
  return { imported: entries.map(([key]) => key), skipped };
}
export function exportSettingsBackup(store: Store): BackupFile { return exportBackup(store); }
export { storageKey };
