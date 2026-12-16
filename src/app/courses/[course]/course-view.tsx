"use client";

import Link from "next/link";
import { useState } from "react";
import { getCourse, type CourseId } from "@/data/courses";
import { useVideos } from "@/lib/videos";
import { formatScheduleDay } from "@/lib/dates";
import { VideoPlayer } from "@/components/VideoPlayer";
import { EmptyState } from "@/components/ui";

type Tab = "subjects" | "schedule" | "notices";

const TABS: { id: Tab; label: string }[] = [
  { id: "subjects", label: "Subjects" },
  { id: "schedule", label: "Schedule" },
  { id: "notices", label: "Notices" },
];

export function CourseView({ courseId }: { courseId: CourseId }) {
  const course = getCourse(courseId);
  const videos = useVideos();
  const [tab, setTab] = useState<Tab>("subjects");

  if (!course) return null;

  const courseVideos = videos.filter((video) => (video.courseIds ?? []).includes(courseId));
  const scheduled = courseVideos
    .filter((video) => video.date)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  const groups: { date: string; items: typeof scheduled }[] = [];
  for (const video of scheduled) {
    const date = video.date as string;
    let group = groups.find((entry) => entry.date === date);
    if (!group) {
      group = { date, items: [] };
      groups.push(group);
    }
    group.items.push(video);
  }

  return (
    <>
      <div className={`course-band${course.id === "jee2028" ? " band-2028" : ""}`}>
        <Link className="btn small" href="/courses">
          ← Courses
        </Link>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`tab-btn${tab === item.id ? " active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "subjects" ? (
        <div className="grid cols-2">
          {course.subjects.map((subject) => {
            const count = courseVideos.filter((video) => video.subject === subject.videoSubject).length;
            return (
              <Link
                key={subject.id}
                className={`course-subject subject-${subject.slug}`}
                href={`/courses/${course.slug}/${subject.slug}`}
              >
                <span className="subject-icon" aria-hidden="true">{subject.icon}</span>
                <h2>{subject.name}</h2>
                <p className="muted small" style={{ margin: 0 }}>
                  {count} video{count === 1 ? "" : "s"}
                </p>
                <span className="course-cta">Open →</span>
              </Link>
            );
          })}
        </div>
      ) : null}

      {tab === "schedule" ? (
        groups.length === 0 ? (
          <section className="card">
            <EmptyState
              title="No scheduled videos yet"
              message="Videos with an upload date appear here, newest first."
            />
          </section>
        ) : (
          groups.map((group) => (
            <section className="card" key={group.date}>
              <h2>{formatScheduleDay(group.date)}</h2>
              {group.items.map((video) => (
                <VideoPlayer key={video.id} video={video} />
              ))}
            </section>
          ))
        )
      ) : null}

      {tab === "notices" ? (
        <section className="card">
          <EmptyState
            title="No notices yet"
            message="Batch announcements and schedule changes will show up here."
          />
        </section>
      ) : null}
    </>
  );
}
