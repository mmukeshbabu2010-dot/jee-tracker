// Shared YouTube helpers used by both the React website and the mini app.
// Keep this file free of dependencies so either bundle can load it directly.

/** YouTube video IDs are exactly 11 characters from [A-Za-z0-9_-]. */
export const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function isValidYouTubeId(id) {
  return typeof id === "string" && id.length === 11 && YOUTUBE_ID_RE.test(id);
}

/** Privacy-enhanced embed URL, or null when the id is not a real YouTube ID. */
export function youtubeEmbedUrl(id) {
  if (!isValidYouTubeId(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`;
}

/** Canonical watch URL for an id, or null when the id is invalid. */
export function youtubeWatchUrl(id) {
  if (!isValidYouTubeId(id)) return null;
  return `https://www.youtube.com/watch?v=${id}`;
}

/** Only plain http(s) links may be used as external hrefs. */
export function isSafeHttpUrl(value) {
  if (typeof value !== "string" || value.trim() === "") return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Extract a video ID only from an exact, trusted YouTube hostname.
 * Userinfo and non-default ports are rejected to avoid deceptive URLs.
 */
function youtubeIdFromTrustedUrl(value) {
  if (typeof value !== "string" || value.trim() === "") return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password || parsed.port) return null;

    const host = parsed.hostname.toLowerCase();
    let candidate = null;
    if (host === "youtu.be" || host === "www.youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (host === "youtube.com" || host === "www.youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        candidate = parsed.searchParams.get("v");
      } else {
        const match = /^\/(?:embed|shorts|live)\/([^/]+)\/?$/.exec(parsed.pathname);
        candidate = match?.[1] ?? null;
      }
    }
    return isValidYouTubeId(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

/**
 * Always return a canonical YouTube watch URL. Never forward an arbitrary
 * HTTP(S) URL supplied by stored or imported video data.
 */
export function videoExternalUrl(url, id) {
  if (isValidYouTubeId(id)) return youtubeWatchUrl(id);
  const urlId = youtubeIdFromTrustedUrl(url);
  return urlId ? youtubeWatchUrl(urlId) : null;
}
