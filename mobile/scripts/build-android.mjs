import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import {
  addReleaseSigning,
  decodeKeystoreBase64,
  parseSemanticVersion,
  removeReleaseSigning,
  replaceAppVersion,
  resolveAndroidReleaseVersion,
} from "./android-build-utils.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const androidDir = path.resolve(scriptDir, "../android");
const isWindows = process.platform === "win32";
const gradleWrapper = path.join(androidDir, isWindows ? "gradlew.bat" : "gradlew");
const mobilePackagePath = path.resolve(scriptDir, "../package.json");
const rootPackagePath = path.resolve(scriptDir, "../../package.json");
const webOutputDir = path.resolve(scriptDir, "../../out");
const appGradlePath = path.join(androidDir, "app", "build.gradle");
const buildType = process.argv[2] ?? "debug";

const mobilePackage = JSON.parse(fs.readFileSync(mobilePackagePath, "utf8"));
const rootPackage = JSON.parse(fs.readFileSync(rootPackagePath, "utf8"));
if (buildType !== "debug" && buildType !== "release") {
  console.error("Build type must be either 'debug' or 'release'.");
  process.exit(1);
}
if (mobilePackage.version !== rootPackage.version) {
  console.error("mobile/package.json and the root package.json must use the same app version.");
  process.exit(1);
}
try {
  parseSemanticVersion(rootPackage.version);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

if (!fs.existsSync(path.join(webOutputDir, "index.html"))) {
  console.error("Next.js export not found. Run the root build with NEXT_PUBLIC_BASE_PATH='' first.");
  process.exit(1);
}

if (!fs.existsSync(gradleWrapper)) {
  console.error("Android project not found. Run npm run android:add first.");
  process.exit(1);
}

if (!fs.existsSync(appGradlePath)) {
  console.error("Generated Android app/build.gradle not found. Generate and sync the Android project first.");
  process.exit(1);
}

let releaseVersion = rootPackage.version;
let releaseVersionCode;
if (buildType === "release" && process.env.GITHUB_REF_NAME) {
  try {
    ({ version: releaseVersion, versionCode: releaseVersionCode } = resolveAndroidReleaseVersion(
      process.env.GITHUB_REF_NAME,
      rootPackage.version,
    ));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

let gradleConfig = fs.readFileSync(appGradlePath, "utf8");
try {
  gradleConfig = replaceAppVersion(gradleConfig, releaseVersion, releaseVersionCode);
} catch (error) {
  console.error(`${error.message} Refusing to build an APK with an unknown version.`);
  process.exit(1);
}
gradleConfig = removeReleaseSigning(gradleConfig);

let keystorePath;
if (buildType === "release") {
  const requiredSigningValues = [
    ["ANDROID_KEYSTORE_BASE64", process.env.ANDROID_KEYSTORE_BASE64],
    ["ANDROID_KEYSTORE_PASSWORD", process.env.ANDROID_KEYSTORE_PASSWORD],
    ["ANDROID_KEY_ALIAS", process.env.ANDROID_KEY_ALIAS],
    ["ANDROID_KEY_PASSWORD", process.env.ANDROID_KEY_PASSWORD],
  ];
  const missingValues = requiredSigningValues.filter(([, value]) => !value).map(([name]) => name);
  if (missingValues.length > 0) {
    console.error(`Missing Android signing secrets: ${missingValues.join(", ")}.`);
    process.exit(1);
  }


  let keystore;
  try {
    keystore = decodeKeystoreBase64(process.env.ANDROID_KEYSTORE_BASE64);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  const tempDir = process.env.RUNNER_TEMP || os.tmpdir();
  keystorePath = path.join(tempDir, `jee-tracker-release-${process.pid}.jks`);
  fs.writeFileSync(keystorePath, keystore, { mode: 0o600 });
  process.env.ANDROID_KEYSTORE_PATH = keystorePath;

  try {
    gradleConfig = addReleaseSigning(gradleConfig);
  } catch (error) {
    fs.rmSync(keystorePath, { force: true });
    console.error(error.message);
    process.exit(1);
  }
}

fs.writeFileSync(appGradlePath, gradleConfig);

const nativeUpdater = spawnSync(
  process.execPath,
  [path.join(scriptDir, "install-native-updater.mjs")],
  { cwd: path.resolve(scriptDir, ".."), stdio: "inherit" },
);
if (nativeUpdater.error || nativeUpdater.status !== 0) {
  console.error(nativeUpdater.error?.message || "Could not install the native APK updater.");
  process.exit(nativeUpdater.status ?? 1);
}

let result;
try {
  result = spawnSync(
    // Use a relative command so paths containing spaces still work on Windows.
    isWindows ? ".\\gradlew.bat" : "./gradlew",
    [buildType === "release" ? "assembleRelease" : "assembleDebug"],
    {
      cwd: androidDir,
      stdio: "inherit",
      shell: isWindows
    }
  );
} finally {
  if (keystorePath) fs.rmSync(keystorePath, { force: true });
}

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
