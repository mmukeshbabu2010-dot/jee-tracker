import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const mobilePackage = JSON.parse(readFileSync(resolve(root, "mobile/package.json"), "utf8")) as {
  version: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};
const appPackage = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  version: string;
};
const capacitorConfig = JSON.parse(
  readFileSync(resolve(root, "mobile/capacitor.config.json"), "utf8"),
) as { appId: string; webDir: string };
const lockfile = JSON.parse(readFileSync(resolve(root, "mobile/package-lock.json"), "utf8")) as {
  packages: Record<string, { version?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>;
};
const workflow = readFileSync(resolve(root, ".github/workflows/android-apk.yml"), "utf8");
const buildScript = readFileSync(resolve(root, "mobile/scripts/build-android.mjs"), "utf8");
const buildUtils = readFileSync(resolve(root, "mobile/scripts/android-build-utils.mjs"), "utf8");
const nativeUpdaterScript = readFileSync(resolve(root, "mobile/scripts/install-native-updater.mjs"), "utf8");
const nativeUpdaterPlugin = readFileSync(resolve(root, "mobile/native/android/ApkUpdaterPlugin.java"), "utf8");
const releaseWorkflow = workflow;

describe("Capacitor Android wrapper", () => {
  it("uses the current app version and bundles the Next.js static export", () => {
    expect(mobilePackage.version).toBe(appPackage.version);
    expect(capacitorConfig.appId).toBe("com.vruntime.jeetracker");
    expect(capacitorConfig.webDir).toBe("../out");
  });

  it("pins matching Capacitor versions and keeps the wrapper lockfile synchronized", () => {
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

  it("sets the native APK version through the tested build utility", () => {
    expect(buildScript).toContain("replaceAppVersion");
    expect(buildScript).toContain("rootPackage.version");
    expect(buildScript).toContain("index.html");
    expect(buildScript).toContain("assembleRelease");
    expect(buildUtils).toContain("versionName");
    expect(buildUtils).toContain("versionCode");
    expect(buildUtils).toContain("replaceAppVersion");
  });

  it("builds the web export before syncing Android and only adds Android when needed", () => {
    expect(workflow).toContain("npm ci --no-audit --no-fund");
    expect(workflow).not.toContain("Upload generated npm lockfile");
    expect(workflow).toContain("if [ ! -f android/gradlew ]");
    expect(workflow).toContain("pnpm install --frozen-lockfile");
    expect(workflow).toContain("NEXT_PUBLIC_BASE_PATH: \"\"");
    expect(workflow).toContain("pnpm build");
  });

  it("only uploads the debug APK on non-tag builds", () => {
    const uploadStep = workflow.slice(workflow.indexOf("- name: Upload debug APK"));
    expect(uploadStep).toMatch(/if:\s*\$\{\{\s*!startsWith\(github\.ref,\s*'refs\/tags\/'\)\s*\}\}/);
  });

  it("uses a protected environment for tagged signed release publishing", () => {
    expect(workflow).toContain("name: android-release");
    expect(workflow).toContain("needs: build-release-apk");
    expect(workflow).toContain("build-release-apk:");
    expect(workflow).toContain("publish-release:");
  });

  it("triggers Android verification for build-affecting configuration", () => {
    expect(workflow).toContain("tsconfig.json");
    expect(workflow).toContain("eslint.config.mjs");
    expect(workflow).toContain("vitest.config.ts");
    expect(workflow).toContain("scripts/**");
  });

  it("publishes signed APKs for version tags using repository secrets", () => {
    expect(workflow).toContain("ANDROID_KEYSTORE_BASE64");
    expect(workflow).toContain("ANDROID_KEYSTORE_PASSWORD");
    expect(workflow).toContain("ANDROID_KEY_ALIAS");
    expect(workflow).toContain("ANDROID_KEY_PASSWORD");
    expect(workflow).toContain("gh release create");
  });

  it("installs the custom native updater into generated Capacitor projects", () => {
    expect(buildScript).toContain("install-native-updater.mjs");
    expect(nativeUpdaterScript).toContain("registerPlugin(ApkUpdaterPlugin.class)");
    expect(nativeUpdaterScript).toContain("public void onCreate(Bundle savedInstanceState)");
    expect(nativeUpdaterScript).toContain("REQUEST_INSTALL_PACKAGES");
    expect(nativeUpdaterScript).toContain("FileProvider");
    expect(nativeUpdaterPlugin).toContain("@CapacitorPlugin(name = \"ApkUpdater\")");
    expect(nativeUpdaterPlugin).toContain("MessageDigest.isEqual");
    expect(nativeUpdaterPlugin).toContain("getSigningCertificateHistory");
  });

  it("publishes a checksum-bearing manifest beside each signed release APK", () => {
    expect(releaseWorkflow).toContain("update-manifest.json");
    expect(releaseWorkflow).toContain("!contains(github.ref_name, '-')");
    expect(releaseWorkflow).toContain("--prerelease");
    expect(releaseWorkflow).toContain("sha256");
    expect(releaseWorkflow).toContain("JEE_TRACKER_UPDATE_TYPE");
    expect(releaseWorkflow).toContain("JEE_TRACKER_MINIMUM_SUPPORTED_VERSION");
  });
});
