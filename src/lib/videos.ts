import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey } from "./storage";
import { SEED_VIDEOS, type SeedVideo } from "@/data/seed-videos";
import { isValidYouTubeId } from "./youtube";
import type { CourseId } from "@/data/courses";

export type Subject = SeedVideo["subject"];

export interface VideoEntry {
  id: string;
  title: string;
  url: string;
  subject: Subject;
  chapter?: string;
  /** Courses this video appears in (used by the course pages). */
  courseIds?: CourseId[];
  /** YouTube upload date (YYYY-MM-DD), used by the course schedule. */
  date?: string;
  source: "seed" | "local";
}

const key = storageKey("videos");

const remoteCatalogKey = storageKey("remoteVideos");
let remoteRefreshStarted = false;

function normalizeRemoteVideos(raw: unknown): VideoEntry[] {
  return normalizeLocal(raw).map((video) => ({ ...video, source: "seed" as const }));
}

/** Refresh the public catalogue; the last successful copy stays in local storage for offline use. */
export async function refreshRemoteVideoCatalog(): Promise<void> {
  if (typeof window === "undefined" || remoteRefreshStarted) return;
  remoteRefreshStarted = true;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  try {
    const response = await fetch(`${basePath}/videos.json`, { cache: "no-store" });
    if (!response.ok) return;
    const catalog: unknown = await response.json();
    if (!catalog || typeof catalog !== "object" || !Array.isArray((catalog as { videos?: unknown }).videos)) return;
    const remote = normalizeRemoteVideos((catalog as { videos: unknown[] }).videos);
    store.write(remoteCatalogKey, remote);
  } catch {
    // Keep the last cached catalogue and bundled seed videos when offline.
  }
}


function parseCourseIds(value: unknown): CourseId[] {
  const raw = Array.isArray(value) ? value : [value];
  return raw.filter((entry): entry is CourseId => entry === "jee2027" || entry === "jee2028");
}

let fallbackVideos: VideoEntry[] | undefined;

function normalizeLocal(raw: unknown): VideoEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: VideoEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const v = item as Record<string, unknown>;
    const id = typeof v.id === "string" ? v.id : extractYouTubeId(String(v.url ?? ""));
    const title = typeof v.title === "string" ? v.title.trim() : "";
    const url = typeof v.url === "string" ? v.url : "";
    const subject = (["Physics", "Chemistry", "Mathematics", "Other"] as const).includes(v.subject as Subject)
      ? (v.subject as Subject)
      : "Other";
    const chapter = typeof v.chapter === "string" && v.chapter.trim() ? v.chapter.trim() : undefined;
    const courseIds = parseCourseIds(v.courseIds ?? v.courseId);
    const date = typeof v.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.date) ? v.date : undefined;
    if (!id || !isValidYouTubeId(id) || !title || !url || extractYouTubeId(url) !== id) continue;
    out.push({ id, title, url, subject, chapter, courseIds, date, source: "local" });
  }
  return out;
}

export function readLocalVideos(): VideoEntry[] {
  const videos = store.read<unknown>(key);
  const normalized = normalizeLocal(videos);
  if (videos !== undefined) return normalized;
  if (!fallbackVideos) fallbackVideos = [];
  return fallbackVideos;
}

export function writeLocalVideos(videos: VideoEntry[]): void {
  store.write(key, videos.filter((v) => v.source === "local"));
}

export function seedVideos(): VideoEntry[] {
  return SEED_VIDEOS.map((v) => {
    const id = extractYouTubeId(v.url) ?? slug(v.title);
    return {
      id,
      title: v.title,
      url: v.url,
      subject: v.subject,
      chapter: v.chapter,
      courseIds: v.courseIds,
      date: v.date,
      source: "seed" as const,
    };
  }).filter((v) => v.id);
}

/**
 * Combined seed + local list, cached by the identity of the stored value.
 * `useSyncExternalStore` requires getSnapshot to return the SAME reference
 * until the data actually changes — building a fresh array on every call
 * makes React re-render forever (error #185). `store.read` already caches
 * the parsed value, so its reference is a safe cache key.
 */
let cachedAllVideos: VideoEntry[] | undefined;
let cachedLocalRaw: unknown;
let cachedRemoteRaw: unknown;

export function allVideos(): VideoEntry[] {
  const localRaw = store.read<unknown>(key);
  const remoteRaw = store.read<unknown>(remoteCatalogKey);
  if (cachedAllVideos && Object.is(cachedLocalRaw, localRaw) && Object.is(cachedRemoteRaw, remoteRaw)) {
    return cachedAllVideos;
  }
  const seeds = seedVideos();
  const seedIds = new Set(seeds.map((entry) => entry.id));
  const remote = normalizeRemoteVideos(remoteRaw).filter((entry) => !seedIds.has(entry.id));
  const remoteIds = new Set(remote.map((entry) => entry.id));
  const local = normalizeLocal(localRaw).filter((entry) => !seedIds.has(entry.id) && !remoteIds.has(entry.id));
  cachedAllVideos = [...remote, ...seeds, ...local];
  cachedLocalRaw = localRaw;
  cachedRemoteRaw = remoteRaw;
  return cachedAllVideos;
}

/** Poster image for a video. hqdefault always exists on YouTube. */
export function thumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
}

export function useVideos(): VideoEntry[] {
  return useSyncExternalStore(store.subscribe, allVideos, allVideos);
}

export function extractYouTubeId(rawUrl: string): string | null {
  const candidate = youtubeIdCandidate(rawUrl);
  return isValidYouTubeId(candidate) ? candidate : null;
}

function youtubeIdCandidate(rawUrl: string): string | null {
  let url = rawUrl.trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/")[1];
      return id && id.length > 0 ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
      const embedMatch = /\/embed\/([^/?]+)/.exec(parsed.pathname);
      if (embedMatch) return embedMatch[1];
      const shortsMatch = /\/shorts\/([^/?]+)/.exec(parsed.pathname);
      if (shortsMatch) return shortsMatch[1];
    }
  } catch {
    return null;
  }
  return null;
}

function slug(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "video";
}

// Start a best-effort catalogue refresh in browsers; cached and bundled data remain usable offline.
if (typeof window !== "undefined") void refreshRemoteVideoCatalog();
