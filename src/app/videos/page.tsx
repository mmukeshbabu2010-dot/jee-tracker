"use client";

import { useMemo, useRef, useState } from "react";
import { useVideos, writeLocalVideos, readLocalVideos, extractYouTubeId, thumbnailUrl, type VideoEntry } from "@/lib/videos";
import { EmptyState, FieldError, Panel } from "@/components/ui";
import { COURSES, type CourseId } from "@/data/courses";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { showToast } from "@/lib/toast";
import { videoExternalUrl, youtubeEmbedUrl } from "@/lib/youtube";

const SUBJECTS = ["All", "Physics", "Chemistry", "Mathematics", "Other"] as const;
type SubjectFilter = (typeof SUBJECTS)[number];

function subjectSlug(subject: string): string {
  return subject === "Other" ? "common" : subject.toLowerCase();
}

function subjectLabel(subject: string): string {
  return subject === "Other" ? "Common" : subject;
}

function VideoCard({ video, onRemove }: { video: VideoEntry; onRemove?: () => void }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const embedUrl = youtubeEmbedUrl(video.id);
  const watchUrl = videoExternalUrl(video.url, video.id);
  return (
    <div className={`video-card subject-${subjectSlug(video.subject)}`} style={{ marginBottom: 12 }}>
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
        <button
          className="video-thumb"
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play in JEE Tracker: ${video.title}`}
        >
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
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start", marginTop: 10 }}>
        <div>
          <h2 style={{ marginBottom: 2 }}>{video.title}</h2>
          <p className="muted small" style={{ margin: 0, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            <span className={`subject-chip subject-${subjectSlug(video.subject)}`}>{subjectLabel(video.subject)}</span>
            {video.chapter ? <span>• {video.chapter}</span> : null}
            {video.source === "seed" ? <span>• Added by you (curated)</span> : null}
          </p>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          {watchUrl ? (
            <a className="btn small" href={watchUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${video.title} on YouTube (opens in a new tab)`}><span>Open on YouTube</span><svg className="external-link-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg></a>
          ) : null}
          {video.source === "local" && onRemove ? (
            <button className="btn small danger" onClick={onRemove}>Remove</button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function VideosPage() {
  const videos = useVideos();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [subject, setSubject] = useState<VideoEntry["subject"]>("Physics");
  const [chapter, setChapter] = useState("");
  const [courseId, setCourseId] = useState<CourseId>("jee2027");
  const [date, setDate] = useState("");
  const [filter, setFilter] = useState<SubjectFilter>("All");
  const [q, setQ] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  // Typing in the search box must not re-filter (and re-render every card) on each keystroke.
  const debouncedQ = useDebouncedValue(q, 250);

  const filtered = useMemo(() => {
    const query = debouncedQ.trim().toLowerCase();
    return videos.filter((v) => {
      if (filter !== "All" && v.subject !== filter) return false;
      if (!query) return true;
      return `${v.title} ${v.subject} ${v.chapter ?? ""}`.toLowerCase().includes(query);
    });
  }, [videos, filter, debouncedQ]);

  const bySubject = useMemo(() => {
    const order: SubjectFilter[] = ["Physics", "Chemistry", "Mathematics", "Other"];
    return order.map((s) => ({ subject: s, items: filtered.filter((v) => v.subject === s) })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const parsedId = extractYouTubeId(url);
  const duplicate = parsedId ? videos.find((video) => video.id === parsedId) : undefined;
  const needsUrl = !url.trim();
  const urlError = needsUrl || parsedId ? null : "That doesn’t look like a YouTube link. Use youtube.com/watch?v=… or youtu.be/…";
  const canAdd = Boolean(parsedId && title.trim() && !duplicate);

  function addVideo() {
    const id = extractYouTubeId(url);
    if (!id || !title.trim()) return;
    if (videos.some((video) => video.id === id)) {
      setFormMessage("That video is already in your library.");
      return;
    }
    setFormMessage(null);
    const current = readLocalVideos().filter((v) => v.id !== id);
    current.unshift({
      id,
      title: title.trim(),
      url: url.trim(),
      subject,
      chapter: chapter.trim() || undefined,
      courseIds: [courseId],
      date: date || undefined,
      source: "local",
    });
    writeLocalVideos(current);
    setTitle("");
    setUrl("");
    setChapter("");
    setDate("");
  }

  function removeVideo(id: string) {
    const all = readLocalVideos();
    const index = all.findIndex((video) => video.id === id);
    if (index < 0) return;
    const removed = all[index];
    writeLocalVideos(all.filter((video) => video.id !== id));
    showToast("Video removed.", {
      action: {
        label: "Undo",
        run: () => {
          const current = readLocalVideos();
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, removed);
          writeLocalVideos(restored);
        },
      },
    });
  }

  return (
    <>
      <Panel
        title="Video library"
        sub="Study videos organized by subject. Your curated videos (from the app list) and your own saved videos appear here."
      >
        <div className="grid cols-2" style={{ marginBottom: 12 }}>
          <label className="field" style={{ marginBottom: 0 }}>
            <span>Search</span>
            <input className="input" placeholder="Search title or chapter" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="field" style={{ marginBottom: 0 }}>
            <span>Subject</span>
            <select className="select" value={filter} onChange={(e) => setFilter(e.target.value as SubjectFilter)}>
              {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          {filtered.length} video{filtered.length === 1 ? "" : "s"} shown. Curated videos come from your list file; you can also add your own below.
        </p>
      </Panel>

      <Panel title="Add a video" sub="Paste a YouTube link. It will be saved on this device.">
        <form onSubmit={(e) => { e.preventDefault(); addVideo(); }}>
          <div className="grid cols-2">
            <label className="field">
              <span>Title</span>
              <input
                ref={titleRef}
                className="input"
                placeholder="e.g. Electrostatics — One Shot"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field">
              <span>YouTube URL</span>
              <input
                className={`input${urlError ? " invalid" : ""}`}
                placeholder="https://www.youtube.com/watch?v=…"
                value={url}
                aria-invalid={Boolean(urlError)}
                aria-describedby={urlError ? "video-url-error" : undefined}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (formMessage) setFormMessage(null);
                }}
              />
              <span id="video-url-error">
                <FieldError>{urlError}</FieldError>
              </span>
            </label>
            <label className="field">
              <span>Subject</span>
              <select className="select" value={subject} onChange={(e) => setSubject(e.target.value as VideoEntry["subject"])}>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="field">
              <span>Chapter (optional)</span>
              <input className="input" placeholder="e.g. Kinematics" value={chapter} onChange={(e) => setChapter(e.target.value)} />
            </label>
            <label className="field">
              <span>Course</span>
              <select className="select" value={courseId} onChange={(e) => setCourseId(e.target.value as CourseId)}>
                {COURSES.map((course) => (
                  <option key={course.id} value={course.id}>{course.badge}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Upload date (optional)</span>
              <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
          </div>
          <button className="btn primary" type="submit" disabled={!canAdd}>
            Add video
          </button>
          {duplicate ? (
            <FieldError>Already in your library: {duplicate.title}</FieldError>
          ) : formMessage ? (
            <FieldError>{formMessage}</FieldError>
          ) : (
            <p className="hint" style={{ marginBottom: 0 }}>
              Saved on this device. The course and date place it on that course’s Schedule.
            </p>
          )}
        </form>
      </Panel>

      {videos.length === 0 ? (
        <Panel title="Videos">
          <EmptyState
            title="No videos yet"
            message="Paste a YouTube link above and it appears here, grouped by subject."
            action={{ label: "Add a video", onClick: () => titleRef.current?.focus() }}
          />
        </Panel>
      ) : filtered.length === 0 ? (
        <Panel title="Videos">
          <EmptyState
            kind="search"
            title="No matches"
            message={
              debouncedQ.trim()
                ? `Nothing matches “${debouncedQ.trim()}”${filter === "All" ? "" : ` in ${filter}`}.`
                : `No ${filter} videos saved yet.`
            }
            action={{
              label: "Clear filters",
              onClick: () => {
                setQ("");
                setFilter("All");
              },
            }}
          />
        </Panel>
      ) : (
        bySubject.map((group) => (
          <Panel key={group.subject} title={group.subject} sub={`${group.items.length} video${group.items.length === 1 ? "" : "s"}`}>
            {group.items.map((video) => (
              <VideoCard
                key={`${video.source}-${video.id}`}
                video={video}
                onRemove={video.source === "local" ? () => removeVideo(video.id) : undefined}
              />
            ))}
          </Panel>
        ))
      )}
    </>
  );
}
