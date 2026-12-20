import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  JEE_MAIN_2027_PRESETS,
  JEE_MAIN_2027_SESSIONS,
  formatDDMMYYYY,
  presetToExam,
} from "../src/lib/examPresets";
import {
  JEE_MAIN_2027_PRESETS as MINI_PRESETS,
  JEE_MAIN_2027_SESSIONS as MINI_SESSIONS,
} from "../mini-app/exam-presets.js";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

const SESSION_1_DATES = [
  "2027-01-20",
  "2027-01-21",
  "2027-01-22",
  "2027-01-23",
  "2027-01-24",
  "2027-01-28",
];
const SESSION_2_DATES = [
  "2027-04-02",
  "2027-04-03",
  "2027-04-04",
  "2027-04-05",
  "2027-04-06",
  "2027-04-07",
];

describe("JEE Main 2027 exam presets", () => {
  it("lists every official exam day for both verified sessions", () => {
    expect(JEE_MAIN_2027_SESSIONS).toHaveLength(2);
    expect(JEE_MAIN_2027_SESSIONS[0]).toMatchObject({
      id: "jee-main-2027-session-1",
      label: "JEE Main 2027 Session 1",
      shortLabel: "Session 1",
      examDays: "20–24 & 28 Jan 2027",
    });
    expect(JEE_MAIN_2027_SESSIONS[1]).toMatchObject({
      id: "jee-main-2027-session-2",
      label: "JEE Main 2027 Session 2",
      shortLabel: "Session 2",
      examDays: "2–7 Apr 2027",
    });

    expect(JEE_MAIN_2027_SESSIONS[0].dates.map((preset) => preset.date)).toEqual(
      SESSION_1_DATES,
    );
    expect(JEE_MAIN_2027_SESSIONS[1].dates.map((preset) => preset.date)).toEqual(
      SESSION_2_DATES,
    );
    expect(JEE_MAIN_2027_PRESETS).toHaveLength(12);
    expect(JEE_MAIN_2027_PRESETS.map((preset) => preset.date)).toEqual([
      ...SESSION_1_DATES,
      ...SESSION_2_DATES,
    ]);
  });

  it("labels each preset with its session name and full session days", () => {
    for (const preset of JEE_MAIN_2027_SESSIONS[0].dates) {
      expect(preset).toMatchObject({
        label: "JEE Main 2027 Session 1",
        session: "Session 1",
        examDays: "20–24 & 28 Jan 2027",
      });
    }
    for (const preset of JEE_MAIN_2027_SESSIONS[1].dates) {
      expect(preset).toMatchObject({
        label: "JEE Main 2027 Session 2",
        session: "Session 2",
        examDays: "2–7 Apr 2027",
      });
    }
  });

  it("formats preset dates as dd/mm/yyyy", () => {
    expect(formatDDMMYYYY("2027-01-20")).toBe("20/01/2027");
    expect(formatDDMMYYYY("2027-01-28")).toBe("28/01/2027");
    expect(formatDDMMYYYY("2027-04-02")).toBe("02/04/2027");
    expect(formatDDMMYYYY("not-a-date")).toBe("not-a-date");
  });

  it("creates editable exam specs without mutating the shared presets", () => {
    const preset = JEE_MAIN_2027_PRESETS[0];
    const exam = presetToExam(preset, "test");
    expect(exam).toEqual({
      id: "jee-main-2027-session-1-2027-01-20-test",
      label: "JEE Main 2027 Session 1",
      date: "2027-01-20",
    });
    expect(preset).not.toHaveProperty("suffix");
  });

  it("keeps the standalone mini-app presets in sync with the website", () => {
    expect(MINI_SESSIONS).toHaveLength(JEE_MAIN_2027_SESSIONS.length);
    expect(MINI_PRESETS).toHaveLength(JEE_MAIN_2027_PRESETS.length);
    JEE_MAIN_2027_SESSIONS.forEach((webSession, s) => {
      const miniSession = MINI_SESSIONS[s];
      expect(miniSession).toMatchObject({
        id: webSession.id,
        label: webSession.label,
        shortLabel: webSession.shortLabel,
        examDays: webSession.examDays,
      });
      expect(miniSession.dates).toHaveLength(webSession.dates.length);
    });
    JEE_MAIN_2027_PRESETS.forEach((web, index) => {
      const mini = MINI_PRESETS[index];
      expect(mini.id).toBe(web.id);
      expect(mini.label).toBe(web.label);
      expect(mini.session).toBe(web.session);
      expect(mini.date).toBe(web.date);
      expect(mini.examDays).toBe(web.examDays);
      expect(mini.dateLabel).toBe(formatDDMMYYYY(web.date));
    });
  });
});

describe("exam preset quick-add UI", () => {
  it("offers every 2027 exam day grouped by session plus Custom exam on the website", () => {
    const page = read("src/app/settings/page.tsx");
    expect(page).toContain("JEE_MAIN_2027_SESSIONS.map");
    expect(page).toContain("session.dates.map");
    expect(page).toContain("formatDDMMYYYY(preset.date)");
    expect(page).toContain("addPresetExam(preset)");
    expect(page).toContain("+ Custom exam");
    expect(page).toContain("NTA dates are tentative");
  });

  it("offers the same session-grouped exam days and custom exam in the mini-app", () => {
    const app = read("mini-app/app.js");
    expect(app).toContain('from "./exam-presets.js"');
    expect(app).toContain("JEE_MAIN_2027_SESSIONS.map");
    expect(app).toContain("session.dates.map");
    expect(app).toContain("data-add-exam-preset");
    expect(app).toContain("addExamPreset(preset)");
    expect(app).toContain("+ Custom exam");
    expect(app).toContain("NTA dates are tentative");
  });
});
