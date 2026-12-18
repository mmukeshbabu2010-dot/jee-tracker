import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const CHANNEL_URL = "https://www.youtube.com/@JEEByMasterClass";
const GITHUB_URL = "https://github.com/icse-cbse-10-12";
const ATTRIBUTION = "Videos featured in JEE Tracker come from Team MasterClass’s YouTube channel";

const root = process.cwd();
const websiteAbout = readFileSync(resolve(root, "src/app/about/page.tsx"), "utf8");
const miniAppAbout = readFileSync(resolve(root, "mini-app/index.html"), "utf8");
const websiteCss = readFileSync(resolve(root, "src/app/globals.css"), "utf8");
const miniAppCss = readFileSync(resolve(root, "mini-app/style.css"), "utf8");

const pages = [
  ["website About page", websiteAbout],
  ["mini-app About page", miniAppAbout],
] as const;

function anchorTag(html: string, href: string): string | null {
  const escaped = href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`<a\\b[^>]*href="${escaped}"[^>]*>`, "i").exec(html);
  return match ? match[0] : null;
}

describe("JEE MasterClass credits", () => {
  it.each(pages)("%s credits Team MasterClass with neutral, accurate wording", (_name, html) => {
    expect(html).toContain(ATTRIBUTION);
    expect(html).toContain("JEE MasterClass");
    expect(html).toContain("All credit belongs to the original creator.");
    // No claim that permission, sponsorship, partnership or endorsement exists.
    expect(html).not.toMatch(/allowing us|permission|sponsor|partnership|endors(e|ed|ement)/i);
    expect(html).not.toMatch(/thank you/i);
  });

  it.each(pages)("%s links JEE MasterClass to the verified official YouTube channel", (_name, html) => {
    const tag = anchorTag(html, CHANNEL_URL);
    expect(tag, "channel link should exist").not.toBeNull();
    expect(tag).toContain('target="_blank"');
    expect(tag).toContain('rel="noopener noreferrer"');
    expect(tag).toMatch(/aria-label="JEE MasterClass on YouTube \(opens in a new tab\)"/);
    expect(tag).toMatch(/class(Name)?="credit-link"/);
    // The channel name itself is the clickable text.
    expect(new RegExp(`${CHANNEL_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^>]*>\\s*JEE MasterClass\\s*<`).test(html)).toBe(true);
  });

  it.each(pages)("%s keeps the Team MasterClass GitHub link safe", (_name, html) => {
    const tag = anchorTag(html, GITHUB_URL);
    expect(tag, "GitHub link should exist").not.toBeNull();
    expect(tag).toContain('target="_blank"');
    expect(tag).toContain('rel="noopener noreferrer"');
    expect(tag).toMatch(/aria-label="Team MasterClass on GitHub \(opens in a new tab\)"/);
  });

  it("uses a valid https channel URL with no placeholders", () => {
    const url = new URL(CHANNEL_URL);
    expect(url.protocol).toBe("https:");
    expect(url.hostname).toBe("www.youtube.com");
    expect(url.pathname).toBe("/@JEEByMasterClass");
    expect(CHANNEL_URL).not.toMatch(/example|placeholder|todo/i);
    expect(new URL(GITHUB_URL).hostname).toBe("github.com");
  });

  it.each([
    ["website", websiteCss],
    ["mini-app", miniAppCss],
  ])("%s stylesheet provides a visible focus state for credit links", (_name, css) => {
    expect(css).toMatch(/\.credit-link:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--accent\)/);
    expect(css).toMatch(/\.credit-link\s*\{[^}]*text-decoration:\s*underline/);
  });
});
