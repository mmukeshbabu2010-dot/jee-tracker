import { describe, expect, it } from "vitest";
import { fetchNewUploads, inferVideoMetadata, mergeCatalog, normalizePlaylistItem } from "../scripts/sync-youtube-videos.mjs";

function item(id: string, date: string, title = "JEE Physics strategy") {
  return {
    contentDetails: { videoId: id, videoPublishedAt: `${date}T08:00:00Z` },
    snippet: { title, publishedAt: `${date}T08:00:00Z`, resourceId: { videoId: id } },
    status: { privacyStatus: "public" }
  };
}

describe("JEE MasterClass video sync", () => {
  it("classifies subject and course without inventing a specific chapter", () => {
    expect(inferVideoMetadata("JEE 2028 Maths strategy")).toEqual({
      subject: "Mathematics", chapter: "Auto-synced", courseIds: ["jee2028"]
    });
    expect(inferVideoMetadata("JEE preparation roadmap").courseIds).toEqual(["jee2027", "jee2028"]);
  });

  it("normalizes valid public uploads and rejects malformed or private entries", () => {
    expect(normalizePlaylistItem(item("abcdefghijk", "2026-12-26"))?.id).toBe("abcdefghijk");
    expect(normalizePlaylistItem(item("bad", "2026-12-26"))).toBeNull();
    const privateItem = item("abcdefghijk", "2026-12-26");
    privateItem.status.privacyStatus = "private";
    expect(normalizePlaylistItem(privateItem)).toBeNull();
  });

  it("paginates until the existing catalogue boundary and ignores duplicate/old uploads", async () => {
    const requests: (string | null)[] = [];
    const pages = [
      { items: [item("newvideo001", "2026-12-27"), item("newvideo002", "2026-12-26"), item("newvideo003", "2026-12-25")], nextPageToken: "page-2" },
      { items: [item("knownvid001", "2026-12-25"), item("oldvid00001", "2026-12-20")], nextPageToken: "page-3" }
    ];
    const fetchImpl = async (url: URL) => {
      requests.push(new URL(url).searchParams.get("pageToken"));
      return { ok: true, json: async () => pages[requests.length - 1] };
    };
    const added = await fetchNewUploads({
      apiKey: "test-key",
      playlistId: "uploads-id",
      existingVideos: [{ id: "knownvideo01", date: "2026-12-25" }],
      fetchImpl
    });
    expect(added.map(video => video.id)).toEqual(["newvideo001", "newvideo002", "newvideo003"]);
    expect(requests).toEqual([null, "page-2"]);
  });

  it("prevents duplicate IDs when merging and preserves curated metadata", () => {
    const merged = mergeCatalog(
      { videos: [{ id: "abcdefghijk", title: "Curated", subject: "Physics", date: "2026-12-25" }] },
      [{ id: "abcdefghijk", title: "API title", subject: "Other", date: "2026-12-25" }, { id: "newvideo001", title: "New", date: "2026-12-27" }],
      "2026-12-27T00:00:00.000Z"
    );
    expect(merged.videos).toHaveLength(2);
    expect(merged.videos.find(video => video.id === "abcdefghijk").title).toBe("Curated");
  });
});
