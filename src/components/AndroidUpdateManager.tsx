"use client";

import { useEffect, useState } from "react";
import {
  ANDROID_UPDATE_CHECK_EVENT,
  compareVersions,
  getStableReleaseVersion,
  isMandatoryForInstalledVersion,
  shouldPresentAndroidUpdate,
  validateStableRelease,
  type StableRelease,
  type UpdateManifest,
  type VerifiedRelease,
} from "@/lib/android-updates";
import { showToast } from "@/lib/toast";
import styles from "./AndroidUpdateManager.module.css";

type DownloadProgress = {
  receivedBytes: number;
  totalBytes: number;
  percent: number;
};

type ListenerHandle = { remove: () => Promise<void> };
type ApkUpdaterPlugin = {
  getInstalledVersion(): Promise<{ version: string }>;
  getReleaseManifest(options: { manifestUrl: string; version: string }): Promise<UpdateManifest>;
  downloadAndVerifyApk(options: { manifestUrl: string; apkUrl: string; version: string }): Promise<{
    fileName: string;
    version: string;
    sha256: string;
    bytes: number;
  }>;
  installApk(): Promise<{ permissionRequired: boolean }>;
  addListener(
    eventName: "downloadProgress",
    listener: (progress: DownloadProgress) => void,
  ): Promise<ListenerHandle>;
};

type CapacitorRuntime = {
  getPlatform: () => string;
  isPluginAvailable: (name: string) => boolean;
  registerPlugin: <T>(name: string) => T;
};

declare global {
  interface Window {
    Capacitor?: CapacitorRuntime;
  }
}

type UpdateState =
  | { status: "hidden" }
  | { status: "available"; release: VerifiedRelease; manifest: UpdateManifest; mandatory: boolean }
  | { status: "downloading"; release: VerifiedRelease; manifest: UpdateManifest; mandatory: boolean; progress: DownloadProgress }
  | { status: "ready"; release: VerifiedRelease; manifest: UpdateManifest; mandatory: boolean }
  | { status: "permission"; release: VerifiedRelease; manifest: UpdateManifest; mandatory: boolean }
  | { status: "error"; release: VerifiedRelease; manifest: UpdateManifest; mandatory: boolean; message: string };

const CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000;
const LAST_CHECK_KEY = "jee-tracker.android-update.last-check";
const DISMISSED_VERSION_KEY = "jee-tracker.android-update.dismissed-version";
const RELEASE_API = "https://api.github.com/repos/mmukeshbabu2010-dot/jee-tracker/releases/latest";

function getUpdater(): ApkUpdaterPlugin | null {
  const runtime = window.Capacitor;
  if (!runtime || runtime.getPlatform() !== "android" || !runtime.isPluginAvailable("ApkUpdater")) {
    return null;
  }
  return runtime.registerPlugin<ApkUpdaterPlugin>("ApkUpdater");
}

