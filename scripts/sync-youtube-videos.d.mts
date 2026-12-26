export interface SyncedVideo {
  id: string;
  title: string;
  url: string;
  subject: "Physics" | "Chemistry" | "Mathematics" | "Other";
  chapter: string;
  courseIds: ("jee2027" | "jee2028")[];
  date: string;
}
export function inferVideoMetadata(title: string): Pick<SyncedVideo, "subject" | "chapter" | "courseIds">;
export function normalizePlaylistItem(item: unknown): SyncedVideo | null;
export function getUploadsPlaylistId(apiKey: string, fetchImpl?: (url: URL) => Promise<{ok: boolean; json(): Promise<unknown>}>): Promise<string>;
export function fetchNewUploads(args: {apiKey: string; playlistId: string; existingVideos: (Partial<SyncedVideo> & Pick<SyncedVideo, "id">)[]; fetchImpl?: (url: URL) => Promise<{ok: boolean; json(): Promise<unknown>}>}): Promise<SyncedVideo[]>;
export function mergeCatalog(existing: {videos: (Partial<SyncedVideo> & Pick<SyncedVideo, "id">)[]}, incoming: (Partial<SyncedVideo> & Pick<SyncedVideo, "id">)[], updatedAt?: string): {schemaVersion: number; channel: string; handle: string; updatedAt: string; videos: SyncedVideo[]};
