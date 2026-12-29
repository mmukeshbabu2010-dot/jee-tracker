import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { resolveBasePath } from "../next.config";

const root = process.cwd();

describe("deployment base path", () => {
  it("uses /jee-tracker on GitHub Actions (GitHub Pages)", () => {
    expect(resolveBasePath({ GITHUB_ACTIONS: "true" })).toBe("/jee-tracker");
    expect(resolveBasePath({ GITHUB_PAGES: "true" })).toBe("/jee-tracker");
  });

  it("uses the root URL on Vercel and locally", () => {
    expect(resolveBasePath({ VERCEL: "1" })).toBe("");
    expect(resolveBasePath({})).toBe("");
  });

  it("lets NEXT_PUBLIC_BASE_PATH override the environment", () => {
    expect(resolveBasePath({ GITHUB_ACTIONS: "true", NEXT_PUBLIC_BASE_PATH: "" })).toBe("");
    expect(resolveBasePath({ GITHUB_ACTIONS: "true", NEXT_PUBLIC_BASE_PATH: "/" })).toBe("");
    expect(resolveBasePath({ VERCEL: "1", NEXT_PUBLIC_BASE_PATH: "/jee-tracker/" })).toBe("/jee-tracker");
    expect(resolveBasePath({ VERCEL: "1", NEXT_PUBLIC_BASE_PATH: "jee-tracker" })).toBe("/jee-tracker");
  });
});

describe("PWA resources work under any base path", () => {
  const manifest = JSON.parse(
    readFileSync(resolve(root, "public/manifest.webmanifest"), "utf8"),
  ) as {
    start_url: string;
    scope: string;
    icons: { src: string }[];
  };
  const sw = readFileSync(resolve(root, "public/sw.js"), "utf8");

  it("manifest uses relative URLs resolved against the manifest location", () => {
    expect(manifest.start_url).not.toMatch(/^\//);
    expect(manifest.scope).not.toMatch(/^\//);
    for (const icon of manifest.icons) {
      expect(icon.src).not.toMatch(/^\//);
    }
  });

  it("service worker derives its base path from its registration scope", () => {
    expect(sw).toContain("self.registration.scope");
    expect(sw).not.toContain('"/jee-tracker');
    expect(sw).not.toContain("'/jee-tracker");
  });

  it("waits for the student before activating a website update", () => {
    const installStart = sw.indexOf('self.addEventListener("install"');
    const messageStart = sw.indexOf('self.addEventListener("message"');
    const installHandler = sw.slice(installStart, messageStart);
    expect(installHandler).not.toContain("skipWaiting");
    expect(sw).toContain('event.data?.type === "SKIP_WAITING"');
    expect(sw).toContain('const CACHE_NAME = "jee-tracker-v4"');
    expect(sw).toContain('k.startsWith("jee-tracker-")');
  });
});


 
describe("Pages deployment safety", () => {
  const workflow = readFileSync(resolve(root, ".github/workflows/deploy.yml"), "utf8");

  it("only deploys from main after verification succeeds", () => {
    const deployJobStart = workflow.search(/^  deploy:\s*$/m);
    expect(deployJobStart).toBeGreaterThanOrEqual(0);
    const deployJob = workflow.slice(deployJobStart);
    expect(deployJob).toMatch(
      /^\s+if:\s*github\.event_name != 'pull_request'\s*&&\s*github\.ref == 'refs\/heads\/main'\s*$/m,
    );
    expect(deployJob).toMatch(/^\s+needs:\s*verify\s*$/m);
  });
});