export function AndroidUpdateManager() {
  const [state, setState] = useState<UpdateState>({ status: "hidden" });

  useEffect(() => {
    let active = true;
    const check = async (force = false) => {
      const updater = getUpdater();
      if (!updater) return;
      try {
        const lastCheck = Number(localStorage.getItem(LAST_CHECK_KEY) ?? "0");
        if (!force && Date.now() - lastCheck < CHECK_INTERVAL_MS) return;
        const response = await fetch(RELEASE_API, {
          headers: { Accept: "application/vnd.github+json" },
          cache: "no-store",
        });
        if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}.`);
        const latest = await response.json() as StableRelease;
        const latestVersion = getStableReleaseVersion(latest);
        const installed = await updater.getInstalledVersion();
        if (!installed.version) throw new Error("Android did not return the installed app version.");
        localStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
        if (compareVersions(latestVersion, installed.version) <= 0) {
          if (force && active) showToast("JEE Tracker is up to date.");
          return;
        }
        const release = validateStableRelease(latest);
        const manifest = await updater.getReleaseManifest({
          manifestUrl: release.manifestUrl,
          version: release.version,
        });
        if (manifest.version !== release.version || !/^[a-f0-9]{64}$/i.test(manifest.sha256)) {
          throw new Error("The release update manifest is invalid.");
        }
        const mandatory = isMandatoryForInstalledVersion(manifest, installed.version);
        const dismissedVersion = localStorage.getItem(DISMISSED_VERSION_KEY);
        if (!shouldPresentAndroidUpdate({
          latestVersion: release.version,
          installedVersion: installed.version,
          dismissedVersion,
          mandatory,
          force,
        })) return;
        // Optional updates are announced once per version; Settings/About can re-check.
        if (!mandatory) localStorage.setItem(DISMISSED_VERSION_KEY, release.version);
        if (active) setState({ status: "available", release, manifest, mandatory });
      } catch (error) {
        console.warn("JEE Tracker update check failed:", error);
        if (force && active) showToast("Couldn’t check for updates. Try again.", { tone: "warning" });
      }
    };
    void check();
    const onCheckRequest = () => void check(true);
    window.addEventListener(ANDROID_UPDATE_CHECK_EVENT, onCheckRequest);
    return () => {
      active = false;
      window.removeEventListener(ANDROID_UPDATE_CHECK_EVENT, onCheckRequest);
    };
  }, []);

  const download = async (
    release: VerifiedRelease,
    manifest: UpdateManifest,
    mandatory: boolean,
  ) => {
    const updater = getUpdater();
    if (!updater) return;
    setState({ status: "downloading", release, manifest, mandatory, progress: { receivedBytes: 0, totalBytes: 0, percent: -1 } });
    let listener: ListenerHandle | undefined;
    try {
      listener = await updater.addListener("downloadProgress", (progress) => {
        setState((current) => current.status === "downloading"
          ? { ...current, progress }
          : current);
      });
      await updater.downloadAndVerifyApk({
        manifestUrl: release.manifestUrl,
        apkUrl: release.apkUrl,
        version: release.version,
      });
      setState({ status: "ready", release, manifest, mandatory });
    } catch (error) {
      setState({
        status: "error",
        release,
        manifest,
        mandatory,
        message: error instanceof Error ? error.message : "The download could not be verified.",
      });
    } finally {
      await listener?.remove();
    }
  };

  const install = async (release: VerifiedRelease, manifest: UpdateManifest, mandatory: boolean) => {
    const updater = getUpdater();
    if (!updater) return;
    try {
      const result = await updater.installApk();
      if (result.permissionRequired) setState({ status: "permission", release, manifest, mandatory });
    } catch (error) {
      setState({
        status: "error",
        release,
        manifest,
        mandatory,
        message: error instanceof Error ? error.message : "Android could not start the installer.",
      });
    }
  };

  if (state.status === "hidden") return null;

  const release = state.release;
  const mandatory = "mandatory" in state && state.mandatory;
  const dismiss = () => {
    if (mandatory) return;
    localStorage.setItem(DISMISSED_VERSION_KEY, release.version);
    setState({ status: "hidden" });
  };

  return (
    <div className={styles.backdrop} role="presentation">
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="android-update-title">
        <div className={styles.eyebrow}>
          {mandatory ? "Required update" : state.status === "available" && state.manifest.updateType === "important" ? "Important update" : "JEE Tracker update"}
        </div>
        <h2 id="android-update-title">
          {state.status === "downloading" ? "Downloading update" : state.status === "ready" ? "Update ready to install" : state.status === "permission" ? "One Android setting needed" : state.status === "error" ? "Update needs attention" : "A new version is available"}
        </h2>
        <p className={styles.version}>JEE Tracker v{release.version}</p>
        {state.status === "available" && release.notes ? (
          <div className={styles.notes}>
            <h3>What’s new</h3>
            <p>{release.notes}</p>
          </div>
        ) : null}
        {state.status === "downloading" ? (
          <div className={styles.progressBlock}>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${Math.max(0, state.progress.percent)}%` }} />
            </div>
            <p>{state.progress.percent >= 0 ? `${state.progress.percent}% downloaded` : "Downloading securely…"}</p>
          </div>
        ) : null}
        {state.status === "ready" ? <p className={styles.help}>The APK has passed its checksum, package and signing-identity checks. Android will ask you to confirm the installation.</p> : null}
        {state.status === "permission" ? <p className={styles.help}>Allow JEE Tracker to install updates from this source in Android Settings. Return here and tap Install update again. This permission does not install anything by itself.</p> : null}
        {state.status === "error" ? <p className={styles.error}>{state.message}</p> : null}
        <div className={styles.actions}>
          {state.status === "available" ? (
            <>
              <button className={styles.primary} onClick={() => void download(release, state.manifest, state.mandatory)}>Download update</button>
              {!state.mandatory ? <button className={styles.secondary} onClick={dismiss}>Not now</button> : null}
            </>
          ) : null}
          {state.status === "downloading" ? <button className={styles.secondary} disabled>Downloading…</button> : null}
          {state.status === "ready" || state.status === "permission" ? <button className={styles.primary} onClick={() => void install(release, state.manifest, state.mandatory)}>Install update</button> : null}
          {state.status === "error" ? <button className={styles.primary} onClick={() => void download(release, state.manifest, state.mandatory)}>Retry download</button> : null}
          {state.status !== "downloading" && state.status !== "available" && !mandatory ? <button className={styles.secondary} onClick={dismiss}>Close</button> : null}
        </div>
      </section>
    </div>
  );
}
