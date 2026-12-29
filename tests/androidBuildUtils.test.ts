import { describe, expect, it } from "vitest";
import {
  addReleaseSigning,
  decodeKeystoreBase64,
  deriveVersionCode,
  parseSemanticVersion,
  resolveAndroidReleaseVersion,
  removeReleaseSigning,
  replaceAppVersion,
} from "../mobile/scripts/android-build-utils.mjs";

describe("Android build utilities", () => {
  it("derives a stable version code from semantic versions", () => {
    expect(parseSemanticVersion("1.2.1")).toEqual({ major: 1, minor: 2, patch: 1 });
    expect(deriveVersionCode("1.2.1")).toBe(1_002_001);
    expect(deriveVersionCode("1.2.10")).toBe(1_002_010);
  });

  it("keeps version components within collision-free slots and Android's limit", () => {
    expect(deriveVersionCode("2100.0.0")).toBe(2_100_000_000);
    expect(deriveVersionCode("2099.999.999")).toBe(2_099_999_999);
    expect(() => deriveVersionCode("2100.0.1")).toThrow(/version code/i);
    expect(() => deriveVersionCode("2101.0.0")).toThrow(/major/i);
    expect(() => deriveVersionCode("1.1000.0")).toThrow(/minor and patch/i);
    expect(() => deriveVersionCode("1.0.1000")).toThrow(/minor and patch/i);
    expect(() => deriveVersionCode("0.0.0")).toThrow(/between 1 and/i);

    const versions = ["0.0.1", "1.0.0", "1.2.1", "1.2.10", "2.0.0", "2099.999.999", "2100.0.0"];
    expect(new Set(versions.map(deriveVersionCode)).size).toBe(versions.length);
  });

  it("rejects malformed semantic versions", () => {
    expect(() => parseSemanticVersion("1.2")).toThrow(/semantic/i);
    expect(() => deriveVersionCode("v1.2.1")).toThrow(/semantic/i);
    expect(() => deriveVersionCode("01.2.1")).toThrow(/semantic/i);
  });

  it("resolves stable and beta release tags with upgrade-safe Android version codes", () => {
    expect(resolveAndroidReleaseVersion("v1.3.2", "1.3.2")).toEqual({
      version: "1.3.2",
      versionCode: 1_003_002,
    });
    expect(resolveAndroidReleaseVersion("v1.4.0-beta.1", "1.3.2")).toEqual({
      version: "1.4.0-beta.1",
      versionCode: 1_003_003,
    });
    expect(resolveAndroidReleaseVersion("v1.4.0-beta.2", "1.3.2").versionCode).toBe(1_003_004);
    expect(() => resolveAndroidReleaseVersion("v1.3.2-beta.1", "1.3.2")).toThrow(/newer/i);
    expect(() => resolveAndroidReleaseVersion("v1.4.0-beta.0", "1.3.2")).toThrow(/format/i);
    expect(() => resolveAndroidReleaseVersion("v1.4.0-rc.1", "1.3.2")).toThrow(/format/i);
  });

  it("updates Gradle version metadata safely", () => {
    const gradle = 'android { defaultConfig { versionCode 1 versionName "1.0.0" } }';
    expect(replaceAppVersion(gradle, "1.2.1")).toContain("versionCode 1002001");
    expect(replaceAppVersion(gradle, "1.2.1")).toContain('versionName "1.2.1"');
    expect(replaceAppVersion(gradle, "1.4.0-beta.1", 1_003_003)).toContain("versionCode 1003003");
    expect(replaceAppVersion(gradle, "1.4.0-beta.1", 1_003_003)).toContain('versionName "1.4.0-beta.1"');
    expect(() => replaceAppVersion(gradle, "1.4.0-beta.1", 0)).toThrow(/version code/i);
  });

  it("adds and removes release signing configuration predictably", () => {
    const gradle = "android { buildTypes { release { minifyEnabled false } } }";
    const signed = addReleaseSigning(gradle);
    expect(signed).toContain("signingConfigs");
    expect(signed).toContain("storeFile file(System.getenv(\"ANDROID_KEYSTORE_PATH\"))");
    expect(signed).toContain("signingConfig signingConfigs.release");
    expect(removeReleaseSigning(signed)).not.toContain("JEE_TRACKER_RELEASE_SIGNING");
  });

  it("requires a valid non-empty base64 keystore", () => {
    expect(decodeKeystoreBase64(Buffer.from("keystore").toString("base64")).toString()).toBe("keystore");
    expect(() => decodeKeystoreBase64("")).toThrow(/base64/i);
    expect(() => decodeKeystoreBase64("%%%")).toThrow(/base64/i);
  });
});
