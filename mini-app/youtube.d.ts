export declare const YOUTUBE_ID_RE: RegExp;
export declare function isValidYouTubeId(id: unknown): id is string;
export declare function youtubeEmbedUrl(id: unknown): string | null;
export declare function youtubeWatchUrl(id: unknown): string | null;
export declare function isSafeHttpUrl(value: unknown): boolean;
export declare function videoExternalUrl(url: unknown, id: unknown): string | null;
