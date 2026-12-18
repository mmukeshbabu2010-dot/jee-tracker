"use client";

import { useState } from "react";
import { formatDay } from "@/lib/dates";
import { thumbnailUrl } from "@/lib/videos";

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
  return (
    <div className="video-card">
      {isPlaying ? (
        <div className="video-player-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?rel=0&playsinline=1`}
            title={video.title}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        <button className="video-thumb" type="button" onClick={() => setIsPlaying(true)} aria-label={`Play in JEE Tracker: ${video.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube poster, external host */}
          <img src={thumbnailUrl(video.id)} alt="" loading="lazy" />
          <span className="play-badge" aria-hidden="true">▶</span>
        </button>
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
        <a className="btn small" href={video.url} target="_blank" rel="noopener noreferrer">
          <span>Open on YouTube</span>
          <svg className="external-link-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>
        </a>
      </div>
    </div>
  );
}
