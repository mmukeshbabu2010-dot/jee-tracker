import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";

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
const versionMatch = /^(\d+)\.(\d+)\.(\d+)$/.exec(rootPackage.version ?? "");
if (!versionMatch) {
  console.error("The root package.json must contain a semantic version such as 1.2.1.");
  process.exit(1);
}
const [, major, minor, patch] = versionMatch;
const versionCode = Number(major) * 1_000_000 + Number(minor) * 1_000 + Number(patch);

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

let gradleConfig = fs.readFileSync(appGradlePath, "utf8");
if (!/versionCode\s+\d+/.test(gradleConfig) || !/versionName\s+["'][^"']+["']/.test(gradleConfig)) {
  console.error("Could not find versionCode/versionName in generated app/build.gradle; refusing to build an APK with an unknown version.");
  process.exit(1);
}
gradleConfig = gradleConfig
  .replace(/versionCode\s+\d+/, "versionCode " + versionCode)
  .replace(/versionName\s+["'][^"']+["']/, 'versionName "' + rootPackage.version + '"');

const signingConfigMarker = /\/\/ JEE_TRACKER_RELEASE_SIGNING_START[\s\S]*?\/\/ JEE_TRACKER_RELEASE_SIGNING_END\s*/g;
gradleConfig = gradleConfig
  .replace(signingConfigMarker, "")
  .replace(/\s*signingConfig signingConfigs\.release \/\/ JEE_TRACKER_RELEASE_SIGNING\s*/g, "\n");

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

  if (process.env.GITHUB_REF_NAME && process.env.GITHUB_REF_NAME !== `v${rootPackage.version}`) {
    console.error(`Release tag must be v${rootPackage.version} to match package.json.`);
    process.exit(1);
  }

  const keystoreBase64 = process.env.ANDROID_KEYSTORE_BASE64;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(keystoreBase64)) {
    console.error("ANDROID_KEYSTORE_BASE64 must contain a base64-encoded keystore.");
    process.exit(1);
  }
  const keystore = Buffer.from(keystoreBase64, "base64");
  if (keystore.length === 0) {
    console.error("ANDROID_KEYSTORE_BASE64 decoded to an empty file.");
    process.exit(1);
  }

  const tempDir = process.env.RUNNER_TEMP || os.tmpdir();
  keystorePath = path.join(tempDir, `jee-tracker-release-${process.pid}.jks`);
  fs.writeFileSync(keystorePath, keystore, { mode: 0o600 });
  process.env.ANDROID_KEYSTORE_PATH = keystorePath;

  const signingBlock = `
    // JEE_TRACKER_RELEASE_SIGNING_START
    signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }
    // JEE_TRACKER_RELEASE_SIGNING_END
`;
  if (!/buildTypes\s*\{\s*release\s*\{/.test(gradleConfig)) {
    fs.rmSync(keystorePath, { force: true });
    console.error("Could not find the generated release build type in app/build.gradle.");
    process.exit(1);
  }
  gradleConfig = gradleConfig.replace(/(\s*buildTypes\s*\{)/, `${signingBlock}$1`);
  gradleConfig = gradleConfig.replace(
    /(buildTypes\s*\{\s*release\s*\{)/,
    "$1\n            signingConfig signingConfigs.release // JEE_TRACKER_RELEASE_SIGNING",
  );
}

fs.writeFileSync(appGradlePath, gradleConfig);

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
