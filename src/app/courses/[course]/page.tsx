import { notFound } from "next/navigation";
import { COURSES, getCourse } from "@/data/courses";
import { CourseView } from "./course-view";

export function generateStaticParams() {
  return COURSES.map((course) => ({ course: course.slug }));
}

export default async function CoursePage({ params }: { params: Promise<{ course: string }> }) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();
  return <CourseView courseId={course.id} />;
}
