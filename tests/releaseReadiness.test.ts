import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const packageJson = JSON.parse(read("package.json")) as { version: string; description: string };
const miniManifest = JSON.parse(read("mini-app/manifest.json")) as { version: string; description: string };
const changelog = read("CHANGELOG.md");

describe("v1.2.0 release metadata", () => {
  it("keeps package, mini-app manifest and changelog on v1.2.0", () => {
    expect(packageJson.version).toBe("1.2.0");
    expect(miniManifest.version).toBe(packageJson.version);
    expect(changelog).toMatch(/^## \\[1\\.2\\.0\\] - 2026-12-18$/m);
  });

  it("keeps the mini-app description aligned with the web package", () => {
    expect(miniManifest.description).toBe(packageJson.description);
    expect(packageJson.description).toContain("chapter-wise theory");
    expect(packageJson.description).toContain("local backups");
  });

  it("documents the shipped chapter tracker and memo limits", () => {
    expect(changelog).toMatch(/Theory, Questions and Revision independently/i);
    expect(changelog).toMatch(/2,000 characters per chapter/i);
    expect(changelog).toMatch(/retry the pending values/i);
  });

  it("clearly states local-only storage and unavailable cloud sync", () => {
    for (const path of ["src/app/about/page.tsx", "mini-app/index.html"]) {
      const content = read(path);
      expect(content).toMatch(/chapter-wise Theory, Questions and Revision/i);
      expect(content).toMatch(/account sign-in and cloud sync are not available yet/i);
      expect(content).toMatch(/stored locally|stored on this device/i);
    }
    for (const path of ["src/app/account/page.tsx", "mini-app/app.js"]) {
      const content = read(path);
      expect(content).toContain("Account sign-in and cloud sync are not available yet.");
      expect(content).not.toContain("Sign in to sync your progress across devices.");
    }
  });
});
