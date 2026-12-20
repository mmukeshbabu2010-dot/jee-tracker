import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  JEE_MAIN_2027_PRESETS,
  formatDDMMYYYY,
  presetToExam,
} from "../src/lib/examPresets";
import { JEE_MAIN_2027_PRESETS as MINI_PRESETS } from "../mini-app/exam-presets.js";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("JEE Main 2027 exam presets", () => {
  it("lists both verified sessions with their first exam day", () => {
    expect(JEE_MAIN_2027_PRESETS).toHaveLength(2);
    expect(JEE_MAIN_2027_PRESETS[0]).toMatchObject({
      id: "jee-main-2027-session-1",
      label: "JEE Main 2027 Session 1",
      date: "2027-01-20",
      examDays: "20–24 & 28 Jan 2027",
    });
    expect(JEE_MAIN_2027_PRESETS[1]).toMatchObject({
      id: "jee-main-2027-session-2",
      label: "JEE Main 2027 Session 2",
      date: "2027-04-02",
      examDays: "2–7 Apr 2027",
    });
  });

  it("formats preset dates as dd/mm/yyyy", () => {
    expect(formatDDMMYYYY("2027-01-20")).toBe("20/01/2027");
    expect(formatDDMMYYYY("2027-04-02")).toBe("02/04/2027");
    expect(formatDDMMYYYY("not-a-date")).toBe("not-a-date");
  });

  it("creates editable exam specs without mutating the shared presets", () => {
    const preset = JEE_MAIN_2027_PRESETS[0];
    const exam = presetToExam(preset, "test");
    expect(exam).toEqual({
      id: "jee-main-2027-session-1-test",
      label: "JEE Main 2027 Session 1",
      date: "2027-01-20",
    });
    expect(preset).not.toHaveProperty("suffix");
  });

  it("keeps the standalone mini-app presets in sync with the website", () => {
    expect(MINI_PRESETS).toHaveLength(JEE_MAIN_2027_PRESETS.length);
    JEE_MAIN_2027_PRESETS.forEach((web, index) => {
      const mini = MINI_PRESETS[index];
      expect(mini.id).toBe(web.id);
      expect(mini.label).toBe(web.label);
      expect(mini.date).toBe(web.date);
      expect(mini.examDays).toBe(web.examDays);
      expect(mini.dateLabel).toBe(formatDDMMYYYY(web.date));
    });
  });
});

describe("exam preset quick-add UI", () => {
  it("offers Session 1, Session 2 and Custom exam on the website Settings page", () => {
    const page = read("src/app/settings/page.tsx");
    expect(page).toContain("JEE_MAIN_2027_PRESETS.map");
    expect(page).toContain("formatDDMMYYYY(preset.date)");
    expect(page).toContain("addPresetExam(preset)");
    expect(page).toContain("+ Custom exam");
    expect(page).toContain("NTA dates are tentative");
  });

  it("offers the same presets and custom exam in the mini-app Settings page", () => {
    const app = read("mini-app/app.js");
    expect(app).toContain('from "./exam-presets.js"');
    expect(app).toContain("JEE_MAIN_2027_PRESETS.map");
    expect(app).toContain("data-add-exam-preset");
    expect(app).toContain("addExamPreset(preset)");
    expect(app).toContain("+ Custom exam");
    expect(app).toContain("NTA dates are tentative");
  });
});
