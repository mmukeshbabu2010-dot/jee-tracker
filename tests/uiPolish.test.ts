import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

const stylesheets = [
  ["website", read("src/app/globals.css")],
  ["mini-app", read("mini-app/style.css")],
] as const;

function block(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, "g");
  const bodies: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(css))) bodies.push(match[1]);
  return bodies.join("\n");
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each(stylesheets)("%s checklist styles", (_name, css) => {
  it("sizes full-screen layout with svh and keeps a vh fallback", () => {
    expect(block(css, ".app-shell")).toMatch(/min-height:\s*100svh/);
    expect(block(css, ".sidebar")).toMatch(/height:\s*100svh/);
    const vh = (css.match(/100vh/g) ?? []).length;
    const svh = (css.match(/100svh/g) ?? []).length;
    expect(vh).toBe(svh);
    expect(vh).toBeGreaterThan(0);
  });

  it("keeps buttons and preset chips on one line", () => {
    expect(block(css, ".btn")).toMatch(/white-space:\s*nowrap/);
  });

  it("prevents sideways page scroll while leaving tables scrollable", () => {
    expect(css).toMatch(/html,\s*\n?\s*body\s*\{[^}]*overflow-x:\s*clip/);
    expect(block(css, ".table-wrap")).toMatch(/overflow-x:\s*auto/);
  });

  it("draws a visible focus ring for every interactive element", () => {
    expect(css).toMatch(/a:focus-visible[\s\S]*?button:focus-visible[\s\S]*?outline:\s*2px solid var\(--accent\)/);
    expect(css).toMatch(/textarea:focus-visible[\s\S]*?outline:\s*2px solid var\(--accent\)/);
  });

  it("does not clip focus rings inside syllabus cards", () => {
    expect(block(css, ".syllabus-card")).not.toContain("overflow: hidden");
    expect(block(css, ".syllabus-chapter")).toContain("border-radius: inherit");
  });

  it("never sets 12.5px-or-smaller text in a thin weight", () => {
    const small = /Small-text legibility[\s\S]*\{([^}]*)\}/.exec(css);
    expect(small, "small-text legibility block").not.toBeNull();
    const selectors = small?.[0] ?? "";
    for (const target of [
      ".card .card-sub",
      ".hint",
      ".hero-date",
      ".course-tile p",
      ".course-band p",
    ]) {
      expect(selectors).toContain(target);
    }
    expect(small?.[1]).toMatch(/font-weight:\s*500/);
  });

  it("tints dark neutrals and shadows to the accent hue", () => {
    const dark = /\[data-theme="dark"\]\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(dark.length).toBeGreaterThan(0);
    for (const token of ["bg", "surface", "surface-2", "ink", "muted", "line", "line-strong"]) {
      const value = new RegExp(`--${token}:\\s*(#[0-9a-fA-F]{6})`).exec(dark)?.[1];
      expect(value, `--${token} hex value`).toBeTruthy();
      const [r, g, b] = hexToRgb(value as string);
      // Warm (orange-hue) neutrals: red >= green >= blue and not pure grey.
      expect(r, `--${token} should be warm`).toBeGreaterThanOrEqual(g);
      expect(g).toBeGreaterThanOrEqual(b);
      expect(r).toBeGreaterThan(b);
    }
    const shadow = /--shadow:\s*([^;]+);/.exec(dark)?.[1] ?? "";
    expect(shadow).toBeTruthy();
    expect(shadow).not.toMatch(/rgba\(0,\s*0,\s*0/);
    const firstShadowRgb = /rgba\((\d+),\s*(\d+),\s*(\d+)/.exec(shadow);
    expect(firstShadowRgb).not.toBeNull();
    const [sr, sg, sb] = firstShadowRgb!.slice(1, 4).map(Number);
    expect(sr).toBeGreaterThanOrEqual(sg);
    expect(sg).toBeGreaterThanOrEqual(sb);
    expect(sr).toBeGreaterThan(0);
    // Translucent overlays use the same warm dark tint instead of neutral blue-black.
    for (const selector of [".drawer-backdrop", ".dialog-backdrop", ".dialog", ".toast"]) {
      expect(block(css, selector), selector).not.toMatch(/rgba\((15, 17, 23|10, 12, 18|0, 0, 0)/);
    }
  });

  it("keeps dark-theme text readable", () => {
    const dark = /\[data-theme="dark"\]\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    const token = (name: string) =>
      new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(dark)?.[1] as string;
    expect(contrast(token("ink"), token("bg"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("ink"), token("surface"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("muted"), token("surface"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("accent"), token("surface"))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("mini-app full-screen shell", () => {
  it("uses svh on the app container too", () => {
    const css = read("mini-app/style.css");
    expect(block(css, ".app")).toMatch(/min-height:\s*100svh/);
  });
});
