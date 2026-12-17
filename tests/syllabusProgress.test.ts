import { describe, expect, it } from "vitest";
import { countDone, keysForChapter, progressKey, toggleKey } from "../src/lib/syllabusProgress";

describe("syllabus progress", () => {
  it("builds stable, unique keys per subtopic", () => {
    expect(progressKey("P01", "Physical quantities", "SI units")).toBe("P01|Physical quantities|SI units");
    expect(progressKey("P01", "Physical quantities", "SI units")).toBe(progressKey("P01", "Physical quantities", "SI units"));
    expect(progressKey("P01", "Physical quantities", "SI units")).not.toBe(progressKey("P01", "Physical quantities", "Dimensions"));
  });

  it("lists one key per subtopic in a chapter", () => {
    const keys = keysForChapter({
      id: "P02",
      topics: [
        { name: "Kinematics", subtopics: ["Speed", "Velocity"] },
        { name: "Graphs", subtopics: ["Position-time"] },
      ],
    });
    expect(keys).toEqual(["P02|Kinematics|Speed", "P02|Kinematics|Velocity", "P02|Graphs|Position-time"]);
  });

  it("toggles a key without mutating the previous map", () => {
    const before = {};
    const once = toggleKey(before, "P01|A|B");
    expect(once).toEqual({ "P01|A|B": true });
    expect(before).toEqual({});
    expect(toggleKey(once, "P01|A|B")).toEqual({});
  });

  it("counts only completed keys", () => {
    const progress = { "a": true, "b": true } as Record<string, true>;
    expect(countDone(progress, ["a", "b", "c"])).toBe(2);
    expect(countDone(progress, [])).toBe(0);
  });
});
