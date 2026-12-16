import Link from "next/link";
import { COURSES } from "@/data/courses";

export default function CoursesPage() {
  return (
    <section className="card">
      <h2>Courses</h2>
      <p className="card-sub">Choose your batch.</p>
      <div className="grid cols-2">
        {COURSES.map((course) => (
          <Link
            key={course.id}
            href={`/courses/${course.slug}`}
            className={`course-tile tile-${course.badge.replace("JEE ", "")}`}
          >
            <span className="chip">{course.badge}</span>
            <div className="tile-title">{course.title}</div>
            <p>{course.description}</p>
            <span className="tile-cta">Open course →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
