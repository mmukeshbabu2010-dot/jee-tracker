export interface SemanticVersion {
  major: number;
  minor: number;
  patch: number;
}

export interface AndroidReleaseVersion {
  version: string;
  versionCode: number;
}

export function parseSemanticVersion(version: string): SemanticVersion;
export function deriveVersionCode(version: string): number;
export function resolveAndroidReleaseVersion(tagName: string | undefined, packageVersion: string): AndroidReleaseVersion;
export function replaceAppVersion(gradleConfig: string, version: string, versionCode?: number): string;
export function decodeKeystoreBase64(value: string): Buffer;
export function addReleaseSigning(gradleConfig: string): string;
export function removeReleaseSigning(gradleConfig: string): string;
