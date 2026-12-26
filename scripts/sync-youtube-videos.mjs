#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";

const API_BASE = "https://www.googleapis.com/youtube/v3";
const CHANNEL_HANDLE = "JEEByMasterClass";
const CHANNEL_NAME = "JEE MasterClass";
const CATALOG_PATHS = ["public/videos.json", "mini-app/videos.json"];

export function inferVideoMetadata(title) {
  const value = String(title || "").toLowerCase();
  let subject = "Other";
  if (/\b(physics|mechanics|kinematics|electrostatics|magnetism|optics|thermodynamics)\b/.test(value)) subject = "Physics";
  else if (/\b(chemistry|organic|inorganic|mole concept|chemical)\b/.test(value)) subject = "Chemistry";
  else if (/\b(mathematics|maths|calculus|algebra|trigonometry|coordinate geometry)\b/.test(value)) subject = "Mathematics";
  const year2027 = /jee\s*2027|jee2027/.test(value);
  const year2028 = /jee\s*2028|jee2028/.test(value);
  const courseIds = year2027 && !year2028 ? ["jee2027"] : year2028 && !year2027 ? ["jee2028"] : ["jee2027", "jee2028"];
  const chapter = "Auto-synced";
  return { subject, chapter, courseIds };
}

export function normalizePlaylistItem(item) {
  const id = item?.contentDetails?.videoId || item?.snippet?.resourceId?.videoId;
  const title = item?.snippet?.title?.trim();
  const publishedAt = item?.contentDetails?.videoPublishedAt || item?.snippet?.publishedAt;
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id) || !title || !publishedAt || /^(deleted video|private video)$/i.test(title)) return null;
  if (item?.status?.privacyStatus && item.status.privacyStatus !== "public") return null;
  const date = publishedAt.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return { id, title, url: `https://www.youtube.com/watch?v=${id}`, ...inferVideoMetadata(title), date };
}

async function apiGet(resource, params, apiKey, fetchImpl) {
  const url = new URL(`${API_BASE}/${resource}`);
  for (const [key, value] of Object.entries({ ...params, key: apiKey })) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  const response = await fetchImpl(url);
  const body = await response.json();
  if (!response.ok) {
    const message = body?.error?.message || "YouTube Data API request failed";
    throw new Error(`YouTube Data API ${resource} failed (${response.status}): ${message}`);
  }
  return body;
}

export async function getUploadsPlaylistId(apiKey, fetchImpl = fetch) {
  const channel = await apiGet("channels", { part: "contentDetails", forHandle: CHANNEL_HANDLE }, apiKey, fetchImpl);
  const playlistId = channel?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!playlistId) throw new Error("Could not find the JEE MasterClass uploads playlist. Check the channel handle and API key.");
  return playlistId;
}

/** Read newest uploads until the existing catalogue boundary; follow nextPageToken as needed. */
export async function fetchNewUploads({ apiKey, playlistId, existingVideos, fetchImpl = fetch }) {
  const existingIds = new Set((existingVideos || []).map((video) => video.id));
  const latestDate = (existingVideos || []).map((video) => video.date).filter(Boolean).sort().at(-1) || "0000-00-00";
  const added = [];
  let pageToken;
  let reachedBoundary = false;
  do {
    const page = await apiGet("playlistItems", {
      part: "snippet,contentDetails,status",
      playlistId,
      maxResults: 50,
      pageToken
    }, apiKey, fetchImpl);
    for (const item of page.items || []) {
      const video = normalizePlaylistItem(item);
      if (!video) continue;
      // Playlist order is newest-first. An existing ID is not a safe stopping
      // point: another upload from the same calendar day may appear below it.
      // Only stop once the playlist moves to a date older than the catalogue.
      if (video.date < latestDate) {
        reachedBoundary = true;
        break;
      }
      if (existingIds.has(video.id)) continue;
      existingIds.add(video.id);
      added.push(video);
    }
    pageToken = reachedBoundary ? undefined : page.nextPageToken;
  } while (pageToken);
  return added;
}

export function mergeCatalog(existing, incoming, updatedAt = new Date().toISOString()) {
  const byId = new Map();
  for (const video of [...(existing?.videos || []), ...(incoming || [])]) {
    if (video && typeof video.id === "string" && /^[A-Za-z0-9_-]{11}$/.test(video.id)) {
      const previous = byId.get(video.id);
      byId.set(video.id, previous ? { ...video, ...previous } : video);
    }
  }
  const videos = [...byId.values()].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return { schemaVersion: 1, channel: CHANNEL_NAME, handle: `@${CHANNEL_HANDLE}`, updatedAt, videos };
}

export async function sync({ apiKey = process.env.YOUTUBE_API_KEY, fetchImpl = fetch, now = new Date() } = {}) {
  if (!apiKey) throw new Error("Missing YOUTUBE_API_KEY. Add it as a GitHub Actions repository secret.");
  let existing;
  try {
    existing = JSON.parse(await readFile(CATALOG_PATHS[0], "utf8"));
  } catch {
    throw new Error("public/videos.json is missing or invalid; refusing to backfill the channel history.");
  }
  if (!Array.isArray(existing.videos) || existing.videos.length === 0) {
    throw new Error("The baseline videos.json must contain the existing curated videos; refusing a historical backfill.");
  }
  const playlistId = await getUploadsPlaylistId(apiKey, fetchImpl);
  const additions = await fetchNewUploads({ apiKey, playlistId, existingVideos: existing.videos, fetchImpl });
  if (additions.length === 0) return { added: 0, total: existing.videos.length };
  const next = mergeCatalog(existing, additions, now.toISOString());
  const serialized = JSON.stringify(next, null, 2) + "\n";
  for (const path of CATALOG_PATHS) await writeFile(path, serialized, "utf8");
  return { added: additions.length, total: next.videos.length };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  sync().then(({ added, total }) => {
    console.log(`JEE MasterClass sync complete: ${added} new video(s); ${total} total.`);
  }).catch((error) => {
    console.error(error instanceof Error ? error.message : "Video sync failed.");
    process.exitCode = 1;
  });
}
