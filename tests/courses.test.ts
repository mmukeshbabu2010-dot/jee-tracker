import { describe, it, expect } from "vitest";
import { COURSES, getCourse, getSubject } from "../src/data/courses";
import { SEED_VIDEOS } from "../src/data/seed-videos";

const videoCount = (courseId: string, videoSubject: string) =>
  SEED_VIDEOS.filter(
    (video) => (video.courseIds ?? []).includes(courseId as never) && video.subject === videoSubject,
  ).length;

describe("courses", () => {
  it("exposes the two batches with four subjects each", () => {
    expect(COURSES.map((course) => course.id)).toEqual(["jee2027", "jee2028"]);
    for (const course of COURSES) {
      expect(course.subjects.map((subject) => subject.name)).toEqual([
        "Physics",
        "Chemistry",
        "Mathematics",
        "Common",
      ]);
      expect(new Set(course.subjects.map((subject) => subject.slug)).size).toBe(4);
    }
  });

  it("resolves courses and subjects by id or slug", () => {
    expect(getCourse("jee-2027")?.id).toBe("jee2027");
    expect(getCourse("missing")).toBeUndefined();
    const course = getCourse("jee2027")!;
    expect(getSubject(course, "mathematics")?.name).toBe("Mathematics");
    expect(getSubject(course, "Common")?.videoSubject).toBe("Other");
    expect(getSubject(course, "Biology")).toBeUndefined();
  });

  it("maps the curated videos to the expected course subjects", () => {
    expect(videoCount("jee2027", "Physics")).toBe(1);
    expect(videoCount("jee2027", "Chemistry")).toBe(2);
    expect(videoCount("jee2027", "Mathematics")).toBe(2);
    expect(videoCount("jee2027", "Other")).toBe(4);
    expect(videoCount("jee2028", "Other")).toBe(2);
    expect(videoCount("jee2028", "Physics")).toBe(0);
    expect(videoCount("jee2028", "Chemistry")).toBe(0);
    expect(videoCount("jee2028", "Mathematics")).toBe(0);
  });

  it("gives every curated video a real upload date for the schedule", () => {
    for (const video of SEED_VIDEOS) {
      expect(video.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect((video.courseIds ?? []).length).toBeGreaterThan(0);
    }
    const jee2027Dates = new Set(
      SEED_VIDEOS.filter((video) => (video.courseIds ?? []).includes("jee2027")).map((video) => video.date),
    );
    expect([...jee2027Dates].sort()).toEqual([
      "2026-11-30",
      "2026-12-06",
      "2026-12-07",
      "2026-12-11",
      "2026-12-14",
      "2026-12-25",
    ]);
  });
});
