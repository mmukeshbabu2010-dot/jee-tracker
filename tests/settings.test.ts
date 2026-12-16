import { describe, it, expect } from "vitest";
import { defaultSettings, validateSettings } from "../src/lib/settings";

describe("settings", () => {
  it("returns defaults for invalid input", () => {
    expect(validateSettings(null)).toEqual(defaultSettings());
    expect(validateSettings("x")).toEqual(defaultSettings());
  });

  it("normalizes values and keeps valid exams", () => {
    const s = validateSettings({
      theme: "dark",
      dailyTargetMinutes: 240,
      exams: [
        { id: "e1", label: "JEE Main", date: "2027-01-22" },
        { id: "bad", label: "", date: "nope" },
      ],
    });
    expect(s.theme).toBe("dark");
    expect(s.dailyTargetMinutes).toBe(240);
    expect(s.exams).toEqual([{ id: "e1", label: "JEE Main", date: "2027-01-22" }]);
  });

  it("clamps daily target", () => {
    expect(validateSettings({ dailyTargetMinutes: 1 }).dailyTargetMinutes).toBe(5);
    expect(validateSettings({ dailyTargetMinutes: 9999 }).dailyTargetMinutes).toBe(600);
  });
});
