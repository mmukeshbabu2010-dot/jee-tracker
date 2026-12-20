/**
 * Canonical public URLs for meta tags (Open Graph, Twitter, canonical links).
 *
 * The default is the GitHub Pages project site. Set NEXT_PUBLIC_SITE_URL
 * (for example a custom domain) to override it; otherwise the origin is
 * combined with the deployment base path used by next.config.ts.
 */
export const SITE_ORIGIN = "https://mmukeshbabu2010-dot.github.io";
export const PREVIEW_IMAGE_FILENAME = "og-image.png";
export const PREVIEW_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export function resolveSiteUrl(env: Record<string, string | undefined> = process.env): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const rawBase = (env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/+$/, "");
  const base = !rawBase || rawBase === "/" ? "" : rawBase.startsWith("/") ? rawBase : `/${rawBase}`;
  return `${SITE_ORIGIN}${base}`;
}

export function resolvePreviewImageUrl(env: Record<string, string | undefined> = process.env): string {
  return `${resolveSiteUrl(env)}/${PREVIEW_IMAGE_FILENAME}`;
}
