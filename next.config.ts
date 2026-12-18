import type { NextConfig } from "next";

/**
 * Pick the URL prefix the app is served under.
 *
 * - GitHub Pages (GitHub Actions sets GITHUB_ACTIONS=true) serves the project
 *   site at /<repo>, i.e. /jee-tracker.
 * - Vercel (and local `next dev`) serve the app at the root URL.
 * - NEXT_PUBLIC_BASE_PATH overrides both; set it to "" to force the root.
 */
export function resolveBasePath(env: Record<string, string | undefined> = process.env): string {
  const explicit = env.NEXT_PUBLIC_BASE_PATH;
  if (explicit !== undefined) {
    const trimmed = explicit.trim().replace(/\/+$/, "");
    if (trimmed === "" || trimmed === "/") return "";
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  }
  if (env.GITHUB_ACTIONS === "true" || env.GITHUB_PAGES === "true") return "/jee-tracker";
  return "";
}

const basePath = resolveBasePath();

const nextConfig: NextConfig = {
  // Static export so the same build can be served from Vercel
  // and bundled into a Capacitor Android app later.
  // GitHub Pages serves project sites under /<repo>/.
  basePath,
  // Expose the resolved prefix to client code (service worker, manifest link).
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
