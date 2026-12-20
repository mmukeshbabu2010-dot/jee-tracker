import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  SITE_ORIGIN,
  PREVIEW_IMAGE_FILENAME,
  PREVIEW_IMAGE_SIZE,
  resolveSiteUrl,
  resolvePreviewImageUrl,
} from "../src/lib/siteMeta";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("site URL and preview image", () => {
  it("defaults to the GitHub Pages project site", () => {
    expect(resolveSiteUrl({})).toBe(SITE_ORIGIN);
    expect(resolveSiteUrl({ NEXT_PUBLIC_BASE_PATH: "/jee-tracker" })).toBe(
      `${SITE_ORIGIN}/jee-tracker`,
    );
    expect(resolveSiteUrl({ NEXT_PUBLIC_BASE_PATH: "jee-tracker/" })).toBe(
      `${SITE_ORIGIN}/jee-tracker`,
    );
  });

  it("honours an explicit production URL and strips a trailing slash", () => {
    expect(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://tracker.example.org/", NEXT_PUBLIC_BASE_PATH: "/jee-tracker" }),
    ).toBe("https://tracker.example.org");
  });

  it("points the preview image at the generated 1200x630 PNG", () => {
    expect(resolvePreviewImageUrl({ NEXT_PUBLIC_BASE_PATH: "/jee-tracker" })).toBe(
      `${SITE_ORIGIN}/jee-tracker/${PREVIEW_IMAGE_FILENAME}`,
    );
    expect(PREVIEW_IMAGE_SIZE).toEqual({ width: 1200, height: 630 });
    for (const path of [
      `public/${PREVIEW_IMAGE_FILENAME}`,
      `mini-app/${PREVIEW_IMAGE_FILENAME}`,
    ]) {
      const asset = resolve(root, path);
      expect(existsSync(asset), `${path} should exist`).toBe(true);
      const bytes = readFileSync(asset);
      // PNG signature and IHDR width/height.
      expect(bytes.subarray(1, 4).toString("ascii")).toBe("PNG");
      expect(bytes.readUInt32BE(16)).toBe(PREVIEW_IMAGE_SIZE.width);
      expect(bytes.readUInt32BE(20)).toBe(PREVIEW_IMAGE_SIZE.height);
    }
  });
});

describe("website meta tags", () => {
  const layout = read("src/app/layout.tsx");

  it("publishes Open Graph and Twitter card metadata with the preview image", () => {
    expect(layout).toContain("metadataBase: new URL(siteUrl)");
    expect(layout).toContain("openGraph:");
    expect(layout).toContain("type: \"website\"");
    expect(layout).toContain("twitter:");
    expect(layout).toContain('card: "summary_large_image"');
    expect(layout).toContain("images:");
    expect(layout).toContain("resolvePreviewImageUrl");
    expect(layout).toContain("width: PREVIEW_IMAGE_SIZE.width");
    expect(layout).toContain("height: PREVIEW_IMAGE_SIZE.height");
  });

  it("includes icon and robots metadata", () => {
    expect(layout).toContain("icons:");
    expect(layout).toContain("apple:");
    expect(layout).toContain("robots: { index: true, follow: true }");
    expect(layout).toContain("manifest:");
  });

  it("keeps a regenerate script for the preview image", () => {
    const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
    expect(pkg.scripts["og-image"]).toContain("scripts/generate-og-image.mjs");
    expect(existsSync(resolve(root, "scripts/generate-og-image.mjs"))).toBe(true);
  });
});

describe("mini-app meta tags", () => {
  const html = read("mini-app/index.html");

  it("includes description, icon and social preview tags", () => {
    expect(html).toContain('<meta name="description"');
    expect(html).toContain('<link rel="icon"');
    expect(html).toContain('<link rel="apple-touch-icon"');
    expect(html).toContain('property="og:title"');
    expect(html).toContain('property="og:description"');
    expect(html).toContain(`property="og:image" content="${PREVIEW_IMAGE_FILENAME}"`);
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="630"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain(`name="twitter:image" content="${PREVIEW_IMAGE_FILENAME}"`);
  });
});
