import { describe, expect, it } from "vitest";
// @ts-ignore: The Node build utility is an intentionally standalone ES module.
import {
  addReleaseSigning,
  decodeKeystoreBase64,
  deriveVersionCode,
  parseSemanticVersion,
  removeReleaseSigning,
  replaceAppVersion,
} from "../mobile/scripts/android-build-utils.mjs";

describe("Android build utilities", () => {
  it("derives a stable version code from semantic versions", () => {
    expect(parseSemanticVersion("1.2.1")).toEqual({ major: 1, minor: 2, patch: 1 });
    expect(deriveVersionCode("1.2.1")).toBe(1_002_001);
    expect(deriveVersionCode("1.2.10")).toBe(1_002_010);
  });

  it("rejects malformed semantic versions", () => {
    expect(() => parseSemanticVersion("1.2")).toThrow(/semantic/i);
    expect(() => deriveVersionCode("v1.2.1")).toThrow(/semantic/i);
  });

  it("updates Gradle version metadata safely", () => {
    const gradle = 'android { defaultConfig { versionCode 1 versionName "1.0.0" } }';
    expect(replaceAppVersion(gradle, "1.2.1")).toContain("versionCode 1002001");
    expect(replaceAppVersion(gradle, "1.2.1")).toContain('versionName "1.2.1"');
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
