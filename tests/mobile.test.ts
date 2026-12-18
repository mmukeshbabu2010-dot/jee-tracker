import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const mobilePackage = JSON.parse(readFileSync(resolve(root, "mobile/package.json"), "utf8")) as {
  version: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};
const capacitorConfig = JSON.parse(
  readFileSync(resolve(root, "mobile/capacitor.config.json"), "utf8"),
) as { appId: string; webDir: string };
const miniManifest = JSON.parse(readFileSync(resolve(root, "mini-app/manifest.json"), "utf8")) as {
  id: string;
  version: string;
};
const lockfile = JSON.parse(readFileSync(resolve(root, "mobile/package-lock.json"), "utf8")) as {
  packages: Record<string, { version?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>;
};
const workflow = readFileSync(resolve(root, ".github/workflows/android-apk.yml"), "utf8");

describe("Capacitor Android wrapper", () => {
  it("uses the mini-app app id and bundles the standalone mini-app entry point", () => {
    expect(capacitorConfig.appId).toBe(miniManifest.id);
    expect(miniManifest.version).toBe(mobilePackage.version);
    expect(capacitorConfig.webDir).toBe("../mini-app");
    expect(existsSync(resolve(root, "mobile", capacitorConfig.webDir, "index.html"))).toBe(true);
  });

  it("uses the v1.2.0 app version and pins matching Capacitor versions", () => {
    expect(mobilePackage.version).toBe("1.2.0");
    const versions = [
      mobilePackage.dependencies["@capacitor/core"],
      mobilePackage.dependencies["@capacitor/android"],
      mobilePackage.devDependencies["@capacitor/cli"],
    ];
    expect(new Set(versions).size).toBe(1);
    expect(versions[0]).toMatch(/^\d+\.\d+\.\d+$/);
    const lockedRoot = lockfile.packages[""];
    expect(lockedRoot.version).toBe(mobilePackage.version);
    expect(lockedRoot.dependencies).toEqual(mobilePackage.dependencies);
    expect(lockedRoot.devDependencies).toEqual(mobilePackage.devDependencies);
  });

  it("sets the native APK version from the wrapper package metadata", () => {
    const buildScript = readFileSync(resolve(root, "mobile/scripts/build-android.mjs"), "utf8");
    expect(buildScript).toContain("mobilePackage.version");
    expect(buildScript).toContain("versionName");
    expect(buildScript).toContain("versionCode");
  });

  it("installs reproducibly from the lockfile and only adds Android when needed", () => {
    expect(workflow).toContain("npm ci --no-audit --no-fund");
    expect(workflow).not.toContain("Upload generated npm lockfile");
    expect(workflow).toContain("if [ ! -f android/gradlew ]");
  });
});
