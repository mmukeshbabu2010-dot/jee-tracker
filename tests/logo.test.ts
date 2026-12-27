import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const exists = (path: string) => existsSync(resolve(root, path));

const VARIANTS = ["color", "monochrome", "bw", "negative", "light", "dark"] as const;

describe("JEE Tracker badge logo set", () => {
  it("ships SVG and PNG masters for every variant", () => {
    for (const variant of VARIANTS) {
      expect(exists(`assets/logo/jee-tracker-logo-${variant}.svg`), variant).toBe(true);
      expect(exists(`assets/logo/jee-tracker-logo-${variant}.png`), variant).toBe(true);
    }
  });

  it("uses the brand palette and badge geometry in the colour master", () => {
    const color = read("assets/logo/jee-tracker-logo-color.svg");
    expect(color).toContain('fill="#C2410C"');
    expect(color).toContain('fill="#FAF8F5"');
    expect(color).toContain(">JEE<");
    expect(color).toContain(">Tracker<");
    expect(read("assets/logo/jee-tracker-logo-negative.svg")).toContain('fill="#000000"');
    expect(read("assets/logo/jee-tracker-logo-bw.svg")).toContain('fill="#000000"');
  });

  it("ships web favicon and PWA icon files referenced by layout and manifest", () => {
    for (const path of [
      "public/favicon.ico",
      "public/icons/favicon-16.png",
      "public/icons/favicon-32.png",
      "public/icons/favicon-48.png",
      "public/icons/apple-touch-icon.png",
      "public/icons/icon-192.png",
      "public/icons/icon-512.png",
      "public/icons/icon-512-maskable.png",
    ]) {
      expect(exists(path), path).toBe(true);
    }
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain("favicon.ico");
    expect(layout).toContain("apple-touch-icon.png");
    const manifest = JSON.parse(read("public/manifest.webmanifest")) as {
      icons: { src: string }[];
      background_color: string;
    };
    expect(manifest.background_color).toBe("#faf8f5");
    for (const icon of manifest.icons) {
      expect(exists(`public/${icon.src}`), icon.src).toBe(true);
    }
  });

  it("ships Android launcher icons and Capacitor asset inputs", () => {
    for (const density of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
      expect(exists(`public/icons/android/mipmap-${density}/ic_launcher.png`), density).toBe(true);
      expect(exists(`public/icons/android/drawable-${density}/ic_launcher_foreground.png`), density).toBe(true);
    }
    for (const path of ["mobile/resources/icon.png", "mobile/resources/icon-foreground.png", "mobile/resources/icon-background.png"]) {
      expect(exists(path), path).toBe(true);
    }
    expect(exists("mobile/scripts/apply-app-icon.mjs")).toBe(true);
    const workflow = read(".github/workflows/android-apk.yml");
    expect(workflow.match(/Apply JEE Tracker app icon/g)).toHaveLength(2);
    expect(workflow).toContain("node scripts/apply-app-icon.mjs");
  });

  it("renders the badge in the app shell instead of a plain letter badge", () => {
    const appShell = read("src/components/AppShell.tsx");
    expect(appShell).toContain('from "./Logo"');
    expect(appShell).toContain('<Link className="topbar-brand" href="/" aria-label="JEE Tracker home">');
    expect(appShell).toContain('<Logo variant="auto" size={34} />');
    expect(appShell).not.toContain("brand-badge");
    const logo = read("src/components/Logo.tsx");
    for (const variant of ["color", "monochrome", "bw", "negative"]) {
      expect(logo, variant).toContain(variant);
    }
    const css = read("src/app/globals.css");
    expect(css).toContain('[data-theme="dark"] .brand-logo-dark');
    expect(css).toContain(".topbar-brand { display: none;");
    expect(css).toContain(".topbar-brand { display: inline-flex; align-items: center; }");
    const iconApplier = read("mobile/scripts/apply-app-icon.mjs");
    expect(iconApplier).toContain("Required launcher icon is missing");
    expect(iconApplier).toContain("Required adaptive icon foreground is missing");
    expect(css).not.toContain("brand-badge");
  });
});
