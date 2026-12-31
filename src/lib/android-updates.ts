export type ReleaseAsset = {
  name: string;
  browser_download_url: string;
};

export type StableRelease = {
  tag_name: string;
  name: string | null;
  body: string | null;
  html_url: string;
  prerelease: boolean;
  draft: boolean;
  assets: ReleaseAsset[];
};

export type UpdateManifest = {
  version: string;
  updateType: "optional" | "important" | "mandatory";
  minimumSupportedVersion: string;
  sha256: string;
};

export type VerifiedRelease = {
  version: string;
  title: string;
  notes: string;
  apkUrl: string;
  manifestUrl: string;
};

const RELEASE_PAGE_PREFIX = "https://github.com/mmukeshbabu2010-dot/jee-tracker/releases/tag/";

export function parseVersion(value: string): [number, number, number] | null {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(value);
  if (!match) return null;
  const [major, minor, patch] = match.slice(1).map(Number);
  if (![major, minor, patch].every(Number.isSafeInteger)) return null;
  return [major, minor, patch];
}

type ComparableVersion = { core: [number, number, number]; prerelease: (number | string)[] | null };
function parseComparableVersion(value: string): ComparableVersion | null {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(value);
  if (!match) return null;
  const core = match.slice(1, 4).map(Number);
  if (!core.every(Number.isSafeInteger)) return null;
  const prerelease = match[4] === undefined ? null : match[4].split(".").map((part) => {
    if (/^\d+$/.test(part)) {
      if (part.length > 1 && part.startsWith("0")) return null;
      const numeric = Number(part);
      return Number.isSafeInteger(numeric) ? numeric : null;
    }
    return part;
  });
  if (prerelease?.some((part) => part === null)) return null;
  return { core: core as [number, number, number], prerelease: prerelease as (number | string)[] | null };
}

export function compareVersions(left: string, right: string): number {
  const a = parseComparableVersion(left);
  const b = parseComparableVersion(right);
  if (!a || !b) throw new Error("Invalid semantic version.");
  for (let index = 0; index < 3; index += 1) {
    if (a.core[index] !== b.core[index]) return a.core[index] > b.core[index] ? 1 : -1;
  }
  if (a.prerelease === null && b.prerelease !== null) return 1;
  if (a.prerelease !== null && b.prerelease === null) return -1;
  if (a.prerelease === null || b.prerelease === null) return 0;
  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const leftPart = a.prerelease[index];
    const rightPart = b.prerelease[index];
    if (leftPart === undefined) return -1;
    if (rightPart === undefined) return 1;
    if (leftPart === rightPart) continue;
    if (typeof leftPart === "number" && typeof rightPart === "number") return leftPart > rightPart ? 1 : -1;
    if (typeof leftPart === "number") return -1;
    if (typeof rightPart === "number") return 1;
    return leftPart > rightPart ? 1 : -1;
  }
  return 0;
}
function trustedAssetUrl(value: string, version: string, fileName: string): boolean {
  return value === `https://github.com/mmukeshbabu2010-dot/jee-tracker/releases/download/v${version}/${fileName}`;
}
export function getStableReleaseVersion(release: StableRelease): string {
  const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(release.tag_name);
  if (!match || release.draft || release.prerelease) {
    throw new Error("GitHub did not return a stable JEE Tracker release.");
  }
  const version = match.slice(1).join(".");
  const expectedPage = `${RELEASE_PAGE_PREFIX}v${version}`;
  if (release.html_url !== expectedPage) {
    throw new Error("The release does not belong to the official JEE Tracker repository.");
  }
  return version;
}

export function validateStableRelease(release: StableRelease): VerifiedRelease {
  const version = getStableReleaseVersion(release);
  if (!Array.isArray(release.assets)) {
    throw new Error("The stable release has no downloadable assets.");
  }
  const apk = release.assets.find((asset) => asset.name === "app-release.apk");
  const manifest = release.assets.find((asset) => asset.name === "update-manifest.json");
  if (!apk || !manifest
    || !trustedAssetUrl(apk.browser_download_url, version, "app-release.apk")
    || !trustedAssetUrl(manifest.browser_download_url, version, "update-manifest.json")) {
    throw new Error("The stable release is missing trusted update assets.");
  }
  return {
    version,
    title: release.name?.trim() || `JEE Tracker v${version}`,
    notes: (release.body ?? "").trim(),
    apkUrl: apk.browser_download_url,
    manifestUrl: manifest.browser_download_url,
  };
}

/** Window event fired by the About page to re-run the Android update check. */
export const ANDROID_UPDATE_CHECK_EVENT = "jee-tracker:check-android-update";

export type AndroidUpdatePromptState = {
  latestVersion: string;
  installedVersion: string;
  dismissedVersion: string | null;
  mandatory: boolean;
  force?: boolean;
};

/**
 * Optional updates are shown at most once per version (not on every launch);
 * a manual check (`force`) or a mandatory update always shows the prompt.
 */
export function shouldPresentAndroidUpdate({
  latestVersion,
  installedVersion,
  dismissedVersion,
  mandatory,
  force = false,
}: AndroidUpdatePromptState): boolean {
  if (compareVersions(latestVersion, installedVersion) <= 0) return false;
  if (force || mandatory) return true;
  return dismissedVersion !== latestVersion;
}

export function isMandatoryForInstalledVersion(
  manifest: UpdateManifest,
  installedVersion: string,
): boolean {
  if (manifest.updateType !== "mandatory") return false;
  if (!parseVersion(manifest.minimumSupportedVersion)) {
    throw new Error("A mandatory release must declare a valid minimum supported version.");
  }
  return compareVersions(installedVersion, manifest.minimumSupportedVersion) < 0;
}
