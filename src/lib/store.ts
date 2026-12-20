import { useSyncExternalStore } from "react";
import { getDefaultStore, storageKey } from "./storage";
import { defaultSettings } from "./settings";
import type { TrackerSettings } from "./settings";
import {
  readLastBackupAt as readLastBackupAtFrom,
  recordLastBackupAt as recordLastBackupAtIn,
} from "./backupMeta";

export const store = getDefaultStore();

let fallbackSettings: TrackerSettings | undefined;

function currentSettings(): TrackerSettings {
  const settings = store.read<TrackerSettings>(storageKey("settings"));
  if (settings) return settings;
  if (!fallbackSettings) fallbackSettings = defaultSettings();
  return fallbackSettings;
}

export function readSettings(): TrackerSettings {
  return currentSettings();
}

export function writeSettings(settings: TrackerSettings): void {
  store.write(storageKey("settings"), settings);
}

/** React binding: re-renders whenever settings change in storage. */
export function useSettings(): TrackerSettings {
  return useSyncExternalStore(store.subscribe, currentSettings, currentSettings);
}

/** Reset the settings key to defaults (videos and syllabus progress are kept). */
export function resetSettingsToDefaults(): TrackerSettings {
  const defaults = defaultSettings();
  writeSettings(defaults);
  return defaults;
}

function currentLastBackupAt(): string | null {
  return readLastBackupAtFrom(store);
}

/** Last downloaded-backup timestamp on this device, or null when never backed up. */
export function readLastBackupAt(): string | null {
  return currentLastBackupAt();
}

/** Record that a backup was just downloaded on this device. */
export function recordLastBackupAt(when: Date = new Date()): string {
  return recordLastBackupAtIn(store, when);
}

/** React binding: re-renders whenever the last-backup timestamp changes. */
export function useLastBackupAt(): string | null {
  return useSyncExternalStore(store.subscribe, currentLastBackupAt, currentLastBackupAt);
}
