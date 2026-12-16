"use client";

import Link from "next/link";
import { getCourse, getSubject, type CourseId, type CourseSubjectId } from "@/data/courses";
import { useVideos } from "@/lib/videos";
import { VideoPlayer } from "@/components/VideoPlayer";
import { EmptyState } from "@/components/ui";

export function SubjectView({ courseId, subjectId }: { courseId: CourseId; subjectId: CourseSubjectId }) {
  const course = getCourse(courseId);
  const subject = course ? getSubject(course, subjectId) : undefined;
  const videos = useVideos();

  if (!course || !subject) return null;

  const items = videos.filter(
    (video) => (video.courseIds ?? []).includes(courseId) && video.subject === subject.videoSubject,
  );

  return (
    <>
      <div className={`course-band${course.id === "jee2028" ? " band-2028" : ""}`}>
        <Link className="btn small" href={`/courses/${course.slug}`}>
          ← Back
        </Link>
        <h2>
          {subject.icon} {subject.name} <span style={{ opacity: 0.8, fontSize: 14 }}>· {course.badge}</span>
        </h2>
      </div>

      {items.length === 0 ? (
        <section className="card">
          <EmptyState
            title={`No ${subject.name} videos yet`}
            message={`Videos for ${course.badge} ${subject.name} will appear here as they are uploaded.`}
            action={{ label: "Back to course", href: `/courses/${course.slug}` }}
          />
        </section>
      ) : (
        items.map((video) => <VideoPlayer key={video.id} video={video} />)
      )}
    </>
  );
}
