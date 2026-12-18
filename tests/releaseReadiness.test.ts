import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const websiteAbout = readFileSync(resolve(root, "src/app/about/page.tsx"), "utf8");
const miniAppHtml = readFileSync(resolve(root, "mini-app/index.html"), "utf8");
const websiteAccount = readFileSync(resolve(root, "src/app/account/page.tsx"), "utf8");
const miniAppJs = readFileSync(resolve(root, "mini-app/app.js"), "utf8");
const packageJson = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  version: string;
  description: string;
};
const miniManifest = JSON.parse(readFileSync(resolve(root, "mini-app/manifest.json"), "utf8")) as {
  version: string;
  description: string;
};
const changelog = readFileSync(resolve(root, "CHANGELOG.md"), "utf8");

describe("release metadata", () => {
  it("keeps package, mini-app manifest and changelog on the same release version", () => {
    expect(packageJson.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(miniManifest.version).toBe(packageJson.version);
    const releases = [...changelog.matchAll(/^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})$/gm)];
    expect(releases.length).toBeGreaterThan(0);
    expect(releases[0][1]).toBe(packageJson.version);
  });

  it("keeps the mini-app manifest description accurate", () => {
    expect(miniManifest.description).toBe(packageJson.description);
  });

  it("describes capabilities that are implemented today", () => {
    for (const feature of [
      "syllabus progress",
      "exam countdowns",
      "daily targets",
      "courses",
      "YouTube revision videos",
      "local backups",
    ]) {
      expect(packageJson.description).toContain(feature);
    }
  });
});

describe("About-page feature accuracy", () => {
  it.each([
    ["website", websiteAbout],
    ["mini-app", miniAppHtml],
  ])("%s describes the available study features", (_name, content) => {
    expect(content).toMatch(/syllabus progress/i);
    expect(content).toMatch(/daily study target/i);
    expect(content).toMatch(/exam countdown/i);
    expect(content).toMatch(/courses/i);
    expect(content).toMatch(/YouTube revision videos/i);
    expect(content).toMatch(/theme/i);
    expect(content).toMatch(/export a backup/i);
    expect(content).toMatch(/import/i);
  });

  it.each([
    ["website", websiteAbout],
    ["mini-app", miniAppHtml],
  ])("%s does not advertise unfinished features as available", (_name, content) => {
    for (const unavailableClaim of [
      /daily study log and streaks/i,
      /mock test scores/i,
      /weekly planner/i,
      /weekly report cards/i,
      /mistake notebook/i,
      /study hours, mock tests, revision/i,
    ]) {
      expect(content).not.toMatch(unavailableClaim);
    }
  });

  it.each([
    ["website", websiteAbout],
    ["mini-app", miniAppHtml],
  ])("%s clearly states that sign-in and cloud sync are unavailable", (_name, content) => {
    expect(content).toMatch(/account sign-in and cloud sync are not\s+available yet/i);
    expect(content).toMatch(/stored locally/i);
  });
});

describe("Account-page availability messaging", () => {
  it.each([
    ["website", websiteAccount],
    ["mini-app", miniAppJs],
  ])("%s does not promise unavailable cross-device sync", (_name, content) => {
    expect(content).toContain("Account sign-in and cloud sync are not available yet.");
    expect(content).not.toContain("Sign in to sync your progress across devices.");
    expect(content).not.toMatch(/safely stored/i);
    expect(content).toMatch(/stored on this device|stored locally/i);
  });
});
