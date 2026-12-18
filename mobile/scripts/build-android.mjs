import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const androidDir = path.resolve(scriptDir, "../android");
const isWindows = process.platform === "win32";
const gradleWrapper = path.join(androidDir, isWindows ? "gradlew.bat" : "gradlew");

if (!fs.existsSync(gradleWrapper)) {
  console.error("Android project not found. Run `npm run android:add` first.");
  process.exit(1);
}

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
