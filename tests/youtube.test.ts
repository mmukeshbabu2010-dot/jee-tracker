import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  isValidYouTubeId,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  isSafeHttpUrl,
  videoExternalUrl,
} from "../src/lib/youtube";
import * as miniAppYoutube from "../mini-app/youtube.js";
import { VideoPlayer } from "../src/components/VideoPlayer";
import { extractYouTubeId } from "../src/lib/videos";

const VALID_IDS = [
  "OJyBjpCJ-qU",
  "I5HicSOfM-E",
  "abcdefghijk",
  "ABCDEFGHIJK",
  "0123456789_",
  "-_-_-_-_-_-",
];

const INVALID_IDS: unknown[] = [
  "",
  "short",
  "OJyBjpCJ-q", // 10 chars
  "OJyBjpCJ-qU1", // 12 chars
  "OJyBjpCJ qU", // space
  "OJyBjpCJ.qU", // dot
  "OJyBjpCJ/qU", // slash
  "OJyBjpCJ<qU", // html
  "OJyBjpCJ-qU\n",
  "😀😀😀😀😀😀",
  "https://youtu.be/OJyBjpCJ-qU",
  null,
  undefined,
  12345,
  {},
  ["OJyBjpCJ-qU"],
];

describe("shared YouTube ID validation", () => {
  it("accepts only 11-character YouTube IDs from the allowed character set", () => {
    for (const id of VALID_IDS) expect(isValidYouTubeId(id)).toBe(true);
    for (const id of INVALID_IDS) expect(isValidYouTubeId(id)).toBe(false);
  });

  it("is shared by the React wrapper and the mini app module", () => {
    for (const id of [...VALID_IDS, ...INVALID_IDS]) {
      expect(miniAppYoutube.isValidYouTubeId(id)).toBe(isValidYouTubeId(id));
      expect(miniAppYoutube.youtubeEmbedUrl(id)).toBe(youtubeEmbedUrl(id));
      expect(miniAppYoutube.youtubeWatchUrl(id)).toBe(youtubeWatchUrl(id));
      expect(miniAppYoutube.videoExternalUrl("https://example.com/v", id)).toBe(
        videoExternalUrl("https://example.com/v", id),
      );
    }
  });

  it("both React and mini-app players import the shared module", () => {
    const root = process.cwd();
    const player = readFileSync(resolve(root, "src/components/VideoPlayer.tsx"), "utf8");
    const videosPage = readFileSync(resolve(root, "src/app/videos/page.tsx"), "utf8");
    const miniApp = readFileSync(resolve(root, "mini-app/app.js"), "utf8");
    expect(player).toContain('from "@/lib/youtube"');
    expect(videosPage).toContain('from "@/lib/youtube"');
    expect(miniApp).toContain('from "./youtube.js"');
    // Components must not construct embed URLs by hand.
    for (const file of [player, videosPage, miniApp]) {
      expect(file).not.toContain("youtube-nocookie.com/embed");
    }
  });
});

