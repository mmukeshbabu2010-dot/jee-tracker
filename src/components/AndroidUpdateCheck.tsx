"use client";

import { useSyncExternalStore } from "react";
import { ANDROID_UPDATE_CHECK_EVENT } from "@/lib/android-updates";

type CapacitorRuntime = {
  getPlatform: () => string;
  isPluginAvailable: (name: string) => boolean;
};

const subscribeNever = () => () => {};
const isClientSnapshot = () => true;
const isServerSnapshot = () => false;

/** Manual update check for the Android app; hidden on the website. */
export function AndroidUpdateCheck() {
  const hydrated = useSyncExternalStore(subscribeNever, isClientSnapshot, isServerSnapshot);
  if (!hydrated) return null;

  const runtime = (window as Window & { Capacitor?: CapacitorRuntime }).Capacitor;
  if (!runtime || runtime.getPlatform() !== "android" || !runtime.isPluginAvailable("ApkUpdater")) {
    return null;
  }

  return (
    <button
      className="btn"
      type="button"
      onClick={() => window.dispatchEvent(new Event(ANDROID_UPDATE_CHECK_EVENT))}
    >
      Check for updates
    </button>
  );
}
