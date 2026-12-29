/**
 * Local-only backup metadata: when the user last downloaded a backup.
 *
 * `lastBackupAt` is stored in the app's namespaced storage as an ISO
 * timestamp string. It is deliberately excluded from exported backup files
 * and preserved across imports (see backup.ts), because it describes this
 * device's backup history, not the backed-up data itself.
 */
import type { Store } from "./storage";
import { storageKey, STUDY_SESSIONS_STORAGE_KEY } from "./storage";
import { defaultSettings, validateSettings } from "./settings";
import { toISODate } from "./dates";

/** Storage key holding the ISO timestamp of the last downloaded backup. */
export const LAST_BACKUP_AT_KEY = storageKey("lastBackupAt");

/** Keys protected from stale-key cleanup during import; export policy is handled separately. */
export const LOCAL_ONLY_BACKUP_KEYS: ReadonlySet<string> = new Set([
  LAST_BACKUP_AT_KEY,
  STUDY_SESSIONS_STORAGE_KEY,
  storageKey("study-sessions"),
  // Usage analytics stay on this device: excluded from backups, and a
  // restored backup never grants analytics consent on the new device.
  storageKey("analytics"),
]);

export function isLocalOnlyBackupKey(key: string): boolean {
  return LOCAL_ONLY_BACKUP_KEYS.has(key);
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function parseTimestamp(value: unknown): string | null {
  let candidate: unknown = value;
  if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
    candidate = (candidate as Record<string, unknown>).lastBackupAt;
  }
  if (typeof candidate !== "string") return null;
  const time = Date.parse(candidate);
  if (Number.isNaN(time)) return null;
  return new Date(time).toISOString();
}

/** The stored last-backup ISO timestamp, or null when never backed up / invalid. */
export function readLastBackupAt(store: Store): string | null {
  try {
    return parseTimestamp(store.read<unknown>(LAST_BACKUP_AT_KEY));
  } catch {
    return null;
  }
}

/** Record a successful backup download. Returns the stored ISO timestamp. */
export function recordLastBackupAt(store: Store, when: Date = new Date()): string {
  const iso = when.toISOString();
  store.write(LAST_BACKUP_AT_KEY, iso);
  return iso;
}

/** "Never" when there is no usable timestamp, otherwise a readable date + time. */
export function formatLastBackupAt(lastBackupAt: string | null): string {
  const iso = parseTimestamp(lastBackupAt);
  if (!iso) return "Never";
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/**
 * A backup is due when it was never taken (but the user has data worth
 * protecting) or when the last one is more than 7 days old.
 */
export function isBackupStale(
  lastBackupAt: string | null,
  hasUserData: boolean,
  now: Date = new Date(),
): boolean {
  const iso = parseTimestamp(lastBackupAt);
  if (!iso) return hasUserData;
  return now.getTime() - Date.parse(iso) > SEVEN_DAYS_MS;
}

/** Warning-badge label for a stale backup, or null when no badge is needed. */
export function backupWarningLabel(
  lastBackupAt: string | null,
  hasUserData: boolean,
  now: Date = new Date(),
): string | null {
  if (!isBackupStale(lastBackupAt, hasUserData, now)) return null;
  return parseTimestamp(lastBackupAt) ? "Backup overdue" : "No backup yet";
}

/**
 * Dated export filename, e.g. `jee-tracker-backup-2026-12-18.json`
 * (local calendar date, so the name matches the user's day).
 */
export function backupFilename(when: Date = new Date()): string {
  return `jee-tracker-backup-${toISODate(when)}.json`;
}

/**
 * True when a stored value is a plain object with at least one entry.
 * Used for progress maps such as syllabus and chapter study.
 */
function hasStoredEntries(store: Store, key: string): boolean {
  const value = store.read<unknown>(key);
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.keys(value as Record<string, unknown>).length > 0;
}

/**
 * Whether there is any user-entered data worth backing up: a non-default
 * setting, an exam date, saved videos, syllabus progress, or chapter study
 * progress/memos. A fresh install with only default settings returns false,
 * so new users are not nagged.
 */
export function hasUserData(store: Store): boolean {
  try {
    const settings = validateSettings(store.read<unknown>(storageKey("settings")));
    const defaults = defaultSettings();
    if (
      settings.theme !== defaults.theme ||
      settings.dailyTargetMinutes !== defaults.dailyTargetMinutes ||
      settings.exams.length > 0
    ) {
      return true;
    }
    const videos = store.read<unknown>(storageKey("videos"));
    if (Array.isArray(videos) && videos.length > 0) return true;
    if (hasStoredEntries(store, storageKey("syllabus_progress"))) return true;
    if (hasStoredEntries(store, storageKey("chapter_study"))) return true;
    const studySessions = store.read<unknown>(STUDY_SESSIONS_STORAGE_KEY);
    if (Array.isArray(studySessions) && studySessions.length > 0) return true;
    const profile = store.read<unknown>(storageKey("profile"));
    if (
      profile !== null &&
      typeof profile === "object" &&
      !Array.isArray(profile) &&
      (profile as { setupState?: unknown }).setupState === "completed"
    ) {
      return true;
    }
    const feedback = store.read<unknown>(storageKey("feedback"));
    if (Array.isArray(feedback) && feedback.length > 0) return true;
    const legacyStudySessions = store.read<unknown>(storageKey("study-sessions"));
    if (Array.isArray(legacyStudySessions) && legacyStudySessions.length > 0) return true;
    return false;
  } catch {
    return false;
  }
}
