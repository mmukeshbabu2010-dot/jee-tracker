import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const mobileDir = path.resolve(scriptDir, "..");
const androidDir = path.join(mobileDir, "android");
const sourceDir = path.join(mobileDir, "native", "android");
const appId = "com.vruntime.jeetracker";
const packagePath = appId.split(".");
const javaSource = path.join(sourceDir, "ApkUpdaterPlugin.java");
const pathsSource = path.join(sourceDir, "jee_tracker_file_paths.xml");
const manifestPath = path.join(androidDir, "app", "src", "main", "AndroidManifest.xml");

function walk(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function requireFile(file, label) {
  if (!fs.existsSync(file)) throw new Error(`Missing ${label}: ${file}`);
}

requireFile(path.join(androidDir, "app", "src", "main"), "generated Android app source");
requireFile(javaSource, "native APK updater plugin source");
requireFile(pathsSource, "FileProvider paths resource");
requireFile(manifestPath, "Android manifest");

const javaPackageDir = path.join(androidDir, "app", "src", "main", "java", ...packagePath);
fs.mkdirSync(javaPackageDir, { recursive: true });
fs.copyFileSync(javaSource, path.join(javaPackageDir, "ApkUpdaterPlugin.java"));

const mainActivity = walk(path.join(androidDir, "app", "src", "main", "java"))
  .find((file) => path.basename(file) === "MainActivity.java");
if (!mainActivity) throw new Error("Generated Capacitor MainActivity.java was not found.");
let activity = fs.readFileSync(mainActivity, "utf8");
if (!activity.includes("registerPlugin(ApkUpdaterPlugin.class)")) {
  const classMarker = "public class MainActivity extends BridgeActivity {";
  if (!activity.includes(classMarker)) throw new Error("Unexpected Capacitor MainActivity template; cannot safely register the updater.");
  if (!activity.includes("import android.os.Bundle;")) {
    activity = activity.replace("package com.vruntime.jeetracker;", "package com.vruntime.jeetracker;\n\nimport android.os.Bundle;");
  }
  activity = activity.replace(classMarker, classMarker + `
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ApkUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
`);
  fs.writeFileSync(mainActivity, activity);
}

let manifest = fs.readFileSync(manifestPath, "utf8");
const permission = '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />';
if (!manifest.includes("android.permission.REQUEST_INSTALL_PACKAGES")) {
  manifest = manifest.replace(/<application\b/, `${permission}\n    <application`);
}
const providerName = "androidx.core.content.FileProvider";
if (!manifest.includes(providerName)) {
  const provider = `
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="${appId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/jee_tracker_file_paths" />
        </provider>
`;
  manifest = manifest.replace("</application>", `${provider}    </application>`);
}
fs.writeFileSync(manifestPath, manifest);

const resourceDir = path.join(androidDir, "app", "src", "main", "res", "xml");
fs.mkdirSync(resourceDir, { recursive: true });
fs.copyFileSync(pathsSource, path.join(resourceDir, "jee_tracker_file_paths.xml"));
process.stdout.write("Installed the JEE Tracker native APK updater into the generated Android project.\n");
