import type { CourseId } from "./courses";

export type SeedVideo = {
  title: string;
  url: string; // YouTube link
  subject: "Physics" | "Chemistry" | "Mathematics" | "Other";
  chapter?: string;
  /** Courses this video belongs to. */
  courseIds?: CourseId[];
  /** YouTube upload date (YYYY-MM-DD), used for the course schedule. */
  date?: string;
};

/**
 * YOUR VIDEO LIST (easy to edit)
 * ------------------------------
 * Add videos here. Copy one block, paste it, and change the details.
 *
 * Example:
 * {
 *   title: "Kinematics - One Shot",
 *   url: "https://www.youtube.com/watch?v=VIDEO_ID",
 *   subject: "Physics",
 *   chapter: "Kinematics",
 *   courseIds: ["jee2027"],
 *   date: "2026-12-06",
 * },
 */
export const SEED_VIDEOS: SeedVideo[] = [
  {
    title: "JEE 2027 Physics Strategy: 5 Secrets That Actually Work",
    url: "https://www.youtube.com/watch?v=OJyBjpCJ-qU",
    subject: "Physics",
    chapter: "Strategy",
    courseIds: ["jee2027"],
    date: "2026-12-06",
  },
  {
    title: "JEE Main 2027 Maths: 7-Week Sprint to Score 50+ Marks! (Jan Attempt)",
    url: "https://www.youtube.com/watch?v=O55gnGYx0d0",
    subject: "Mathematics",
    chapter: "Strategy",
    courseIds: ["jee2027"],
    date: "2026-12-07",
  },
  {
    title: "JEE Main Chemistry Strategy (14 Dec Onward) | Complete Roadmap & Chapter Priority",
    url: "https://www.youtube.com/watch?v=LguDjgY76NQ",
    subject: "Chemistry",
    chapter: "Strategy",
    courseIds: ["jee2027"],
    date: "2026-12-11",
  },
  {
    title: "JEE Main 2027 Maths Strategy: High-Weightage Chapters & Repeated Topics (325 PYQs Data)",
    url: "https://www.youtube.com/watch?v=gOQjJVunxKI",
    subject: "Mathematics",
    chapter: "Strategy",
    courseIds: ["jee2027"],
    date: "2026-12-14",
  },
  {
    title: "Mind Management for JEE & NEET: Stop Distractions & Build Multi-Hour Focus",
    url: "https://www.youtube.com/watch?v=I5HicSOfM-E",
    subject: "Other",
    chapter: "Mindset & Focus",
    courseIds: ["jee2027", "jee2028"],
    date: "2026-12-14",
  },
];
