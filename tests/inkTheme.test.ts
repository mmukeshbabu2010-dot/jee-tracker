import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { applyThemeWithInkBleed } from "../mini-app/inkbleed.js";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("Vruntime ink theme implementation", () => {
  it("website applies theme changes immediately and animates System changes", () => {
    const page = read("src/app/settings/page.tsx");
    const applier = read("src/components/ThemeApplier.tsx");

    // Theme write should not wait for the 500 ms autosave timer.
    expect(page).toContain("writeSettings(validateSettings(next))");
    expect(page).toContain("queueInkOrigin(origin)");

    expect(applier).toContain("applyThemeWithInkBleed");
    expect(applier).toContain("takeQueuedInkOrigin");
    expect(applier).toContain('addEventListener("change", onSystemThemeChange)');
    expect(applier).toContain('root.style.colorScheme = theme');
  });

  it("mini-app animates theme changes and reacts to System changes", () => {
    const app = read("mini-app/app.js");
    const miniInk = read("mini-app/inkbleed.js");

    expect(app).toContain('from "./inkbleed.js"');
    expect(app).toContain("applyThemeWithInkBleed(next, origin, setThemeAttribute)");
    expect(app).toContain("applyTheme(true, e.target)");
    expect(app).toContain("onSystemThemeChange");
    expect(miniInk).toContain("startViewTransition");
    expect(miniInk).toContain("prefers-reduced-motion");
  });

  it("mini-app ink transition falls back to an instant switch without a DOM", async () => {
    const applied: string[] = [];
    await applyThemeWithInkBleed("dark", undefined, (theme) => applied.push(theme));
    expect(applied).toEqual(["dark"]);
  });
});

describe("Vruntime Labs attribution", () => {
  it("shows the required credit and both contact links on both About pages", () => {
    for (const path of ["src/app/about/page.tsx", "mini-app/index.html"]) {
      const html = read(path);
      expect(html).toContain("Theme transition by");
      expect(html).toContain("https://github.com/vruntime-labs");
      expect(html).toContain("mailto:vruntimelabs@gmail.com");
      expect(html).toContain("third-party-notices.txt");

      const githubLink = /<a\b[^>]*href="https:\/\/github\.com\/vruntime-labs"[^>]*>/i.exec(html);
      expect(githubLink, `${path} should link Vruntime Labs`).not.toBeNull();
      expect(githubLink?.[0]).toContain('target="_blank"');
      expect(githubLink?.[0]).toContain('rel="noopener noreferrer"');

      expect(/<a\b[^>]*href="mailto:vruntimelabs@gmail\.com"[^>]*>/i.test(html)).toBe(true);
    }
  });

  it("keeps the license and notice with the source and both static clients", () => {
    const notice = read("THIRD_PARTY_NOTICES.md");
    expect(notice).toContain("Vruntime Labs Attribution License (VLAL) v1.0");
    expect(notice).toContain("https://github.com/vruntime-labs");
    expect(notice).toContain("vruntimelabs@gmail.com");
    expect(notice).toContain("Copyright (c) 2026 Vruntime Labs");
    expect(existsSync(resolve(root, "public/third-party-notices.txt"))).toBe(true);
    expect(existsSync(resolve(root, "mini-app/third-party-notices.txt"))).toBe(true);
    expect(read("public/third-party-notices.txt")).toBe(notice);
    expect(read("mini-app/third-party-notices.txt")).toBe(notice);
  });

  it("keeps the upstream copyright/license header in both implementations", () => {
    for (const path of ["src/lib/inkbleed.ts", "mini-app/inkbleed.js"]) {
      const source = read(path);
      expect(source).toContain("Copyright (c) 2026");
      expect(source).toContain("Vruntime Labs");
      expect(source).toContain("Attribution License v1.0");
    }
  });
});
