import type { ExamDateSpec } from "./settings";

/**
 * Verified JEE Main 2027 session dates (NTA revised examination calendar and
 * JEE Main 2027 Information Bulletin, checked 20 Dec 2026). Each session runs
 * across several days; the countdown uses the first exam day and the UI shows
 * the full exam days beside the preset. NTA dates are tentative.
 */
export interface ExamPreset {
  id: string;
  label: string;
  /** First exam day in YYYY-MM-DD, used for the countdown and stored exam date. */
  date: string;
  /** All exam days in human-readable form. */
  examDays: string;
}

export const JEE_MAIN_2027_PRESETS: readonly ExamPreset[] = [
  {
    id: "jee-main-2027-session-1",
    label: "JEE Main 2027 Session 1",
    date: "2027-01-20",
    examDays: "20–24 & 28 Jan 2027",
  },
  {
    id: "jee-main-2027-session-2",
    label: "JEE Main 2027 Session 2",
    date: "2027-04-02",
    examDays: "2–7 Apr 2027",
  },
];

/** dd/mm/yyyy display for an ISO date, as requested for the preset options. */
export function formatDDMMYYYY(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/** Build editable exam rows from a preset without mutating the shared list. */
export function presetToExam(preset: ExamPreset, suffix: string = String(Date.now())): ExamDateSpec {
  return {
    id: `${preset.id}-${suffix}`,
    label: preset.label,
    date: preset.date,
  };
}
