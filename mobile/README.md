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

```powershell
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

For GitHub tag releases, add these repository Actions secrets: `ANDROID_KEYSTORE_BASE64` (the keystore file encoded as base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (for the command above, `jee-tracker`), and `ANDROID_KEY_PASSWORD`. On macOS/Linux, encode the file with `base64 -w 0 jee-tracker-release.jks` (on macOS, use `base64 jee-tracker-release.jks | tr -d '\n'`). Never paste the keystore or passwords into source files, commits, or pull-request comments.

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

Pull requests can produce a short-lived debug APK artifact for testing. A version-tag build can create a signed APK and attach it to a GitHub Release when all four signing values above have been added as repository Actions secrets. Without those secrets, debug builds remain available, but a signed public release cannot be produced.

For stable public downloads, use the APK asset attached to a GitHub Release. Do not distribute unsigned or debug builds as production updates.

## In-app Android updates

The Android app checks the official JEE Tracker GitHub Releases API for the latest stable release. It ignores drafts and prereleases, shows the release notes, and offers a direct in-app APK download. The native updater downloads the release manifest and APK over HTTPS, verifies the SHA-256 digest, checks the package ID and version, and compares the APK signing certificate with the installed app before handing the file to Android's package installer. Android always asks the student to approve installation; the app never installs silently.

**First rollout:** the updater is included in the next Android app release that contains this feature. Students on older APKs must install that first updater-enabled release once using the existing manual release process. After that, future APK releases can be detected and installed from inside JEE Tracker.

Every signed release includes two assets:

- `app-release.apk`: the signed Android package.
- `update-manifest.json`: package ID, version, APK asset name, SHA-256 digest and update policy.

The release workflow reads two optional GitHub Actions repository variables:

- `JEE_TRACKER_UPDATE_TYPE`: `optional` (default), `important` or `mandatory`.
- `JEE_TRACKER_MINIMUM_SUPPORTED_VERSION`: required for `mandatory`, for example `1.3.0`.

Set these under **Settings → Secrets and variables → Actions → Variables**. Use `mandatory` only when versions below the stated minimum genuinely cannot continue working safely or correctly. The minimum version must be a valid semantic version no newer than the release being published. Leave the default `optional` for normal releases.

The web/PWA update flow is separate: a new service worker waits until the student selects **Update now**. Choosing **Later** leaves the current app running until the student accepts the update.

## Important behaviour to verify on a real device

- Progress is stored in the Android app's WebView storage. It is separate from Chrome/browser storage and is not cloud-synced.
- Test backup export and import on-device; file picker and download behaviour can differ inside Android WebView.
- YouTube embeds and external links require network access. Playback availability and view counting are controlled by YouTube; an embedded player does not guarantee a counted view.
- Test Android back navigation, keyboard behaviour, status-bar/safe-area layout, offline startup, and persistence after app restarts before distributing a release build.

Do not put signing keys, passwords, or other secrets in this folder or in Git.