describe("YouTube URL construction", () => {
  it("builds a privacy-enhanced embed URL without autoplay", () => {
    expect(youtubeEmbedUrl("OJyBjpCJ-qU")).toBe(
      "https://www.youtube-nocookie.com/embed/OJyBjpCJ-qU?rel=0&playsinline=1",
    );
    expect(youtubeEmbedUrl("OJyBjpCJ-qU")).not.toMatch(/autoplay/i);
  });

  it("refuses to build an embed URL for an invalid ID", () => {
    for (const id of INVALID_IDS) {
      expect(youtubeEmbedUrl(id)).toBeNull();
      expect(youtubeWatchUrl(id)).toBeNull();
    }
  });

  it("builds canonical watch URLs for valid IDs", () => {
    expect(youtubeWatchUrl("OJyBjpCJ-qU")).toBe("https://www.youtube.com/watch?v=OJyBjpCJ-qU");
  });

  it("allows only trusted YouTube destinations and emits canonical watch URLs", () => {
    const canonical = "https://www.youtube.com/watch?v=OJyBjpCJ-qU";
    expect(isSafeHttpUrl(canonical)).toBe(true);
    expect(isSafeHttpUrl("http://example.com/lesson")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("not a url")).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);

    // A valid ID wins over any supplied URL, so unrelated destinations cannot be forwarded.
    expect(videoExternalUrl("https://example.com/lesson", "OJyBjpCJ-qU")).toBe(canonical);
    expect(videoExternalUrl("https://evil.example/?next=youtube.com", "OJyBjpCJ-qU")).toBe(canonical);
    expect(videoExternalUrl("javascript:alert(1)", "OJyBjpCJ-qU")).toBe(canonical);

    // If the ID field is invalid, recover only from a trusted YouTube URL.
    expect(videoExternalUrl("https://youtu.be/OJyBjpCJ-qU", "bad-id")).toBe(canonical);
    expect(videoExternalUrl("https://m.youtube.com/watch?v=OJyBjpCJ-qU", "bad-id")).toBe(canonical);
    expect(videoExternalUrl("https://www.youtube.com/shorts/OJyBjpCJ-qU", "bad-id")).toBe(canonical);
    expect(videoExternalUrl("http://youtube.com/embed/OJyBjpCJ-qU", "bad-id")).toBe(canonical);

    // Reject lookalike hosts, credentials, ports, unsupported schemes and malformed URLs.
    for (const url of [
      "https://youtube.com.evil.example/watch?v=OJyBjpCJ-qU",
      "https://evil-youtube.com/watch?v=OJyBjpCJ-qU",
      "https://youtube.com@evil.example/watch?v=OJyBjpCJ-qU",
      "https://user:pass@youtube.com/watch?v=OJyBjpCJ-qU",
      "https://youtube.com:8443/watch?v=OJyBjpCJ-qU",
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "not a url",
      "https://example.com/watch?v=OJyBjpCJ-qU",
    ]) {
      expect(videoExternalUrl(url, "bad-id")).toBeNull();
    }
    expect(videoExternalUrl(null, "bad-id")).toBeNull();
  });

  it("extracts only valid IDs from YouTube URLs", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=OJyBjpCJ-qU")).toBe("OJyBjpCJ-qU");
    expect(extractYouTubeId("https://youtu.be/I5HicSOfM-E")).toBe("I5HicSOfM-E");
    expect(extractYouTubeId("https://www.youtube.com/shorts/0123456789_")).toBe("0123456789_");
    expect(extractYouTubeId("https://www.youtube.com/embed/abcdefghijk")).toBe("abcdefghijk");
    expect(extractYouTubeId("https://www.youtube.com/watch?v=tooshort")).toBeNull();
    expect(extractYouTubeId("https://example.com/watch?v=OJyBjpCJ-qU")).toBeNull();
    expect(extractYouTubeId("not a link")).toBeNull();
  });
});

describe("VideoPlayer click-to-load and invalid-ID fallback", () => {
  const base = {
    title: "Physics Strategy",
    subject: "Physics",
    url: "https://www.youtube.com/watch?v=OJyBjpCJ-qU",
  };

  it("renders a thumbnail button, not an iframe, until the user clicks", () => {
    const html = renderToStaticMarkup(createElement(VideoPlayer, { video: { ...base, id: "OJyBjpCJ-qU" } }));
    expect(html).toContain('class="video-thumb"');
    expect(html).toContain("<button");
    expect(html).not.toContain("<iframe");
    expect(html).toContain('aria-label="Play in JEE Tracker: Physics Strategy"');
    expect(html).toContain('href="https://www.youtube.com/watch?v=OJyBjpCJ-qU"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("falls back to a static thumbnail and external link for an invalid ID", () => {
    const html = renderToStaticMarkup(createElement(VideoPlayer, { video: { ...base, id: "bad-id" } }));
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("<button");
    expect(html).toContain("video-thumb-fallback");
    expect(html).toContain('role="img"');
    expect(html).toContain('href="https://www.youtube.com/watch?v=OJyBjpCJ-qU"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("never renders an unsafe external URL or an iframe for malformed data", () => {
    const html = renderToStaticMarkup(
      createElement(VideoPlayer, {
        video: { ...base, id: "bad-id", url: "javascript:alert(1)" },
      }),
    );
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("Open on YouTube");
  });

  it("keeps embedded playback wired to the validated URL", () => {
    const root = process.cwd();
    const sources = [
      readFileSync(resolve(root, "src/components/VideoPlayer.tsx"), "utf8"),
      readFileSync(resolve(root, "src/app/videos/page.tsx"), "utf8"),
    ];
    for (const source of sources) {
      expect(source).toContain("youtubeEmbedUrl(video.id)");
      expect(source).toContain("videoExternalUrl(video.url, video.id)");
      expect(source).toContain("iframe");
      expect(source).not.toMatch(/src={`https:\/\/www\.youtube/);
    }
    const miniApp = readFileSync(resolve(root, "mini-app/app.js"), "utf8");
    expect(miniApp).toContain("youtubeEmbedUrl(v.id)");
    expect(miniApp).toContain("youtubeEmbedUrl(id)");
    expect(miniApp).toContain("videoExternalUrl(v.url, v.id)");
    expect(miniApp).toContain("video-thumb-fallback");
    expect(miniApp).toContain("frame.src = embedUrl");
  });
});
