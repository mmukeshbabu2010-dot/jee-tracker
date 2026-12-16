export type CourseId = "jee2027" | "jee2028";
export type CourseSubjectId = "Physics" | "Chemistry" | "Mathematics" | "Common";
export type VideoSubject = "Physics" | "Chemistry" | "Mathematics" | "Other";

export interface CourseSubject {
  id: CourseSubjectId;
  name: string;
  slug: string;
  /** Glyph shown in the coloured subject tile. */
  icon: string;
  /** Subject used when matching videos in the library. "Common" maps to "Other". */
  videoSubject: VideoSubject;
  topics: string[];
}

export interface Course {
  id: CourseId;
  slug: string;
  badge: string;
  title: string;
  description: string;
  subjects: CourseSubject[];
}

export const COURSES: Course[] = [
  {
    id: "jee2027",
    slug: "jee-2027",
    badge: "JEE 2027",
    title: "JEE 2027 Batch",
    description: "For Class 12 / 1st-year droppers targeting JEE 2027.",
    subjects: [
      {
        id: "Physics",
        name: "Physics",
        slug: "physics",
        icon: "⚛",
        videoSubject: "Physics",
        topics: ["Mechanics", "Electrostatics", "Optics", "Modern Physics"],
      },
      {
        id: "Chemistry",
        name: "Chemistry",
        slug: "chemistry",
        icon: "⚗",
        videoSubject: "Chemistry",
        topics: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
      },
      {
        id: "Mathematics",
        name: "Mathematics",
        slug: "mathematics",
        icon: "π",
        videoSubject: "Mathematics",
        topics: ["Algebra", "Trigonometry", "Calculus", "Coordinate Geometry"],
      },
      {
        id: "Common",
        name: "Common",
        slug: "common",
        icon: "✦",
        videoSubject: "Other",
        topics: ["Revision plan", "Formula sheet", "Mock tests", "Strategy"],
      },
    ],
  },
  {
    id: "jee2028",
    slug: "jee-2028",
    badge: "JEE 2028",
    title: "JEE 2028 Batch",
    description: "For Class 11 students starting JEE preparation early.",
    subjects: [
      {
        id: "Physics",
        name: "Physics",
        slug: "physics",
        icon: "⚛",
        videoSubject: "Physics",
        topics: ["Mechanics", "Thermodynamics", "Electromagnetic Theory", "Modern Physics"],
      },
      {
        id: "Chemistry",
        name: "Chemistry",
        slug: "chemistry",
        icon: "⚗",
        videoSubject: "Chemistry",
        topics: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
      },
      {
        id: "Mathematics",
        name: "Mathematics",
        slug: "mathematics",
        icon: "π",
        videoSubject: "Mathematics",
        topics: ["Sets & Relations", "Matrices", "Vectors", "Duality"],
      },
      {
        id: "Common",
        name: "Common",
        slug: "common",
        icon: "✦",
        videoSubject: "Other",
        topics: ["Revision plan", "Formula sheet", "Mock tests", "Strategy"],
      },
    ],
  },
];

export function getCourse(idOrSlug: string): Course | undefined {
  return COURSES.find((course) => course.id === idOrSlug || course.slug === idOrSlug);
}

export function getSubject(course: Course, idOrSlug: string): CourseSubject | undefined {
  return course.subjects.find((subject) => subject.id === idOrSlug || subject.slug === idOrSlug);
}
