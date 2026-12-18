import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const androidDir = path.resolve(scriptDir, "../android");
const isWindows = process.platform === "win32";
const gradleWrapper = path.join(androidDir, isWindows ? "gradlew.bat" : "gradlew");
const rootPackagePath = path.resolve(scriptDir, "../../package.json");
const appGradlePath = path.join(androidDir, "app", "build.gradle");

const rootPackage = JSON.parse(fs.readFileSync(rootPackagePath, "utf8"));
const versionMatch = /^(\\d+)\\.(\\d+)\\.(\\d+)$/.exec(rootPackage.version ?? "");
if (!versionMatch) {
  console.error("Root package.json must contain a semantic version (for example, 1.2.0).");
  process.exit(1);
}
const [, major, minor, patch] = versionMatch;
const versionCode = Number(major) * 1_000_000 + Number(minor) * 1_000 + Number(patch);

if (!fs.existsSync(gradleWrapper)) {
  console.error("Android project not found. Run `npm run android:add` first.");
  process.exit(1);
}

if (!fs.existsSync(appGradlePath)) {
  console.error("Generated Android app/build.gradle not found. Run `npm run android:add` and `npm run android:sync` first.");
  process.exit(1);
}

let gradleConfig = fs.readFileSync(appGradlePath, "utf8");
if (!/versionCode\\s+\\d+/.test(gradleConfig) || !/versionName\\s+["'][^"']+["']/.test(gradleConfig)) {
  console.error("Could not find versionCode/versionName in generated app/build.gradle; refusing to build an APK with an unknown version.");
  process.exit(1);
}
gradleConfig = gradleConfig
  .replace(/versionCode\\s+\\d+/, `versionCode ${versionCode}`)
  .replace(/versionName\\s+["'][^"']+["']/, `versionName "${rootPackage.version}"`);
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
