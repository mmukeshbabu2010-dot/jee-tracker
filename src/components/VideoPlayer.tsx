"use client";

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
  return (
    <div className="video-card">
      <a
        className="video-thumb"
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open on YouTube: ${video.title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- YouTube poster, external host */}
        <img src={thumbnailUrl(video.id)} alt="" loading="lazy" />
        <span className="play-badge" aria-hidden="true">▶</span>
      </a>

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
          Open on YouTube
        </a>
      </div>
    </div>
  );
}
