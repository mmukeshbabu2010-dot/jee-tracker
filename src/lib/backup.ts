import type { Store } from "./storage";
import { isStorageKey, storageKey, STUDY_SESSIONS_STORAGE_KEY } from "./storage";
import { validateSettings } from "./settings";
import { sanitizeImportedChapterStudyProgress } from "./chapterStudy";
import { isLocalOnlyBackupKey } from "./backupMeta";
import { parseProfileStrict } from "./profile";
import { normalizeSubmissions, normalizeSubmission } from "./feedback";

export const BACKUP_VERSION = 1;

export interface BackupFile {
  version: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

/** A backup that passed validation, ready to be applied. */
export interface ValidatedBackup extends BackupFile {
  /** Namespaced keys from the file that this app version does not know. */
  unknownKeys: string[];
}

/** Thrown when an imported file is not a valid, supported JEE Tracker backup. */
export class BackupValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BackupValidationError";
  }
}

/** Thrown when a valid backup could not be written; existing data was rolled back. */
export class BackupRestoreError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "BackupRestoreError";
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fail(message: string): never {
  throw new BackupValidationError(message);
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isRealISODate(value: string): boolean {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

type Validator = (value: unknown) => unknown;

const THEMES = ["light", "dark", "system"] as const;
const SUBJECTS = ["Physics", "Chemistry", "Mathematics", "Other"] as const;

const validators: Record<string, { label: string; validate: Validator }> = {
  [storageKey("settings")]: {
    label: "settings",
    validate(value) {
      if (!isPlainObject(value)) fail("Backup settings must be an object.");
      if (!THEMES.includes(value.theme as (typeof THEMES)[number])) {
        fail("Backup settings have an invalid theme.");
      }
      if (typeof value.dailyTargetMinutes !== "number" || !Number.isFinite(value.dailyTargetMinutes)) {
        fail("Backup settings have an invalid daily target.");
      }
      if (!Array.isArray(value.exams)) fail("Backup settings have an invalid exam list.");
      value.exams.forEach((exam, index) => {
        if (!isPlainObject(exam)) fail(`Backup exam #${index + 1} is not valid.`);
        if (typeof exam.id !== "string" || exam.id.trim() === "") {
          fail(`Backup exam #${index + 1} is missing its id.`);
        }
        if (typeof exam.label !== "string" || exam.label.trim() === "") {
          fail(`Backup exam #${index + 1} is missing its name.`);
        }
        if (typeof exam.date !== "string" || !isRealISODate(exam.date)) {
          fail(`Backup exam #${index + 1} has an invalid date.`);
        }
      });
      return validateSettings(value);
    },
  },
  [storageKey("videos")]: {
    label: "videos",
    validate(value) {
      if (!Array.isArray(value)) fail("Backup videos must be a list.");
      return value.map((entry, index) => {
        if (!isPlainObject(entry)) fail(`Backup video #${index + 1} is not valid.`);
        if (typeof entry.id !== "string" || entry.id.trim() === "") {
          fail(`Backup video #${index + 1} is missing its id.`);
        }
        if (typeof entry.title !== "string" || entry.title.trim() === "") {
          fail(`Backup video #${index + 1} is missing its title.`);
        }
        if (typeof entry.url !== "string" || entry.url.trim() === "") {
          fail(`Backup video #${index + 1} is missing its URL.`);
        }
        if (entry.subject !== undefined && !SUBJECTS.includes(entry.subject as (typeof SUBJECTS)[number])) {
          fail(`Backup video #${index + 1} has an invalid subject.`);
        }
        if (entry.chapter !== undefined && typeof entry.chapter !== "string") {
          fail(`Backup video #${index + 1} has an invalid chapter.`);
        }
        if (entry.date !== undefined && (typeof entry.date !== "string" || !isRealISODate(entry.date))) {
          fail(`Backup video #${index + 1} has an invalid date.`);
        }
        if (entry.courseIds !== undefined) {
          if (!Array.isArray(entry.courseIds) || entry.courseIds.some((id) => typeof id !== "string")) {
            fail(`Backup video #${index + 1} has an invalid course list.`);
          }
        }
        return entry;
      });
    },
  },
  [storageKey("syllabus_progress")]: {
    label: "syllabus progress",
    validate(value) {
      if (!isPlainObject(value)) fail("Backup syllabus progress must be an object.");
      const clean: Record<string, true> = {};
      for (const [key, done] of Object.entries(value)) {
        if (done !== true) fail("Backup syllabus progress contains an invalid entry.");
        clean[key] = true;
      }
      return clean;
    },
  },
  [storageKey("chapter_study")]: {
    label: "chapter study progress",
    validate(value) {
      try {
        return sanitizeImportedChapterStudyProgress(value);
      } catch (error) {
        fail(error instanceof Error ? error.message : "Backup chapter study progress is invalid.");
      }
    },
  },
  [STUDY_SESSIONS_STORAGE_KEY]: {
    label: "study sessions",
    validate(value) {
      if (!Array.isArray(value) || value.length > 2000) fail("Backup study sessions must be a list of at most 2,000 entries.");
      const seenIds = new Set<string>();
      return value.map((entry, index) => {
        if (!isPlainObject(entry)) fail(`Backup study session #${index + 1} is not valid.`);
        if (typeof entry.id !== "string" || entry.id.trim() === "") fail(`Backup study session #${index + 1} is missing its id.`);
        const sessionId = entry.id.trim().slice(0, 100);
        if (seenIds.has(sessionId)) fail(`Backup study session #${index + 1} duplicates an earlier session id.`);
        seenIds.add(sessionId);
        if (typeof entry.date !== "string" || !isRealISODate(entry.date)) fail(`Backup study session #${index + 1} has an invalid date.`);
        if (!SUBJECTS.includes(entry.subject as (typeof SUBJECTS)[number])) fail(`Backup study session #${index + 1} has an invalid subject.`);
        if (typeof entry.durationMinutes !== "number" || !Number.isInteger(entry.durationMinutes) || entry.durationMinutes < 1 || entry.durationMinutes > 1440) fail(`Backup study session #${index + 1} has an invalid duration.`);
        if (entry.topic !== undefined && typeof entry.topic !== "string") fail(`Backup study session #${index + 1} has an invalid topic.`);
        if (entry.note !== undefined && typeof entry.note !== "string") fail(`Backup study session #${index + 1} has an invalid note.`);
        if (entry.kind !== undefined && entry.kind !== "manual" && entry.kind !== "focus") fail(`Backup study session #${index + 1} has an invalid type.`);
        if (entry.createdAt !== undefined && (typeof entry.createdAt !== "string" || Number.isNaN(Date.parse(entry.createdAt)))) fail(`Backup study session #${index + 1} has an invalid creation date.`);
        return {
          id: sessionId, date: entry.date,
          subject: entry.subject as (typeof SUBJECTS)[number], topic: typeof entry.topic === "string" ? entry.topic.trim().slice(0, 120) : "",
          durationMinutes: entry.durationMinutes, note: typeof entry.note === "string" ? entry.note.trim().slice(0, 500) : "",
          kind: entry.kind === "focus" ? "focus" : "manual",
          createdAt: typeof entry.createdAt === "string" ? entry.createdAt : `${entry.date}T12:00:00.000Z`,
        };
      });
    },
  },
  [storageKey("profile")]: {
    label: "student profile",
    validate(value) {
      const profile = parseProfileStrict(value);
      if (!profile) fail("Backup student profile is not valid.");
      return profile;
    },
  },
  [storageKey("feedback")]: {
    label: "feedback",
    validate(value) {
      if (!Array.isArray(value) || value.length > 200) {
        fail("Backup feedback must be a list of at most 200 entries.");
      }
      value.forEach((entry, index) => {
        if (!normalizeSubmission(entry)) fail(`Backup feedback #${index + 1} is not valid.`);
      });
      return normalizeSubmissions(value);
    },
  },
  [storageKey("study-sessions")]: {
    label: "study sessions",
    validate(value) {
      if (!Array.isArray(value) || value.length > 2000) fail("Backup study sessions must be a list of at most 2,000 entries.");
      const seenIds = new Set<string>();
      return value.map((entry, index) => {
        if (!isPlainObject(entry)) fail(`Backup study session #${index + 1} is not valid.`);
        if (typeof entry.id !== "string" || entry.id.trim() === "") fail(`Backup study session #${index + 1} is missing its id.`);
        const sessionId = entry.id.trim().slice(0, 100);
        if (seenIds.has(sessionId)) fail(`Backup study session #${index + 1} duplicates an earlier session id.`);
        seenIds.add(sessionId);
        if (typeof entry.date !== "string" || !isRealISODate(entry.date)) fail(`Backup study session #${index + 1} has an invalid date.`);
        if (!SUBJECTS.includes(entry.subject as (typeof SUBJECTS)[number])) fail(`Backup study session #${index + 1} has an invalid subject.`);
        if (typeof entry.durationMinutes !== "number" || !Number.isInteger(entry.durationMinutes) || entry.durationMinutes < 1 || entry.durationMinutes > 1440) fail(`Backup study session #${index + 1} has an invalid duration.`);
        if (entry.topic !== undefined && typeof entry.topic !== "string") fail(`Backup study session #${index + 1} has an invalid topic.`);
        if (entry.note !== undefined && typeof entry.note !== "string") fail(`Backup study session #${index + 1} has an invalid note.`);
        if (entry.kind !== undefined && entry.kind !== "manual" && entry.kind !== "focus") fail(`Backup study session #${index + 1} has an invalid type.`);
        if (entry.createdAt !== undefined && (typeof entry.createdAt !== "string" || Number.isNaN(Date.parse(entry.createdAt)))) fail(`Backup study session #${index + 1} has an invalid creation date.`);
        return {
          id: sessionId, date: entry.date,
          subject: entry.subject as (typeof SUBJECTS)[number], topic: typeof entry.topic === "string" ? entry.topic.trim().slice(0, 120) : "",
          durationMinutes: entry.durationMinutes, note: typeof entry.note === "string" ? entry.note.trim().slice(0, 500) : "",
          kind: entry.kind === "focus" ? "focus" : "manual",
          createdAt: typeof entry.createdAt === "string" ? entry.createdAt : `${entry.date}T12:00:00.000Z`,
        };
      });
    },
  },
};

/** Keys this version of the app knows how to validate and restore. */
export const KNOWN_BACKUP_KEYS = Object.freeze(Object.keys(validators));

/**
 * Validate an untrusted value as a JEE Tracker backup without touching storage.
 * Throws {@link BackupValidationError} with a readable message on any problem.
 */
export function validateBackup(input: unknown): ValidatedBackup {
  if (!isPlainObject(input)) fail("That file is not a JEE Tracker backup.");

  if (typeof input.version !== "number" || !Number.isInteger(input.version)) {
    fail("That file is not a JEE Tracker backup: it has no valid version.");
  }
  if (input.version !== BACKUP_VERSION) {
    fail(
      input.version > BACKUP_VERSION
        ? "This backup was made by a newer version of JEE Tracker. Update the app, then import it again."
        : `Unsupported backup version (${input.version}). This app reads version ${BACKUP_VERSION} backups.`,
    );
  }

  if (typeof input.exportedAt !== "string" || Number.isNaN(Date.parse(input.exportedAt))) {
    fail("That file is not a JEE Tracker backup: it has no valid export date.");
  }

  if (!isPlainObject(input.data)) fail("That file is not a JEE Tracker backup: its data section is missing.");

  const data: Record<string, unknown> = {};
  const unknownKeys: string[] = [];
  for (const [key, value] of Object.entries(input.data)) {
    if (!isStorageKey(key)) {
      fail(`That backup contains unrelated data ("${key}") that does not belong to JEE Tracker.`);
    }
    const validator = validators[key];
    if (!validator) {
      // A namespaced key from a newer JEE Tracker version: never import what we
      // cannot validate, just report it as skipped.
      unknownKeys.push(key);
      continue;
    }
    try {
      data[key] = validator.validate(value);
    } catch (error) {
      if (error instanceof BackupValidationError) {
        throw new BackupValidationError(`Invalid backup (${validator.label}): ${error.message}`);
      }
      throw error;
    }
  }

  return {
    version: input.version,
    exportedAt: input.exportedAt,
    data,
    unknownKeys,
  };
}

/**
 * Collect every stored JEE Tracker value into a backup file.
 * Local-only metadata (e.g. `lastBackupAt`) is excluded: it describes this
 * device's backup history and must not travel inside the backup.
 */
export function exportBackup(store: Store): BackupFile {
  const data: Record<string, unknown> = {};
  for (const key of store.keys()) {
    if (!isStorageKey(key)) continue;
    if (isLocalOnlyBackupKey(key) && key !== STUDY_SESSIONS_STORAGE_KEY) continue;
    const value = store.read<unknown>(key);
    if (value !== undefined) {
      data[key] = value;
    }
  }
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export interface ImportResult {
  imported: string[];
  skipped: string[];
}

/**
 * Restore a backup file into the store.
 *
 * The whole file is validated first; nothing is written if validation fails.
 * On success the backup replaces JEE Tracker data while protected local keys
 * (including study history omitted by older backups) and unrelated browser
 * storage are preserved. If writing fails part-way, touched keys are rolled
 * back and {@link BackupRestoreError} is thrown.
 */
export function importBackup(store: Store, input: unknown): ImportResult {
  const backup = validateBackup(input);
  const legacyStudyKey = storageKey("study-sessions");
  if (backup.data[STUDY_SESSIONS_STORAGE_KEY] === undefined && backup.data[legacyStudyKey] !== undefined) {
    backup.data[STUDY_SESSIONS_STORAGE_KEY] = backup.data[legacyStudyKey];
  }
  delete backup.data[legacyStudyKey];
  // Carry forward local history when the incoming backup predates the
  // standalone key. Include it in the same transaction as the restore.
  if (backup.data[STUDY_SESSIONS_STORAGE_KEY] === undefined && store.readFresh(STUDY_SESSIONS_STORAGE_KEY) === undefined) {
    const legacyStudySessions = store.readFresh<unknown>(storageKey("study-sessions"));
    if (legacyStudySessions !== undefined) {
      backup.data[STUDY_SESSIONS_STORAGE_KEY] = validators[storageKey("study-sessions")].validate(legacyStudySessions);
    }
  }
  const entries = Object.entries(backup.data);
  const skipped = [...backup.unknownKeys];

  try {
    store.transaction((tx) => {
      // Remove stale JEE Tracker keys that the backup does not carry.
      // Local-only metadata (e.g. `lastBackupAt`) is preserved: importing a
      // backup must not erase this device's backup history.
      for (const key of store.keys()) {
        if (isStorageKey(key) && !isLocalOnlyBackupKey(key) && !(key in backup.data)) tx.remove(key);
      }
      for (const [key, value] of entries) tx.write(key, value);
    });
  } catch (error) {
    throw new BackupRestoreError(
      "Couldn’t restore the backup. Your existing data was left unchanged.",
      { cause: error },
    );
  }

  return {
    imported: entries.map(([key]) => key),
    skipped,
  };
}

/** Convenience: the settings key is the only thing most users touch. */
export function exportSettingsBackup(store: Store): BackupFile {
  return exportBackup(store);
}

export { storageKey };
