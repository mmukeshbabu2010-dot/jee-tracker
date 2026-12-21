# JEE Tracker for Android

This folder contains the Capacitor wrapper for the **main Next.js app**. It packages the static export generated in the repository root's `out/` directory, not the separate standalone client in `mini-app/`.

## Requirements

- Node.js 22 or newer
- pnpm 10
- Java 21 (Android Studio's bundled JDK is suitable)
- Android Studio 2025.2.1 or newer
- Android SDK Platform 36 (the compile SDK used by Capacitor 8.7.1; minimum supported Android version is 7.0 / API 24)

Capacitor 8 is used because it supports Node 22 and Android 7.0 (API 24) and newer.

## Build a debug APK

Build the web app with a root URL path. GitHub Pages builds use `/jee-tracker`, which must not be baked into the Android app.

**Windows PowerShell:**

```powershell
pnpm install --frozen-lockfile
$env:NEXT_PUBLIC_BASE_PATH = ""
pnpm build
Remove-Item Env:NEXT_PUBLIC_BASE_PATH
cd mobile
npm ci
npm run android:add
npm run android:build:debug
```

**macOS / Linux:**

```bash
pnpm install --frozen-lockfile
NEXT_PUBLIC_BASE_PATH='' pnpm build
cd mobile
npm ci
npm run android:add
npm run android:build:debug
```

After the first Android project generation, `npm run android:add` is not needed again. The Android version name is read from the root `package.json` and checked against `mobile/package.json`; keep both versions aligned. The version code is derived from the semantic version.

The APK is written to:

```text
mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

## Build a signed release APK

Android requires every distributed update to be signed with the same private key. Create and safeguard a release keystore once; losing it prevents users from installing future updates over the existing app. Never commit the keystore or passwords.

Create the keystore with Java's `keytool` and store it somewhere safe outside the repository:

```bash
keytool -genkeypair -v -keystore jee-tracker-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias jee-tracker
```

For automated GitHub tag releases, add these **secrets to the `android-release` GitHub Actions environment** (not as repository-level secrets): `ANDROID_KEYSTORE_BASE64` (the keystore file encoded as base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (for the command above, `jee-tracker`), and `ANDROID_KEY_PASSWORD`. On macOS/Linux, encode the file with `base64 -w 0 jee-tracker-release.jks` (on macOS, use `base64 jee-tracker-release.jks | tr -d '\\n'`). Never paste the keystore or passwords into source files, commits, or pull-request comments.

From `mobile/`, provide these environment variables and run `npm run android:build:release`:

- `ANDROID_KEYSTORE_BASE64`: base64-encoded keystore file
- `ANDROID_KEYSTORE_PASSWORD`: keystore password
- `ANDROID_KEY_ALIAS`: key alias
- `ANDROID_KEY_PASSWORD`: key password

The build script writes the decoded keystore to a temporary file with owner-only permissions and removes it after Gradle exits. Keep an encrypted backup of the keystore and its passwords outside GitHub.

The signed release APK is written to:

```text
mobile/android/app/build/outputs/apk/release/app-release.apk
```

The package version must match the release tag (`v<version>`) for automated publishing.

## Automated APK builds and downloads

Pull requests can produce a short-lived debug APK artifact for testing. Signed version-tag releases are disabled by default. Before enabling them, a repository administrator must create the `android-release` environment, add `mmukeshbabu2010-dot` as a required reviewer with self-review disabled, restrict deployment to `v*` tags, and add all four signing values above as **environment secrets**. Only after verifying those protections should the administrator set the repository Actions variable `ANDROID_RELEASE_ENABLED` to `true`. If the variable is missing or not `true`, release build and publish jobs are skipped.

For stable public downloads, use the APK asset attached to a GitHub Release. Do not distribute unsigned or debug builds as production updates.

## Important behaviour to verify on a real device

- Progress is stored in the Android app's WebView storage. It is separate from Chrome/browser storage and is not cloud-synced.
- Test backup export and import on-device; file picker and download behaviour can differ inside Android WebView.
- YouTube embeds and external links require network access. Playback availability and view counting are controlled by YouTube; an embedded player does not guarantee a counted view.
- Test Android back navigation, keyboard behaviour, status-bar/safe-area layout, offline startup, and persistence after app restarts before distributing a release build.

Do not put signing keys, passwords, or other secrets in this folder or in Git.
