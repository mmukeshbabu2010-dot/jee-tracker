"use client";

import { useState } from "react";
import { formatDay } from "@/lib/dates";
import { thumbnailUrl } from "@/lib/videos";
import { videoExternalUrl, youtubeEmbedUrl } from "@/lib/youtube";

export interface PlayerVideo {
  id: string;
  title: string;
  url: string;
  subject: string;
  chapter?: string;
  date?: string;
}

function subjectSlug(subject: string): string {
  return subject === "Other" ? "common" : subject.toLowerCase();
}

function subjectLabel(subject: string): string {
  return subject === "Other" ? "Common" : subject;
}

export function VideoPlayer({ video }: { video: PlayerVideo }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const embedUrl = youtubeEmbedUrl(video.id);
  const watchUrl = videoExternalUrl(video.url, video.id);
  return (
    <div className="video-card">
      {embedUrl && isPlaying ? (
        <div className="video-player-frame">
          <iframe
            src={embedUrl}
            title={video.title}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : embedUrl ? (
        <button className="video-thumb" type="button" onClick={() => setIsPlaying(true)} aria-label={`Play in JEE Tracker: ${video.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube poster, external host */}
          <img src={thumbnailUrl(video.id)} alt="" loading="lazy" />
          <span className="play-badge" aria-hidden="true">▶</span>
        </button>
      ) : (
        // Not a valid YouTube ID: never build an iframe from it. Keep the
        // thumbnail and the external link as a graceful fallback.
        <div className="video-thumb video-thumb-fallback" role="img" aria-label={`Thumbnail for ${video.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube poster, external host */}
          <img src={thumbnailUrl(video.id)} alt="" loading="lazy" />
        </div>
      )}

      <div className="video-head" style={{ marginTop: 10, marginBottom: 0 }}>
        <div>
          <h2>{video.title}</h2>
          <p className="muted small" style={{ margin: "2px 0 0", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            <span className={`subject-chip subject-${subjectSlug(video.subject)}`}>{subjectLabel(video.subject)}</span>
            {video.chapter ? <span>• {video.chapter}</span> : null}
            {video.date ? <span>• {formatDay(video.date)}</span> : null}
          </p>
        </div>
        {watchUrl ? (
          <a
            className="btn small"
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${video.title} on YouTube (opens in a new tab)`}
          >
            <span>Open on YouTube</span>
            <svg className="external-link-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>
          </a>
        ) : null}
      </div>
    </div>
  );
}
