export interface SemanticVersion {
  major: number;
  minor: number;
  patch: number;
}

export function parseSemanticVersion(version: string): SemanticVersion;
export function deriveVersionCode(version: string): number;
export function replaceAppVersion(gradleConfig: string, version: string): string;
export function decodeKeystoreBase64(value: string): Buffer;
export function addReleaseSigning(gradleConfig: string): string;
export function removeReleaseSigning(gradleConfig: string): string;
