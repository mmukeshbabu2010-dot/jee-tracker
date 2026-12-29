const MAX_ANDROID_VERSION_CODE = 2_100_000_000;
const MAX_VERSION_COMPONENT = 999;
const MAX_MAJOR_COMPONENT = 2_100;

export function parseSemanticVersion(version) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version ?? "");
  if (!match) throw new Error("Package version must be semantic, for example 1.2.1.");
  const parsed = {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
  if (!Object.values(parsed).every(Number.isSafeInteger)) {
    throw new Error("Package version components must be safe integers.");
  }
  if (parsed.major > MAX_MAJOR_COMPONENT) {
    throw new Error(`Package major version cannot exceed ${MAX_MAJOR_COMPONENT}.`);
  }
  if (parsed.minor > MAX_VERSION_COMPONENT || parsed.patch > MAX_VERSION_COMPONENT) {
    throw new Error(`Package minor and patch versions cannot exceed ${MAX_VERSION_COMPONENT}.`);
  }
  return parsed;
}

export function deriveVersionCode(version) {
  const { major, minor, patch } = parseSemanticVersion(version);
  const versionCode = major * 1_000_000 + minor * 1_000 + patch;
  if (versionCode < 1 || versionCode > MAX_ANDROID_VERSION_CODE) {
    throw new Error(`Android version code must be between 1 and ${MAX_ANDROID_VERSION_CODE}.`);
  }
  return versionCode;
}

export function resolveAndroidReleaseVersion(tagName, packageVersion) {
  if (!tagName) {
    return { version: packageVersion, versionCode: deriveVersionCode(packageVersion) };
  }
  if (tagName === `v${packageVersion}`) {
    return { version: packageVersion, versionCode: deriveVersionCode(packageVersion) };
  }

  const match = /^v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))-beta\.([1-9]\d*)$/.exec(tagName);
  if (!match) {
    throw new Error(`Release tag ${tagName} must match v${packageVersion} or use the vX.Y.Z-beta.N prerelease format.`);
  }

  const taggedBaseVersion = match[1];
  const taggedBase = parseSemanticVersion(taggedBaseVersion);
  const current = parseSemanticVersion(packageVersion);
  const isNewer =
    taggedBase.major > current.major ||
    (taggedBase.major === current.major && taggedBase.minor > current.minor) ||
    (taggedBase.major === current.major && taggedBase.minor === current.minor && taggedBase.patch > current.patch);
  if (!isNewer) {
    throw new Error("A beta release tag must target a version newer than the current package version.");
  }

  const prereleaseNumber = Number(match[2]);
  const versionCode = deriveVersionCode(packageVersion) + prereleaseNumber;
  if (!Number.isSafeInteger(versionCode) || versionCode >= deriveVersionCode(taggedBaseVersion)) {
    throw new Error("Beta sequence number is too large for the Android version-code range reserved before the stable release.");
  }

  return { version: `${taggedBaseVersion}-beta.${prereleaseNumber}`, versionCode };
}

export function replaceAppVersion(gradleConfig, version, versionCode = deriveVersionCode(version)) {
  if (!Number.isSafeInteger(versionCode) || versionCode < 1 || versionCode > MAX_ANDROID_VERSION_CODE) {
    throw new Error(`Android version code must be between 1 and ${MAX_ANDROID_VERSION_CODE}.`);
  }
  if (!/versionCode\s+\d+/.test(gradleConfig) || !/versionName\s+["'][^"']+["']/.test(gradleConfig)) {
    throw new Error("Could not find versionCode/versionName in generated app/build.gradle.");
  }
  return gradleConfig
    .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
    .replace(/versionName\s+["'][^"']+["']/, `versionName "${version}"`);
}

export function decodeKeystoreBase64(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) {
    throw new Error("ANDROID_KEYSTORE_BASE64 must contain a base64-encoded keystore.");
  }
  const decoded = Buffer.from(value, "base64");
  if (decoded.length === 0) throw new Error("ANDROID_KEYSTORE_BASE64 decoded to an empty file.");
  return decoded;
}

export function addReleaseSigning(gradleConfig) {
  if (!/buildTypes\s*\{\s*release\s*\{/.test(gradleConfig)) {
    throw new Error("Could not find the generated release build type in app/build.gradle.");
  }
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
  return gradleConfig
    .replace(/(\s*buildTypes\s*\{)/, `${signingBlock}$1`)
    .replace(
      /(buildTypes\s*\{\s*release\s*\{)/,
      '$1\n            signingConfig signingConfigs.release // JEE_TRACKER_RELEASE_SIGNING',
    );
}

export function removeReleaseSigning(gradleConfig) {
  return gradleConfig
    .replace(/\/\/ JEE_TRACKER_RELEASE_SIGNING_START[\s\S]*?\/\/ JEE_TRACKER_RELEASE_SIGNING_END\s*/g, "")
    .replace(/\s*signingConfig signingConfigs\.release \/\/ JEE_TRACKER_RELEASE_SIGNING\s*/g, "\n");
}
