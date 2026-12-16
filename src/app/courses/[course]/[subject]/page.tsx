import { notFound } from "next/navigation";
import { COURSES, getCourse, getSubject } from "@/data/courses";
import { SubjectView } from "./subject-view";

export function generateStaticParams() {
  return COURSES.flatMap((course) =>
    course.subjects.map((subject) => ({ course: course.slug, subject: subject.slug })),
  );
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ course: string; subject: string }>;
}) {
  const { course: courseSlug, subject: subjectSlug } = await params;
  const course = getCourse(courseSlug);
  if (!course) notFound();
  const subject = getSubject(course, subjectSlug);
  if (!subject) notFound();
  return <SubjectView courseId={course.id} subjectId={subject.id} />;
}
