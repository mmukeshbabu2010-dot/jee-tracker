import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { APP_VERSION } from "../src/lib/version";

const root = process.cwd();

describe("app version is sourced from package.json", () => {
  it("exposes the version declared in package.json", () => {
    const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
      version: string;
    };
    expect(APP_VERSION).toBe(pkg.version);
  });

  it("is 1.1.1 after the release bump", () => {
    expect(APP_VERSION).toBe("1.1.1");
  });
});

describe("About page shows the version", () => {
  it("imports the version from the lib module and renders it", () => {
    const page = readFileSync(resolve(root, "src/app/about/page.tsx"), "utf8");
    expect(page).toContain('import { APP_VERSION } from "@/lib/version";');
    expect(page).toContain("Version {APP_VERSION}");
  });
});
