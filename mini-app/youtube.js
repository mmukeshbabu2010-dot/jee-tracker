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
 * External link target for a video: keep a safe URL supplied by the user,
 * otherwise fall back to YouTube's watch page for a valid ID.
 */
export function videoExternalUrl(url, id) {
  if (isSafeHttpUrl(url)) return url;
  return youtubeWatchUrl(id);
}
