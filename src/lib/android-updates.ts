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

export function compareVersions(left: string, right: string): number {
  const a = parseVersion(left);
  const b = parseVersion(right);
  if (!a || !b) throw new Error("Invalid semantic version.");
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] > b[index] ? 1 : -1;
  }
  return 0;
}

function trustedAssetUrl(value: string, version: string, fileName: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && url.hostname === "github.com"
      && url.pathname === `/mmukeshbabu-dot/jee-tracker/releases/download/v${version}/${fileName}`;
  } catch {
    return false;
  }
}

export function getStableReleaseVersion(release: StableRelease): string {
  const match = /^v(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)$/.exec(release.tag_name);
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
