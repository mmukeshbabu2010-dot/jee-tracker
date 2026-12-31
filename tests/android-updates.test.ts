import { describe, expect, it } from "vitest";
import {
  compareVersions,
  getStableReleaseVersion,
  isMandatoryForInstalledVersion,
  shouldPresentAndroidUpdate,
  validateStableRelease,
  type StableRelease,
  type UpdateManifest,
} from "../src/lib/android-updates";

function release(overrides: Partial<StableRelease> = {}): StableRelease {
  return {
    tag_name: "v1.3.3",
    name: "JEE Tracker 1.3.3",
    body: "Bug fixes and improvements.",
    html_url: "https://github.com/mmukeshbabu2010-dot/jee-tracker/releases/tag/v1.3.3",
    prerelease: false,
    draft: false,
    assets: [
      {
        name: "app-release.apk",
        browser_download_url: "https://github.com/mmukeshbabu2010-dot/jee-tracker/releases/download/v1.3.3/app-release.apk",
      },
      {
        name: "update-manifest.json",
        browser_download_url: "https://github.com/mmukeshbabu2010-dot/jee-tracker/releases/download/v1.3.3/update-manifest.json",
      },
    ],
    ...overrides,
  };
}

describe("Android update release validation", () => {
  it("compares semantic versions numerically", () => {
    expect(compareVersions("1.10.0", "1.9.9")).toBe(1);
    expect(compareVersions("1.3.2", "1.3.3")).toBe(-1);
    expect(compareVersions("1.3.3", "1.3.3")).toBe(0);
    expect(compareVersions("1.4.0", "1.4.0-beta.2")).toBe(1);
    expect(compareVersions("1.4.0-beta.2", "1.3.2")).toBe(1);
    expect(compareVersions("1.4.0-beta.2", "1.4.0-beta.10")).toBe(-1);
  });

  it("can compare the current version before requiring new-release assets", () => {
    expect(getStableReleaseVersion(release({ assets: [] }))).toBe("1.3.3");
  });

  it("accepts only the official stable release with both expected assets", () => {
    const result = validateStableRelease(release());
    expect(result.version).toBe("1.3.3");
    expect(result.apkUrl).toContain("/app-release.apk");
    expect(result.manifestUrl).toContain("/update-manifest.json");
    expect(result.notes).toBe("Bug fixes and improvements.");
  });

  it("rejects drafts, prereleases and unexpected repositories", () => {
    expect(() => validateStableRelease(release({ draft: true }))).toThrow();
    expect(() => validateStableRelease(release({ prerelease: true }))).toThrow();
    expect(() => validateStableRelease(release({
      html_url: "https://github.com/attacker/jee-tracker/releases/tag/v1.3.3",
    }))).toThrow();
  });

  it("rejects missing assets and URLs outside the exact release path", () => {
    expect(() => validateStableRelease(release({ assets: [] }))).toThrow();
    expect(() => validateStableRelease(release({
      assets: [
        { name: "app-release.apk", browser_download_url: "https://attacker.example/app-release.apk" },
        {
          name: "update-manifest.json",
          browser_download_url: "https://github.com/mmukeshbabu2010-dot/jee-tracker/releases/download/v1.3.3/update-manifest.json",
        },
      ],
    }))).toThrow();
  });

  it("shows optional Android updates once per version, not on every launch", () => {
    const base = {
      latestVersion: "1.4.0",
      installedVersion: "1.3.2",
      dismissedVersion: null,
      mandatory: false,
    };
    expect(shouldPresentAndroidUpdate(base)).toBe(true);
    expect(shouldPresentAndroidUpdate({ ...base, dismissedVersion: "1.4.0" })).toBe(false);
    expect(shouldPresentAndroidUpdate({ ...base, installedVersion: "1.4.0" })).toBe(false);
    expect(shouldPresentAndroidUpdate({ ...base, dismissedVersion: "1.4.0", force: true })).toBe(true);
    expect(shouldPresentAndroidUpdate({ ...base, dismissedVersion: "1.4.0", mandatory: true })).toBe(true);
  });

  it("requires the minimum supported version for a mandatory update", () => {
    const manifest: UpdateManifest = {
      version: "1.3.3",
      updateType: "mandatory",
      minimumSupportedVersion: "1.3.0",
      sha256: "a".repeat(64),
    };
    expect(isMandatoryForInstalledVersion(manifest, "1.2.9")).toBe(true);
    expect(isMandatoryForInstalledVersion(manifest, "1.3.0")).toBe(false);
    expect(() => isMandatoryForInstalledVersion({
      ...manifest,
      minimumSupportedVersion: "",
    }, "1.2.9")).toThrow();
  });
});
