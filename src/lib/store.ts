import { useSyncExternalStore } from "react";
import { getDefaultStore, storageKey } from "./storage";
import { defaultSettings } from "./settings";
import type { TrackerSettings } from "./settings";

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
