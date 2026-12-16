import type { Store } from "./storage";
import { storageKey } from "./storage";

export interface BackupFile {
  version: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

/** Collect every stored value into a backup file. */
export function exportBackup(store: Store): BackupFile {
  const data: Record<string, unknown> = {};
  for (const key of store.keys()) {
    const value = store.read<unknown>(key);
    if (value !== undefined) {
      data[key] = value;
    }
  }
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export interface ImportResult {
  imported: string[];
  skipped: string[];
}

/** Restore a backup file into the store. Keys not present in the backup are left alone. */
export function importBackup(store: Store, file: BackupFile): ImportResult {
  if (!file || typeof file !== "object" || file.version !== 1 || typeof file.data !== "object" || file.data === null) {
    throw new Error("That file is not a JEE Tracker backup.");
  }
  const imported: string[] = [];
  const skipped: string[] = [];
  for (const [key, value] of Object.entries(file.data)) {
    if (typeof key !== "string") {
      skipped.push(String(key));
      continue;
    }
    try {
      store.write(key as string, value as never);
      imported.push(key);
    } catch {
      skipped.push(key);
    }
  }
  return { imported, skipped };
}

/** Convenience: the settings key is the only thing most users touch. */
export function exportSettingsBackup(store: Store): BackupFile {
  return exportBackup(store);
}

export { storageKey };
