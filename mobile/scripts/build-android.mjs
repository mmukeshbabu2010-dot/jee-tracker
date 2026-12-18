import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const androidDir = path.resolve(scriptDir, "../android");
const isWindows = process.platform === "win32";
const gradleWrapper = path.join(androidDir, isWindows ? "gradlew.bat" : "gradlew");
const mobilePackagePath = path.resolve(scriptDir, "../package.json");
const miniManifestPath = path.resolve(scriptDir, "../../mini-app/manifest.json");
const appGradlePath = path.join(androidDir, "app", "build.gradle");

const mobilePackage = JSON.parse(fs.readFileSync(mobilePackagePath, "utf8"));
const miniManifest = JSON.parse(fs.readFileSync(miniManifestPath, "utf8"));
if (mobilePackage.version !== miniManifest.version) {
  console.error("mobile/package.json and mini-app/manifest.json must use the same app version.");
  process.exit(1);
}
const versionMatch = /^(\d+)\.(\d+)\.(\d+)$/.exec(miniManifest.version ?? "");
if (!versionMatch) {
  console.error("mini-app/manifest.json must contain a semantic version such as 1.2.0.");
  process.exit(1);
}
const [, major, minor, patch] = versionMatch;
const versionCode = Number(major) * 1_000_000 + Number(minor) * 1_000 + Number(patch);

if (!fs.existsSync(gradleWrapper)) {
  console.error("Android project not found. Run npm run android:add first.");
  process.exit(1);
}

if (!fs.existsSync(appGradlePath)) {
  console.error("Generated Android app/build.gradle not found. Generate and sync the Android project first.");
  process.exit(1);
}

let gradleConfig = fs.readFileSync(appGradlePath, "utf8");
if (!/versionCode\s+\d+/.test(gradleConfig) || !/versionName\s+["'][^"']+["']/.test(gradleConfig)) {
  console.error("Could not find versionCode/versionName in generated app/build.gradle; refusing to build an APK with an unknown version.");
  process.exit(1);
}
gradleConfig = gradleConfig
  .replace(/versionCode\s+\d+/, "versionCode " + versionCode)
  .replace(/versionName\s+["'][^"']+["']/, 'versionName "' + miniManifest.version + '"');
fs.writeFileSync(appGradlePath, gradleConfig);

const result = spawnSync(
  // Use a relative command so paths containing spaces still work on Windows.
  isWindows ? ".\\gradlew.bat" : "./gradlew",
  ["assembleDebug"],
  {
    cwd: androidDir,
    stdio: "inherit",
    shell: isWindows
  }
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
