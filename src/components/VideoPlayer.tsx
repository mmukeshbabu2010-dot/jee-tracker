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
  const [playing, setPlaying] = useState(false);

  return (
    <div className="video-card">
      {playing ? (
        <iframe
          className="video-frame"
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          className="video-thumb"
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play: ${video.title}`}
        >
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
        <a className="btn small" href={video.url} target="_blank" rel="noreferrer">
          YouTube ↗
        </a>
      </div>
    </div>
  );
}
